import { getDb } from "@/lib/db"
import Link from "next/link"

export const dynamic = "force-dynamic"

function getChildData() {
  try {
    const db = getDb()
    const child = db.prepare("SELECT * FROM children LIMIT 1").get() as any
    if (!child) return null

    const achievements = db.prepare(
      "SELECT * FROM achievements WHERE child_id = ? ORDER BY unlocked_at IS NULL, unlocked_at"
    ).all(child.id) as any[]

    const today = new Date().toISOString().split("T")[0]
    const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().split("T")[0]

    const history = db.prepare(
      `SELECT tc.*, t.title, t.icon, t.category FROM task_completions tc
       JOIN tasks t ON tc.task_id = t.id
       WHERE tc.child_id = ? AND tc.date >= ?
       ORDER BY tc.completed_at DESC LIMIT 30`
    ).all(child.id, weekAgo) as any[]

    const completionsByDate = db.prepare(
      "SELECT date, COUNT(*) as count, SUM(earned_minutes) as minutes FROM task_completions WHERE child_id = ? AND date >= ? AND approved = 1 GROUP BY date ORDER BY date"
    ).all(child.id, weekAgo) as any[]

    const streak = db.prepare(
      `SELECT COUNT(DISTINCT date) as days FROM task_completions
       WHERE child_id = ? AND approved = 1 AND date >= ?`
    ).get(child.id, weekAgo) as any

    return { child, achievements, history, completionsByDate, streak: streak?.days || 0 }
  } catch { return null }
}

export default function ChildPage() {
  const data = getChildData()
  if (!data) return <div className="text-center text-gray-400 p-12">Cargando...</div>

  const { child, achievements, history, completionsByDate, streak } = data

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <span className="text-5xl">{child.avatar}</span>
        <div>
          <h1 className="text-2xl font-bold">{child.name}</h1>
          <p className="text-sm text-gray-400">
            Nivel {child.level} · {child.points} pts · 🪙 {child.coins} · 🕐 {child.total_earned_minutes} min totales
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card p-4 text-center">
          <p className="text-2xl font-bold text-green-400">{streak}</p>
          <p className="text-xs text-gray-400">Días activos esta semana</p>
        </div>
        <div className="glass-card p-4 text-center">
          <p className="text-2xl font-bold text-blue-400">{child.level}</p>
          <p className="text-xs text-gray-400">Nivel actual</p>
        </div>
        <div className="glass-card p-4 text-center">
          <p className="text-2xl font-bold text-yellow-400">{child.coins}</p>
          <p className="text-xs text-gray-400">Monedas</p>
        </div>
        <div className="glass-card p-4 text-center">
          <p className="text-2xl font-bold text-purple-400">{child.total_earned_minutes}</p>
          <p className="text-xs text-gray-400">Minutos ganados</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card p-6">
          <h2 className="font-semibold mb-4">🏆 Logros</h2>
          <div className="grid grid-cols-2 gap-3">
            {achievements.map((a: any) => (
              <div key={a.id} className={`glass rounded-xl p-3 text-center ${a.unlocked_at ? "" : "opacity-30"}`}>
                <span className="text-2xl block mb-1">{a.icon}</span>
                <p className="text-xs font-medium">{a.title}</p>
                <p className="text-[10px] text-gray-500">{a.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card p-6">
          <h2 className="font-semibold mb-4">📊 Minutos por día (7 días)</h2>
          <div className="flex items-end gap-2 h-24">
            {completionsByDate.length > 0 ? (
              completionsByDate.map((d: any) => {
                const max = Math.max(...completionsByDate.map((x: any) => x.minutes), 1)
                const height = (d.minutes / max) * 100
                const day = new Date(d.date).toLocaleDateString("es", { weekday: "short" })
                return (
                  <div key={d.date} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-[10px] text-gray-400">{d.minutes}</span>
                    <div className="w-full bg-gradient-to-t from-blue-500 to-cyan-400 rounded-t-lg min-h-[4px]" style={{ height: `${height}%` }} />
                    <span className="text-[10px] text-gray-500">{day}</span>
                  </div>
                )
              })
            ) : (
              <p className="text-sm text-gray-500">Sin datos</p>
            )}
          </div>
        </div>
      </div>

      <div className="glass-card p-6">
        <h2 className="font-semibold mb-4">📜 Actividad reciente</h2>
        {history.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-500 text-xs uppercase">
                  <th className="text-left py-2 px-2">Tarea</th>
                  <th className="text-left py-2 px-2">Fecha</th>
                  <th className="text-center py-2 px-2">Estado</th>
                  <th className="text-right py-2 px-2">Min</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h: any) => (
                  <tr key={h.id} className="border-t border-white/5">
                    <td className="py-2 px-2">
                      <span className="mr-1">{h.icon}</span>
                      {h.title}
                    </td>
                    <td className="py-2 px-2 text-gray-400">
                      {new Date(h.completed_at).toLocaleDateString("es", { weekday: "short", day: "numeric", hour: "2-digit" })}
                    </td>
                    <td className="py-2 px-2 text-center">
                      {h.approved === 1 ? <span className="text-green-400">✅</span> : h.approved === 0 ? <span className="text-red-400">❌</span> : <span className="text-yellow-400">⏳</span>}
                    </td>
                    <td className="py-2 px-2 text-right text-pink-400">+{h.earned_minutes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-gray-500 text-center py-4">Sin actividad reciente</p>
        )}
      </div>
    </div>
  )
}
