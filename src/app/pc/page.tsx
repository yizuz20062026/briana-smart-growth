import Link from "next/link"

export default function PcMode() {
  return (
    <div className="min-h-screen p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">💻</span>
            <h1 className="text-2xl font-bold">Modo PC</h1>
          </div>
          <Link href="/" className="text-sm text-gray-400 hover:text-white transition-colors">← Inicio</Link>
        </div>

        <p className="text-gray-400 text-sm">Herramientas de estudio avanzado para Briana</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link href="/pc/tutor" className="glass-card p-8 text-center hover:bg-white/5 transition-all group">
            <span className="text-5xl block mb-4">🤖</span>
            <h2 className="text-lg font-bold group-hover:text-pink-400 transition-colors">Tutor IA</h2>
            <p className="text-sm text-gray-400 mt-2">Próximamente</p>
          </Link>
          <Link href="/pc/ejercicios" className="glass-card p-8 text-center hover:bg-white/5 transition-all group">
            <span className="text-5xl block mb-4">✏️</span>
            <h2 className="text-lg font-bold group-hover:text-blue-400 transition-colors">Ejercicios</h2>
            <p className="text-sm text-gray-400 mt-2">Próximamente</p>
          </Link>
          <Link href="/pc/analisis" className="glass-card p-8 text-center hover:bg-white/5 transition-all group">
            <span className="text-5xl block mb-4">📊</span>
            <h2 className="text-lg font-bold group-hover:text-green-400 transition-colors">Analítica</h2>
            <p className="text-sm text-gray-400 mt-2">Próximamente</p>
          </Link>
          <Link href="/pc/dibujo" className="glass-card p-8 text-center hover:bg-white/5 transition-all group">
            <span className="text-5xl block mb-4">🎨</span>
            <h2 className="text-lg font-bold group-hover:text-purple-400 transition-colors">Dibujo Digital</h2>
            <p className="text-sm text-gray-400 mt-2">Próximamente</p>
          </Link>
        </div>
      </div>
    </div>
  )
}
