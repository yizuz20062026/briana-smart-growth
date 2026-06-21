import { getDb } from "@/lib/db"
import Link from "next/link"

export const dynamic = "force-dynamic"

function getRewardsData() {
  try {
    const db = getDb()
    const child = db.prepare("SELECT * FROM children LIMIT 1").get() as any
    if (!child) return null

    const today = new Date().toISOString().split("T")[0]
    const screenTime = db.prepare(
      "SELECT COALESCE(SUM(earned_minutes), 0) as earned, COALESCE(SUM(used_minutes), 0) as used FROM screen_time_logs WHERE child_id = ? AND date = ?"
    ).get(child.id, today) as any

    const rewards = db.prepare("SELECT * FROM rewards WHERE child_id = ? AND is_active = 1").all(child.id) as any[]

    return { child, screenTime, rewards, availableMinutes: Math.max(0, (screenTime?.earned || 0) - (screenTime?.used || 0)) }
  } catch { return null }
}

export default function RewardsPage() {
  const data = getRewardsData()
  if (!data) return <div className="p-6 text-center text-gray-400">Cargando...</div>

  const { child, availableMinutes, rewards } = data

  return (
    <div className="p-4 max-w-md mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <span className="text-3xl">🎁</span>
        <div>
          <h1 className="text-2xl font-bold">Recompensas</h1>
          <p className="text-sm text-gray-400">🪙 {child.coins} monedas · 🕐 {availableMinutes} min disponibles</p>
        </div>
      </div>

      {rewards.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <p className="text-5xl mb-4">🏪</p>
          <p className="font-semibold">Próximamente</p>
          <p className="text-sm text-gray-400 mt-1">Papá va a configurar las recompensas muy pronto</p>
          <Link href="/app" className="btn-primary inline-block mt-6 text-sm">
            Volver al inicio
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {rewards.map((r: any) => (
            <div key={r.id} className="glass-card p-4 flex items-center gap-4">
              <span className="text-3xl">{r.icon}</span>
              <div className="flex-1">
                <p className="font-semibold text-sm">{r.name}</p>
                <p className="text-xs text-gray-400">{r.description}</p>
              </div>
              <div className="text-right text-sm">
                <p className="text-purple-400">🪙 {r.cost_coins}</p>
                {r.cost_minutes > 0 && <p className="text-pink-400">🕐 {r.cost_minutes}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
