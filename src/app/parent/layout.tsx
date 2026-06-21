import type { Metadata } from "next"
import { ReactNode } from "react"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Briana - Panel Papá",
  description: "Panel de control parental",
  manifest: "/manifest-parent.json",
}

export default function ParentLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0f0f1a]">
      <header className="glass border-b border-white/10 px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-sm">
          <span className="text-lg">🔐</span>
          <span className="font-semibold">Panel Papá</span>
        </Link>
        <div className="flex gap-2">
          <Link href="/parent/dashboard" className="text-xs text-gray-400 hover:text-white transition-colors px-2 py-1">
            Dashboard
          </Link>
          <Link href="/parent/tasks" className="text-xs text-gray-400 hover:text-white transition-colors px-2 py-1">
            Tareas
          </Link>
          <Link href="/parent/approve" className="text-xs text-gray-400 hover:text-white transition-colors px-2 py-1">
            Aprobar
          </Link>
          <Link href="/parent/child" className="text-xs text-gray-400 hover:text-white transition-colors px-2 py-1">
            Briana
          </Link>
          <Link href="/parent/settings" className="text-xs text-gray-400 hover:text-white transition-colors px-2 py-1">
            Ajustes
          </Link>
        </div>
      </header>
      <main className="p-4">{children}</main>
    </div>
  )
}
