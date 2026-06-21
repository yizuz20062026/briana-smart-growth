import { getDb } from "@/lib/db"
import Link from "next/link"

export const dynamic = "force-dynamic"

function getDashboardData() {
  try {
    const db = getDb()
    const child = db.prepare("SELECT * FROM children LIMIT 1").get() as any
    if (!child) return null

    const today = new Date().toISOString().split("T")[0]
    const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().split("T")[0]

    const todayApproved = db.prepare(
      "SELECT COUNT(*) as count FROM task_completions WHERE child_id = ? AND date = ? AND approved = 1"
    ).get(child.id, today) as any

    const todayPending = db.prepare(
      "SELECT COUNT(*) as count FROM task_completions WHERE child_id = ? AND date = ? AND approved IS NULL"
    ).get(child.id, today) as any

    const totalPending = db.prepare(
      "SELECT COUNT(*) as count FROM task_completions WHERE child_id = ? AND approved IS NULL"
    ).get(child.id) as any

    const weekCompletions = db.prepare(
      "SELECT date, COUNT(*) as count FROM task_completions WHERE child_id = ? AND date >= ? AND approved = 1 GROUP BY date ORDER BY date"
    ).all(child.id, weekAgo) as any[]

    const totalTasks = db.prepare("SELECT COUNT(*) as count FROM tasks WHERE child_id = ?").get(child.id) as any

    const weekActivity = db.prepare(
      `SELECT COALESCE(SUM(earned_minutes), 0) as total_minutes, COALESCE(SUM(earned_coins), 0) as total_coins
       FROM task_completions WHERE child_id = ? AND date >= ? AND approved = 1`
    ).get(child.id, weekAgo) as any

    const topCategory = db.prepare(
      `SELECT t.category, COUNT(*) as count FROM task_completions tc
       JOIN tasks t ON tc.task_id = t.id
       WHERE tc.child_id = ? AND tc.approved = 1
       GROUP BY t.category ORDER BY count DESC LIMIT 1`
    ).get(child.id) as any

    return { child, todayApproved, todayPending, totalPending, weekCompletions, totalTasks, weekActivity, topCategory }
  } catch { return null }
}

export default function ParentDashboard() {
  const data = getDashboardData()
  if (!data) return <div className="text-center text-gray-400 p-12">Cargando...</div>

  const { child, todayApproved, todayPending, totalPending, weekCompletions, totalTasks, weekActivity, topCategory } = data

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-gray-400">
            {child.name} · Nivel {child.level} · {child.points} pts · 🪙 {child.coins}
          </p>
        </div>
        <Link href="/parent/tasks" className="btn-primary text-sm">
          + Nueva tarea
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-card p-4 text-center">
          <p className="text-3xl font-bold text-green-400">{todayApproved?.count || 0}</p>
          <p className="text-xs text-gray-400">Completadas hoy</p>
        </div>
        <Link href="/parent/approve" className="glass-card p-4 text-center hover:bg-white/5 transition-all block">
          <p className="text-3xl font-bold text-yellow-400">{totalPending?.count || 0}</p>
          <p className="text-xs text-gray-400">Pendientes aprobar</p>
          {(todayPending?.count || 0) > 0 && (
            <span className="text-[10px] text-pink-400">({todayPending.count} de hoy)</span>
          )}
        </Link>
        <div className="glass-card p-4 text-center">
          <p className="text-3xl font-bold text-blue-400">{totalTasks?.count || 0}</p>
          <p className="text-xs text-gray-400">Tareas activas</p>
        </div>
        <div className="glass-card p-4 text-center">
          <p className="text-3xl font-bold text-purple-400">{weekActivity?.total_minutes || 0}</p>
          <p className="text-xs text-gray-400">Min esta semana</p>
        </div>
      </div>

      <div className="glass-card p-6">
        <h2 className="font-semibold mb-4">📊 Actividad de la semana</h2>
        <div className="flex items-end gap-2 h-32">
          {(weekCompletions || []).length > 0 ? (
            (weekCompletions as any[]).map((w: any) => {
              const counts = (weekCompletions as any[]).map((x: any) => x.count)
              const max = Math.max(...counts, 1)
              const height = (w.count / max) * 100
              const day = new Date(w.date).toLocaleDateString("es", { weekday: "short" })
              return (
                <div key={w.date} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-xs text-gray-400">{w.count}</span>
                  <div
                    className="w-full bg-gradient-to-t from-pink-500 to-purple-500 rounded-t-lg min-h-[4px]"
                    style={{ height: `${height}%` }}
                  />
                  <span className="text-xs text-gray-500">{day}</span>
                </div>
              )
            })
          ) : (
            <p className="text-gray-500 text-sm">Sin datos esta semana</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass-card p-6">
          <h2 className="font-semibold mb-2">🏆 Resumen semanal</h2>
          <div className="text-sm space-y-2 text-gray-400">
            <p>⭐ {weekActivity?.total_coins || 0} monedas ganadas</p>
            <p>🕐 {weekActivity?.total_minutes || 0} minutos acumulados</p>
            {topCategory && (
              <p>🔥 Categoría favorita: <span className="text-white">{topCategory.category}</span></p>
            )}
          </div>
        </div>

        <div className="glass-card p-6">
          <h2 className="font-semibold mb-3">⚡ Acciones rápidas</h2>
          <div className="grid grid-cols-2 gap-3">
            <Link href="/parent/tasks" className="glass rounded-xl p-4 text-center hover:bg-white/5 transition">
              <span className="text-2xl block mb-1">✏️</span>
              <span className="text-sm">Crear tarea</span>
            </Link>
            <Link href="/parent/approve" className="glass rounded-xl p-4 text-center hover:bg-white/5 transition relative">
              <span className="text-2xl block mb-1">✅</span>
              <span className="text-sm">Aprobar</span>
              {(totalPending?.count || 0) > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-pink-500 rounded-full text-[10px] flex items-center justify-center font-bold">
                  {totalPending.count}
                </span>
              )}
            </Link>
            <Link href="/parent/child" className="glass rounded-xl p-4 text-center hover:bg-white/5 transition">
              <span className="text-2xl block mb-1">👤</span>
              <span className="text-sm">Perfil</span>
            </Link>
            <Link href="/parent/rewards" className="glass rounded-xl p-4 text-center hover:bg-white/5 transition">
              <span className="text-2xl block mb-1">🎁</span>
              <span className="text-sm">Recompensas</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
