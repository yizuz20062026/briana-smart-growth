"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

export default function ParentLogin() {
  const [pin, setPin] = useState("")
  const [error, setError] = useState("")
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin }),
    })
    const data = await res.json()
    if (data.success) {
      router.push("/parent/dashboard")
    } else {
      setError("PIN incorrecto")
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="glass-card max-w-sm w-full p-8 space-y-6">
        <div className="text-center">
          <span className="text-5xl">🔐</span>
          <h1 className="text-xl font-bold mt-4">Acceso Papás</h1>
          <p className="text-sm text-gray-400 mt-1">Ingresa tu PIN para continuar</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            maxLength={4}
            inputMode="numeric"
            pattern="[0-9]*"
            placeholder="PIN de 4 dígitos"
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-center text-2xl tracking-widest text-white placeholder-gray-600 focus:outline-none focus:border-pink-500/50"
          />
          {error && <p className="text-red-400 text-sm text-center">{error}</p>}
          <button type="submit" className="w-full btn-primary">
            Entrar
          </button>
        </form>

        <p className="text-xs text-gray-500 text-center">
          PIN por defecto: <span className="font-mono">1234</span>
        </p>
      </div>
    </div>
  )
}
