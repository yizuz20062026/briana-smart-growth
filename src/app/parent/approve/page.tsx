"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

interface PendingTask {
  id: string
  task_id: string
  child_id: string
  completed_at: string
  date: string
  earned_minutes: number
  earned_coins: number
  title: string
  icon: string
  description: string | null
}

export default function ApprovePage() {
  const [pending, setPending] = useState<PendingTask[]>([])
  const [actionId, setActionId] = useState<string | null>(null)
  const router = useRouter()

  const loadPending = async () => {
    const res = await fetch("/api/completions/pending")
    const data = await res.json()
    setPending(data.pending || [])
  }

  useEffect(() => { loadPending() }, [])

  const handleAction = async (completionId: string, action: "approve" | "reject") => {
    setActionId(completionId)
    await fetch("/api/completions/approve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completionId, action }),
    })
    setActionId(null)
    loadPending()
    router.refresh()
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">✅ Aprobaciones</h1>
          <p className="text-sm text-gray-400">
            {pending.length} tarea{pending.length !== 1 ? "s" : ""} pendiente{pending.length !== 1 ? "s" : ""} de revisar
          </p>
        </div>
        <Link href="/parent/dashboard" className="text-sm text-gray-400 hover:text-white transition-colors">
          ← Dashboard
        </Link>
      </div>

      {pending.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <p className="text-5xl mb-4">🎉</p>
          <p className="font-semibold text-lg">¡Todo al día!</p>
          <p className="text-sm text-gray-400 mt-1">No hay tareas pendientes de aprobar</p>
          <Link href="/parent/dashboard" className="btn-primary inline-block mt-6 text-sm">
            Volver al dashboard
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {pending.map((item) => (
            <div key={item.id} className="glass-card p-5">
              <div className="flex items-start gap-4">
                <span className="text-3xl">{item.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold">{item.title}</p>
                  {item.description && (
                    <p className="text-sm text-gray-400 truncate">{item.description}</p>
                  )}
                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                    <span>📅 {new Date(item.completed_at).toLocaleDateString("es", { weekday: "long", hour: "2-digit", minute: "2-digit" })}</span>
                    <span className="text-pink-400">+{item.earned_minutes} min</span>
                    <span className="text-yellow-400">🪙 {item.earned_coins}</span>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => handleAction(item.id, "approve")}
                    disabled={actionId === item.id}
                    className="px-4 py-2 bg-green-500/20 text-green-400 rounded-xl text-sm font-medium hover:bg-green-500/30 transition-all disabled:opacity-40"
                  >
                    {actionId === item.id ? "..." : "✅ Aprobar"}
                  </button>
                  <button
                    onClick={() => handleAction(item.id, "reject")}
                    disabled={actionId === item.id}
                    className="px-4 py-2 bg-red-500/20 text-red-400 rounded-xl text-sm font-medium hover:bg-red-500/30 transition-all disabled:opacity-40"
                  >
                    ❌ Rechazar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
