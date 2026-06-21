"use client"

import { ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

const NAV = [
  { href: "/app", label: "Inicio", icon: "🏠" },
  { href: "/app/tasks", label: "Tareas", icon: "📋" },
  { href: "/app/rewards", label: "Canjear", icon: "🎁" },
  { href: "/app/estudio", label: "Estudio", icon: "📚" },
  { href: "/app/profile", label: "Perfil", icon: "👤" },
]

export default function AppLayout({ children }: { children: ReactNode }) {
  const path = usePathname()

  return (
    <div className="min-h-screen bg-[#0f0f1a] pb-20">
      <main>{children}</main>

      <nav className="fixed bottom-0 left-0 right-0 glass border-t border-white/10">
        <div className="max-w-md mx-auto flex justify-around py-2">
          {NAV.map((item) => {
            const isActive = item.href === "/app" ? path === "/app" : path.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all ${
                  isActive ? "text-pink-400 scale-105" : "text-gray-500 hover:text-gray-300"
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                <span className="text-[10px] font-medium">{item.label}</span>
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
