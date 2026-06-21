import { getDb } from "@/lib/db"

export const dynamic = "force-dynamic"

function getTasks() {
  try {
    const db = getDb()
    const child = db.prepare("SELECT id FROM children LIMIT 1").get() as any
    if (!child) return { tasks: [], pendingCount: 0 }

    const today = new Date().toISOString().split("T")[0]
    const tasks = db.prepare(
      `SELECT t.*,
        (SELECT tc.approved FROM task_completions tc WHERE tc.task_id = t.id AND tc.date = ? LIMIT 1) as completion_status
       FROM tasks t WHERE t.child_id = ? ORDER BY t.position`
    ).all(today, child.id) as any[]

    const pendingCount = db.prepare(
      "SELECT COUNT(*) as count FROM task_completions WHERE child_id = ? AND date = ? AND approved IS NULL"
    ).get(child.id, today) as any

    return { tasks, pendingCount: pendingCount.count }
  } catch { return { tasks: [], pendingCount: 0 } }
}

export default function TasksPage() {
  const { tasks, pendingCount } = getTasks()

  return (
    <div className="p-4 max-w-md mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <span className="text-3xl">📋</span>
        <div>
          <h1 className="text-2xl font-bold">Misiones del Día</h1>
          {pendingCount > 0 && (
            <p className="text-xs text-yellow-400">{pendingCount} esperando aprobación de papá</p>
          )}
        </div>
      </div>

      {tasks.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p className="text-4xl mb-3">🎯</p>
          <p>No hay tareas configuradas aún.</p>
          <p className="text-sm text-gray-600">Pídele a papá que agregue tareas</p>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task: any) => {
            const status = task.completion_status
            const isDone = status === 1
            const isPending = status === null

            return (
              <form key={task.id} action="/api/completions" method="POST">
                <input type="hidden" name="task_id" value={task.id} />
                <input type="hidden" name="child_id" value={task.child_id} />
                <button
                  type="submit"
                  disabled={isDone || isPending}
                  className={`w-full glass-card p-4 text-left flex items-center gap-4 transition-all ${
                    isDone ? "opacity-40" : isPending ? "opacity-70" : "hover:bg-white/5"
                  }`}
                >
                  <span className="text-3xl">{task.icon}</span>
                  <div className="flex-1">
                    <p className="font-semibold">{task.title}</p>
                    <p className="text-xs text-gray-400">{task.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-pink-400 font-bold text-sm">+{task.reward_minutes}min</p>
                    <p className="text-yellow-400 text-xs">🪙 {task.reward_coins}</p>
                    {isDone && <p className="text-green-400 text-xs mt-1">✅ Listo</p>}
                    {isPending && <p className="text-yellow-400 text-xs mt-1">⏳ Pendiente</p>}
                  </div>
                </button>
              </form>
            )
          })}
        </div>
      )}
    </div>
  )
}
