"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

export default function SettingsPage() {
  const [showReset, setShowReset] = useState(false)
  const router = useRouter()

  const handleLogout = async () => {
    await fetch("/api/auth", { method: "DELETE" })
    router.push("/parent")
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">⚙️ Configuración</h1>

      <div className="glass-card p-6">
        <h2 className="font-semibold mb-4">🔐 Acceso parental</h2>
        <p className="text-sm text-gray-400 mb-4">PIN actual: 1234</p>
        <div className="flex flex-wrap gap-3">
          <button className="glass rounded-xl px-4 py-2 text-sm hover:bg-white/5 transition">
            Cambiar PIN
          </button>
          <button onClick={handleLogout} className="glass rounded-xl px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 transition">
            Cerrar sesión
          </button>
        </div>
      </div>

      <div className="glass-card p-6">
        <h2 className="font-semibold mb-4">👤 Perfil de Briana</h2>
        <div className="space-y-4 text-sm">
          <div>
            <label className="text-gray-400 block mb-1">Nombre</label>
            <input type="text" defaultValue="Briana" readOnly
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white opacity-60 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="text-gray-400 block mb-1">Avatar</label>
            <input type="text" defaultValue="🦋" readOnly
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white opacity-60 cursor-not-allowed"
            />
          </div>
          <p className="text-xs text-gray-500">La personalización estará disponible próximamente</p>
        </div>
      </div>

      <div className="glass-card p-6">
        <h2 className="font-semibold mb-4">⏱️ Límites de pantalla</h2>
        <p className="text-sm text-gray-400">Próximamente podrás configurar el tiempo máximo de pantalla por día.</p>
      </div>

      <div className="glass-card p-6 border-red-500/20">
        <h2 className="font-semibold text-red-400 mb-4">⚠️ Zona de peligro</h2>
        {showReset ? (
          <div className="space-y-3">
            <p className="text-sm text-gray-400">
              Esto borrará todos los datos de Briana y reiniciará el PIN. ¿Estás seguro?
            </p>
            <div className="flex gap-3">
              <button className="px-4 py-2 bg-red-500/20 text-red-400 rounded-xl text-sm hover:bg-red-500/30 transition">
                Sí, reiniciar todo
              </button>
              <button onClick={() => setShowReset(false)} className="px-4 py-2 bg-white/5 text-gray-400 rounded-xl text-sm hover:bg-white/10 transition">
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <button onClick={() => setShowReset(true)} className="px-4 py-2 bg-red-500/20 text-red-400 rounded-xl text-sm hover:bg-red-500/30 transition">
            Reiniciar todos los datos
          </button>
        )}
      </div>
    </div>
  )
}
