import { NextRequest, NextResponse } from "next/server"
import { getDb } from "@/lib/db"

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData()
    const taskId = formData.get("task_id") as string
    const childId = formData.get("child_id") as string

    if (!taskId || !childId) {
      return NextResponse.json({ error: "Faltan datos" }, { status: 400 })
    }

    const db = getDb()
    const task = db.prepare("SELECT * FROM tasks WHERE id = ?").get(taskId) as any
    if (!task) {
      return NextResponse.json({ error: "Tarea no encontrada" }, { status: 404 })
    }

    const today = new Date().toISOString().split("T")[0]
    const existing = db.prepare(
      "SELECT id FROM task_completions WHERE task_id = ? AND child_id = ? AND date = ?"
    ).get(taskId, childId, today) as any

    if (existing) {
      return NextResponse.json({ error: "Ya completaste esta tarea hoy" }, { status: 400 })
    }

    const completionId = `comp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`

    db.prepare(
      `INSERT INTO task_completions (id, task_id, child_id, earned_minutes, earned_coins, approved)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(completionId, taskId, childId, task.reward_minutes, task.reward_coins, null)

    return NextResponse.redirect(new URL("/app", req.url))
  } catch (error) {
    console.error("Error completing task:", error)
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 })
  }
}
