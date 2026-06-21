import { NextRequest, NextResponse } from "next/server"
import { getDb } from "@/lib/db"

export async function GET(req: NextRequest) {
  const sessionId = req.cookies.get("parent_session")?.value

  if (!sessionId) {
    return NextResponse.json({ authenticated: false })
  }

  const db = getDb()
  const parent = db.prepare("SELECT id, name, email FROM parents WHERE id = ?").get(sessionId) as any

  if (!parent) {
    return NextResponse.json({ authenticated: false })
  }

  return NextResponse.json({ authenticated: true, parent })
}
