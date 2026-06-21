import { getDb } from "@/lib/db"

export const dynamic = "force-dynamic"

function getProfile() {
  try {
    const db = getDb()
    const child = db.prepare("SELECT * FROM children LIMIT 1").get() as any
    if (!child) return null

    const achievements = db.prepare(
      "SELECT * FROM achievements WHERE child_id = ? ORDER BY unlocked_at IS NULL, unlocked_at"
    ).all(child.id) as any[]

    const recentActivity = db.prepare(
      `SELECT tc.*, t.title, t.icon FROM task_completions tc
       JOIN tasks t ON tc.task_id = t.id
       WHERE tc.child_id = ? AND tc.approved = 1
       ORDER BY tc.completed_at DESC LIMIT 10`
    ).all(child.id) as any[]

    const today = new Date().toISOString().split("T")[0]
    const todayMinutes = db.prepare(
      "SELECT COALESCE(SUM(earned_minutes), 0) as earned FROM task_completions WHERE child_id = ? AND date = ? AND approved = 1"
    ).get(child.id, today) as any

    return { child, achievements, recentActivity, todayMinutes: todayMinutes.earned }
  } catch { return null }
}

export default function ProfilePage() {
  const data = getProfile()
  if (!data) return <div className="p-6 text-center text-gray-400">Cargando...</div>

  const { child, achievements, recentActivity, todayMinutes } = data

  return (
    <div className="p-4 max-w-md mx-auto space-y-6">
      <div className="glass-card p-6 text-center">
        <span className="text-6xl block mb-3">{child.avatar}</span>
        <h1 className="text-2xl font-bold">{child.name}</h1>
        <div className="flex items-center justify-center gap-3 mt-2">
          <span className="text-sm bg-pink-500/20 text-pink-300 px-3 py-0.5 rounded-full">
            Nivel {child.level}
          </span>
          <span className="text-sm text-yellow-400">⭐ {child.points} pts</span>
        </div>

        <div className="grid grid-cols-3 gap-3 mt-6">
          <div className="glass rounded-xl p-3 text-center">
            <p className="text-xl font-bold text-purple-400">{child.coins}</p>
            <p className="text-[10px] text-gray-500">Monedas</p>
          </div>
          <div className="glass rounded-xl p-3 text-center">
            <p className="text-xl font-bold text-green-400">{todayMinutes}</p>
            <p className="text-[10px] text-gray-500">Min hoy</p>
          </div>
          <div className="glass rounded-xl p-3 text-center">
            <p className="text-xl font-bold text-blue-400">{child.total_earned_minutes}</p>
            <p className="text-[10px] text-gray-500">Total min</p>
          </div>
        </div>
      </div>

      <div className="glass-card p-6">
        <h2 className="font-semibold mb-4">🏆 Logros</h2>
        <div className="grid grid-cols-2 gap-3">
          {achievements.map((a: any) => (
            <div key={a.id} className={`glass rounded-xl p-3 text-center ${a.unlocked_at ? "" : "opacity-30"}`}>
              <span className="text-3xl block mb-1">{a.icon}</span>
              <p className="text-xs font-medium">{a.title}</p>
              <p className="text-[10px] text-gray-500">{a.description}</p>
            </div>
          ))}
        </div>
      </div>

      {recentActivity.length > 0 && (
        <div className="glass-card p-6">
          <h2 className="font-semibold mb-4">📜 Actividad reciente</h2>
          <div className="space-y-2">
            {recentActivity.map((a: any) => (
              <div key={a.id} className="flex items-center gap-3 text-sm glass rounded-xl px-4 py-2">
                <span>{a.icon}</span>
                <span className="flex-1">{a.title}</span>
                <span className="text-green-400 text-xs">+{a.earned_minutes}min</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
