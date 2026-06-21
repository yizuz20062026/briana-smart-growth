import Link from "next/link"

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-md space-y-8">
        <div className="space-y-4">
          <span className="text-7xl block">🦋</span>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
            Briana Smart Growth
          </h1>
          <p className="text-gray-400">Elige cómo quieres entrar</p>
        </div>

        <div className="space-y-4">
          <Link
            href="/app"
            className="block glass-card p-6 hover:bg-white/5 transition-all group"
          >
            <span className="text-4xl block mb-2">🦋</span>
            <p className="font-semibold text-lg group-hover:text-pink-400 transition-colors">Modo Briana</p>
            <p className="text-sm text-gray-400">Mis tareas, mi progreso, mis logros</p>
          </Link>

          <Link
            href="/parent"
            className="block glass-card p-6 hover:bg-white/5 transition-all group"
          >
            <span className="text-4xl block mb-2">🔐</span>
            <p className="font-semibold text-lg group-hover:text-blue-400 transition-colors">Panel Papá</p>
            <p className="text-sm text-gray-400">Supervisar progreso y gestionar tareas</p>
          </Link>

          <Link
            href="/pc"
            className="block glass-card p-6 hover:bg-white/5 transition-all group"
          >
            <span className="text-4xl block mb-2">💻</span>
            <p className="font-semibold text-lg group-hover:text-green-400 transition-colors">Modo PC</p>
            <p className="text-sm text-gray-400">Estudio avanzado y análisis</p>
          </Link>
        </div>
      </div>
    </div>
  )
}
