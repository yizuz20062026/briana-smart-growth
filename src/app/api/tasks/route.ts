import { NextRequest, NextResponse } from "next/server"
import { getDb } from "@/lib/db"

export async function GET() {
  const db = getDb()
  const child = db.prepare("SELECT id FROM children LIMIT 1").get() as any
  if (!child) return NextResponse.json({ tasks: [] })

  const tasks = db.prepare("SELECT * FROM tasks WHERE child_id = ? ORDER BY position").all(child.id)
  return NextResponse.json({ tasks })
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const db = getDb()
    const child = db.prepare("SELECT id FROM children LIMIT 1").get() as any
    if (!child) return NextResponse.json({ error: "No child found" }, { status: 404 })

    const { title, description, reward_minutes, reward_coins, category, icon } = body

    if (!title) return NextResponse.json({ error: "Title required" }, { status: 400 })

    const id = `task-${Date.now()}`
    const position = (db.prepare("SELECT COUNT(*) as count FROM tasks WHERE child_id = ?").get(child.id) as any).count

    db.prepare(
      `INSERT INTO tasks (id, child_id, title, description, reward_minutes, reward_coins, category, icon, position)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(id, child.id, title, description, reward_minutes || 10, reward_coins || 5, category || "habitos", icon || "⭐", position)

    return NextResponse.json({ success: true, id })
  } catch (error) {
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 })
  }
}
