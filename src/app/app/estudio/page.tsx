import Link from "next/link"

export default function EstudioPage() {
  return (
    <div className="p-4 max-w-md mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <span className="text-3xl">📚</span>
        <h1 className="text-2xl font-bold">Tutor IA</h1>
      </div>

      <div className="glass-card p-12 text-center">
        <div className="text-7xl mb-6 animate-pulse">🤖</div>
        <h2 className="text-xl font-bold mb-2">Próximamente</h2>
        <p className="text-gray-400 text-sm">
          Muy pronto podrás tomar fotos de tu cuaderno y la IA te ayudará con las tareas del colegio
        </p>
        <div className="grid grid-cols-3 gap-4 mt-8 text-center">
          <div className="glass rounded-xl p-4">
            <span className="text-3xl block mb-1">📸</span>
            <span className="text-xs text-gray-400">Sube tu cuaderno</span>
          </div>
          <div className="glass rounded-xl p-4">
            <span className="text-3xl block mb-1">🧠</span>
            <span className="text-xs text-gray-400">IA lo revisa</span>
          </div>
          <div className="glass rounded-xl p-4">
            <span className="text-3xl block mb-1">✨</span>
            <span className="text-xs text-gray-400">Ejercicios nuevos</span>
          </div>
        </div>
      </div>
    </div>
  )
}
