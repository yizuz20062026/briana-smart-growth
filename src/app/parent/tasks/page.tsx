"use client"

import { useState, useEffect } from "react"
import Link from "next/link"

const ICONS = ["🧹", "🪥", "🐱", "📚", "📖", "🎨", "🏃", "🥗", "💧", "🌙", "🧸", "🗣️", "⭐", "🎵", "🧩", "🌸", "🌈", "🍳"]
const CATEGORIES = [
  { value: "habitos", label: "🧼 Hábitos" },
  { value: "estudio", label: "📚 Estudio" },
  { value: "hogar", label: "🏠 Hogar" },
  { value: "creatividad", label: "🎨 Creatividad" },
  { value: "ejercicio", label: "🏃 Ejercicio" },
]

interface Task {
  id: string
  title: string
  description: string | null
  reward_minutes: number
  reward_coins: number
  category: string
  icon: string
}

export default function ParentTasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    icon: "⭐", title: "", description: "", category: "habitos",
    reward_minutes: "10", reward_coins: "5",
  })
  const [saving, setSaving] = useState(false)

  const loadTasks = async () => {
    const res = await fetch("/api/tasks")
    const data = await res.json()
    setTasks(data.tasks || [])
  }

  useEffect(() => { loadTasks() }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        reward_minutes: parseInt(form.reward_minutes) || 10,
        reward_coins: parseInt(form.reward_coins) || 5,
      }),
    })
    setSaving(false)
    setShowForm(false)
    setForm({ icon: "⭐", title: "", description: "", category: "habitos", reward_minutes: "10", reward_coins: "5" })
    loadTasks()
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">📋 Tareas</h1>
        <button onClick={() => setShowForm(true)} className="btn-primary text-sm">
          + Nueva tarea
        </button>
      </div>

      <div className="space-y-2">
        {tasks.map((task) => (
          <div key={task.id} className="glass-card p-4 flex items-center gap-4">
            <span className="text-2xl">{task.icon}</span>
            <div className="flex-1">
              <p className="font-semibold text-sm">{task.title}</p>
              <p className="text-xs text-gray-400">{task.description}</p>
              <span className="text-[10px] text-gray-500 uppercase tracking-wide">{task.category}</span>
            </div>
            <div className="text-right text-sm">
              <p className="text-pink-400">+{task.reward_minutes} min</p>
              <p className="text-yellow-400">🪙 {task.reward_coins}</p>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="glass-card max-w-md w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">✏️ Nueva tarea</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-white text-xl">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs text-gray-400 block mb-2">Icono</label>
                <div className="flex flex-wrap gap-2">
                  {ICONS.map(ic => (
                    <button type="button" key={ic} onClick={() => setForm({...form, icon: ic})}
                      className={`text-2xl w-10 h-10 flex items-center justify-center rounded-xl transition-all ${
                        form.icon === ic ? "bg-pink-500/30 ring-2 ring-pink-400 scale-110" : "bg-white/5 hover:bg-white/10"
                      }`}
                    >{ic}</button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs text-gray-400 block mb-1">Nombre de la tarea</label>
                <input type="text" value={form.title} onChange={e => setForm({...form, title: e.target.value})}
                  placeholder="Ej: Lavar los platos"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-pink-500/50"
                  required />
              </div>

              <div>
                <label className="text-xs text-gray-400 block mb-1">Descripción (opcional)</label>
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                  placeholder="¿Qué tiene que hacer Briana?"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-pink-500/50 resize-none h-20"
                />
              </div>

              <div>
                <label className="text-xs text-gray-400 block mb-1">Categoría</label>
                <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-pink-500/50"
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat.value} value={cat.value} className="bg-[#1a1a2e]">{cat.label}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Minutos 🕐</label>
                  <input type="number" min="1" max="120" value={form.reward_minutes}
                    onChange={e => setForm({...form, reward_minutes: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-pink-500/50"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Monedas 🪙</label>
                  <input type="number" min="1" max="100" value={form.reward_coins}
                    onChange={e => setForm({...form, reward_coins: e.target.value})}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-pink-500/50"
                  />
                </div>
              </div>

              <button type="submit" disabled={saving || !form.title.trim()}
                className="w-full btn-primary disabled:opacity-40">
                {saving ? "Guardando..." : "Crear tarea"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
