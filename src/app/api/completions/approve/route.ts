import { NextRequest, NextResponse } from "next/server"
import { getDb } from "@/lib/db"

export async function POST(req: NextRequest) {
  try {
    const { completionId, action } = await req.json()

    if (!completionId || !["approve", "reject"].includes(action)) {
      return NextResponse.json({ error: "Datos inválidos" }, { status: 400 })
    }

    const db = getDb()
    const completion = db.prepare(
      "SELECT * FROM task_completions WHERE id = ?"
    ).get(completionId) as any

    if (!completion) {
      return NextResponse.json({ error: "No encontrada" }, { status: 404 })
    }

    if (action === "approve") {
      db.transaction(() => {
        db.prepare("UPDATE task_completions SET approved = 1 WHERE id = ?").run(completionId)

        const today = new Date().toISOString().split("T")[0]
        const existingTime = db.prepare(
          "SELECT id FROM screen_time_logs WHERE child_id = ? AND date = ?"
        ).get(completion.child_id, today) as any

        if (existingTime) {
          db.prepare("UPDATE screen_time_logs SET earned_minutes = earned_minutes + ? WHERE id = ?")
            .run(completion.earned_minutes, existingTime.id)
        } else {
          db.prepare("INSERT INTO screen_time_logs (child_id, date, earned_minutes) VALUES (?, ?, ?)")
            .run(completion.child_id, today, completion.earned_minutes)
        }

        db.prepare(
          "UPDATE children SET points = points + ?, coins = coins + ?, total_earned_minutes = total_earned_minutes + ? WHERE id = ?"
        ).run(completion.earned_coins, completion.earned_coins, completion.earned_minutes, completion.child_id)
      })()

      return NextResponse.json({ success: true, status: "approved" })
    } else {
      db.prepare("UPDATE task_completions SET approved = 0 WHERE id = ?").run(completionId)
      return NextResponse.json({ success: true, status: "rejected" })
    }
  } catch (error) {
    console.error("Error approving task:", error)
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 })
  }
}
