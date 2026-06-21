import { getDb } from "@/lib/db"
import Link from "next/link"

export const dynamic = "force-dynamic"

function getKidData() {
  try {
    const db = getDb()
    const child = db.prepare("SELECT * FROM children LIMIT 1").get() as any
    if (!child) return null

    const today = new Date().toISOString().split("T")[0]

    const completedToday = db.prepare(
      "SELECT COUNT(*) as count FROM task_completions WHERE child_id = ? AND date = ? AND approved = 1"
    ).get(child.id, today) as any

    const pendingToday = db.prepare(
      "SELECT COUNT(*) as count FROM task_completions WHERE child_id = ? AND date = ? AND approved IS NULL"
    ).get(child.id, today) as any

    const totalTasks = db.prepare(
      "SELECT COUNT(*) as count FROM tasks WHERE child_id = ?"
    ).get(child.id) as any

    const screenTime = db.prepare(
      "SELECT COALESCE(SUM(earned_minutes), 0) as earned, COALESCE(SUM(used_minutes), 0) as used FROM screen_time_logs WHERE child_id = ? AND date = ?"
    ).get(child.id, today) as any

    const recentCompletions = db.prepare(
      `SELECT tc.*, t.title, t.icon FROM task_completions tc
       JOIN tasks t ON tc.task_id = t.id
       WHERE tc.child_id = ? AND tc.approved = 1
       ORDER BY tc.completed_at DESC LIMIT 5`
    ).all(child.id) as any[]

    return {
      child,
      completedToday: completedToday.count,
      pendingToday: pendingToday.count,
      totalTasks: totalTasks.count,
      screenTime,
      recentCompletions,
    }
  } catch {
    return null
  }
}

export default function KidDashboard() {
  const data = getKidData()
  if (!data) return <div className="p-6 text-center text-gray-400">Cargando...</div>

  const { child, completedToday, pendingToday, totalTasks, screenTime, recentCompletions } = data
  const activeMinutes = Math.max(0, (screenTime?.earned || 0) - (screenTime?.used || 0))

  return (
    <div className="p-4 max-w-md mx-auto space-y-6">
      <div className="glass-card p-6 flex items-center gap-4">
        <span className="text-5xl">{child.avatar}</span>
        <div className="flex-1">
          <h2 className="text-2xl font-bold">{child.name}</h2>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-sm bg-pink-500/20 text-pink-300 px-3 py-0.5 rounded-full">
              Nivel {child.level}
            </span>
            <span className="text-sm text-yellow-400">⭐ {child.points} pts</span>
            <span className="text-sm text-purple-400">🪙 {child.coins}</span>
          </div>
        </div>
      </div>

      <div className="glass-card p-6 text-center">
        <div className="text-4xl font-bold bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent">
          {activeMinutes} min
        </div>
        <p className="text-gray-400 text-sm mt-1">tiempo ganado disponible</p>
        <div className="w-full bg-white/5 rounded-full h-2 mt-3">
          <div
            className="h-2 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 transition-all"
            style={{ width: `${Math.min(100, (activeMinutes / 120) * 100)}%` }}
          />
        </div>
      </div>

      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">✨ Hoy</h3>
          <div className="text-right text-sm">
            <span className="text-gray-400">{completedToday}/{totalTasks} completadas</span>
            {pendingToday > 0 && (
              <p className="text-yellow-400 text-xs">{pendingToday} pendientes</p>
            )}
          </div>
        </div>

        {recentCompletions.length > 0 ? (
          <div className="space-y-2">
            {recentCompletions.map((c: any) => (
              <div key={c.id} className="flex items-center gap-3 text-sm glass rounded-xl px-4 py-2">
                <span>{c.icon}</span>
                <span className="flex-1">{c.title}</span>
                <span className="text-green-400">+{c.earned_minutes}min</span>
              </div>
            ))}
            {pendingToday > 0 && (
              <div className="text-center pt-2">
                <Link href="/app/tasks" className="text-xs text-yellow-400 hover:text-yellow-300 transition-colors">
                  ⏳ {pendingToday} tarea{pendingToday > 1 ? "s" : ""} esperando aprobación de papá
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-6 text-gray-500">
            <p className="text-3xl mb-2">🌟</p>
            <p className="text-sm">¡Aún no has completado tareas hoy!</p>
            <Link href="/app/tasks" className="btn-primary inline-block mt-4 text-sm">
              Ver mis tareas
            </Link>
          </div>
        )}
      </div>

      <div className="glass-card p-6">
        <h3 className="font-semibold mb-3">🏆 Progreso al siguiente nivel</h3>
        <div className="w-full bg-white/5 rounded-full h-3">
          <div
            className="h-3 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 transition-all"
            style={{ width: `${Math.min(100, (child.points / Math.max(1, child.level * 100)) * 100)}%` }}
          />
        </div>
        <p className="text-xs text-gray-400 mt-2">{child.points} / {child.level * 100} puntos</p>
      </div>
    </div>
  )
}
