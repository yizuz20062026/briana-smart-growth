import { NextRequest, NextResponse } from "next/server"
import { getDb } from "@/lib/db"
import bcrypt from "bcryptjs"
import { cookies } from "next/headers"

export async function POST(req: NextRequest) {
  try {
    const { pin } = await req.json()
    const db = getDb()
    const parent = db.prepare("SELECT * FROM parents LIMIT 1").get() as any

    if (!parent) {
      return NextResponse.json({ success: false, error: "No hay padres configurados" })
    }

    const valid = bcrypt.compareSync(pin, parent.pin_code)
    if (!valid) {
      return NextResponse.json({ success: false, error: "PIN incorrecto" })
    }

    const cookieStore = await cookies()
    cookieStore.set("parent_session", parent.id, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ success: false, error: "Error del servidor" }, { status: 500 })
  }
}

export async function DELETE() {
  const cookieStore = await cookies()
  cookieStore.delete("parent_session")
  return NextResponse.json({ success: true })
}
