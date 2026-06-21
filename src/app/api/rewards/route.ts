import { NextRequest, NextResponse } from "next/server"
import { getDb } from "@/lib/db"

export const dynamic = "force-dynamic"

export async function GET() {
  const db = getDb()
  const child = db.prepare("SELECT id FROM children LIMIT 1").get() as any
  if (!child) return NextResponse.json({ rewards: [] })

  const rewards = db.prepare("SELECT * FROM rewards WHERE child_id = ? AND is_active = 1").all(child.id)
  return NextResponse.json({ rewards })
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const db = getDb()
    const child = db.prepare("SELECT id FROM children LIMIT 1").get() as any
    if (!child) return NextResponse.json({ error: "No child found" }, { status: 404 })

    const { name, description, cost_coins, cost_minutes, type, icon } = body
    if (!name) return NextResponse.json({ error: "Name required" }, { status: 400 })

    const id = `reward-${Date.now()}`

    db.prepare(
      `INSERT INTO rewards (id, child_id, name, description, cost_coins, cost_minutes, type, icon)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(id, child.id, name, description, cost_coins || 0, cost_minutes || 0, type || "screen_time", icon || "🎮")

    return NextResponse.json({ success: true, id })
  } catch (error) {
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 })
  }
}
