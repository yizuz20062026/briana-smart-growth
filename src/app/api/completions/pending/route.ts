import { NextResponse } from "next/server"
import { getDb } from "@/lib/db"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const db = getDb()
    const child = db.prepare("SELECT id FROM children LIMIT 1").get() as any
    if (!child) return NextResponse.json({ pending: [] })

    const pending = db.prepare(
      `SELECT tc.*, t.title, t.icon, t.description
       FROM task_completions tc
       JOIN tasks t ON tc.task_id = t.id
       WHERE tc.child_id = ? AND tc.approved IS NULL
       ORDER BY tc.completed_at DESC`
    ).all(child.id)

    return NextResponse.json({ pending })
  } catch {
    return NextResponse.json({ pending: [] })
  }
}
