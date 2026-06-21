import Database from 'better-sqlite3'
import path from 'path'
import fs from 'fs'

const DB_PATH = path.join(process.cwd(), 'data', 'briana.db')
let db: Database.Database | null = null

function ensureDir(dir: string) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
}

export function ensureDb(): Database.Database {
  if (db) return db

  ensureDir(path.dirname(DB_PATH))
  db = new Database(DB_PATH)
  db.pragma('journal_mode = WAL')
  db.pragma('foreign_keys = ON')

  db.exec(`
    CREATE TABLE IF NOT EXISTS parents (
      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      pin_code TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS children (
      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      parent_id TEXT NOT NULL,
      name TEXT NOT NULL,
      avatar TEXT DEFAULT '🦋',
      birth_date TEXT,
      level INTEGER DEFAULT 1,
      points INTEGER DEFAULT 0,
      coins INTEGER DEFAULT 0,
      total_earned_minutes INTEGER DEFAULT 0,
      theme_color TEXT DEFAULT '#FF6B9D',
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (parent_id) REFERENCES parents(id)
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      child_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      reward_minutes INTEGER DEFAULT 10,
      reward_coins INTEGER DEFAULT 5,
      category TEXT NOT NULL DEFAULT 'habitos',
      icon TEXT DEFAULT '⭐',
      is_recurring INTEGER DEFAULT 1,
      recurring_type TEXT DEFAULT 'daily',
      position INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (child_id) REFERENCES children(id)
    );

    CREATE TABLE IF NOT EXISTS task_completions (
      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      task_id TEXT NOT NULL,
      child_id TEXT NOT NULL,
      completed_at TEXT DEFAULT (datetime('now')),
      date TEXT DEFAULT (date('now')),
      photo_url TEXT,
      approved INTEGER,
      approved_by TEXT,
      earned_minutes INTEGER DEFAULT 0,
      earned_coins INTEGER DEFAULT 0,
      FOREIGN KEY (task_id) REFERENCES tasks(id),
      FOREIGN KEY (child_id) REFERENCES children(id)
    );

    CREATE TABLE IF NOT EXISTS rewards (
      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      child_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      cost_coins INTEGER DEFAULT 0,
      cost_minutes INTEGER DEFAULT 0,
      type TEXT NOT NULL DEFAULT 'screen_time',
      icon TEXT DEFAULT '🎮',
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (child_id) REFERENCES children(id)
    );

    CREATE TABLE IF NOT EXISTS reward_redemptions (
      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      child_id TEXT NOT NULL,
      reward_id TEXT NOT NULL,
      redeemed_at TEXT DEFAULT (datetime('now')),
      approved INTEGER DEFAULT 0,
      FOREIGN KEY (child_id) REFERENCES children(id),
      FOREIGN KEY (reward_id) REFERENCES rewards(id)
    );

    CREATE TABLE IF NOT EXISTS screen_time_logs (
      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      child_id TEXT NOT NULL,
      date TEXT DEFAULT (date('now')),
      earned_minutes INTEGER DEFAULT 0,
      used_minutes INTEGER DEFAULT 0,
      FOREIGN KEY (child_id) REFERENCES children(id)
    );

    CREATE TABLE IF NOT EXISTS achievements (
      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      child_id TEXT NOT NULL,
      key TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      icon TEXT DEFAULT '🏆',
      unlocked_at TEXT,
      FOREIGN KEY (child_id) REFERENCES children(id)
    );

    CREATE TABLE IF NOT EXISTS daily_goals (
      id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
      child_id TEXT NOT NULL,
      title TEXT NOT NULL,
      target INTEGER DEFAULT 1,
      progress INTEGER DEFAULT 0,
      reward_coins INTEGER DEFAULT 0,
      date TEXT DEFAULT (date('now')),
      FOREIGN KEY (child_id) REFERENCES children(id)
    );
  `)

  try {
    const parentCount = db.prepare('SELECT COUNT(*) as count FROM parents').get() as { count: number }
    if (parentCount.count > 0) return db

    const bcrypt = require('bcryptjs')
    const hashedPin = bcrypt.hashSync('1234', 10)

    db.prepare(`INSERT INTO parents (id, email, name, pin_code) VALUES (?, ?, ?, ?)`)
      .run('parent-001', 'papa@briana.app', 'Papá', hashedPin)
    db.prepare(`INSERT INTO children (id, parent_id, name, avatar, theme_color) VALUES (?, ?, ?, ?, ?)`)
      .run('child-001', 'parent-001', 'Briana', '🦋', '#FF6B9D')

    const tasks = [
      ['🧹', 'Tender la cama', 'Dejar tu cama ordenada y bonita', 10, 5, 'hogar', 0],
      ['🪥', 'Cepillarse los dientes', 'Dientes limpios después de cada comida', 5, 3, 'habitos', 1],
      ['🐱', 'Alimentar los gatos', 'Darles comida y agua fresca', 10, 5, 'hogar', 2],
      ['📚', 'Hacer tareas del colegio', 'Terminar todas las tareas pendientes', 20, 10, 'estudio', 3],
      ['📖', 'Leer 20 minutos', 'Leer un libro que te guste', 15, 8, 'estudio', 4],
      ['🎨', 'Dibujar o pintar', 'Crear algo bonito con tu imaginación', 15, 8, 'creatividad', 5],
      ['🏃', 'Actividad física', 'Saltar, bailar o hacer ejercicio 15 min', 15, 8, 'ejercicio', 6],
      ['🥗', 'Comer bien', 'Terminar toda la comida del plato', 10, 5, 'habitos', 7],
      ['💧', 'Tomar agua', 'Tomar 2 vasos de agua', 5, 3, 'habitos', 8],
      ['🌙', 'Dormir temprano', 'Acostarte antes de las 8:30pm', 15, 10, 'habitos', 9],
      ['🧸', 'Arreglar tu habitación', 'Todo en su lugar antes de dormir', 15, 8, 'hogar', 10],
      ['🗣️', 'Practicar inglés 15 min', 'Ver un video o cantar en inglés', 15, 10, 'estudio', 11],
    ]

    const insertTask = db.prepare(
      `INSERT INTO tasks (id, child_id, title, description, reward_minutes, reward_coins, category, icon, recurring_type, position)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'daily', ?)`
    )
    tasks.forEach(([icon, title, desc, mins, coins, cat, pos]) => {
      insertTask.run(`task-${(title as string).toLowerCase().replace(/\s+/g, '-')}`, 'child-001', title, desc, mins, coins, cat, icon, pos)
    })

    const achievements = [
      ['primer-paso', 'Primer Paso', 'Completa tu primera tarea', '🌟'],
      ['siete-dias', 'Súper Constante', '7 días seguidos cumpliendo', '🔥'],
      ['estrella-orden', 'Reina del Orden', '10 tareas del hogar completadas', '👑'],
      ['lectora', 'Pequeña Lectora', 'Lee 5 veces en una semana', '📚'],
      ['bilingue', 'Bilingüe', 'Practica inglés 7 veces', '🌎'],
      ['artista', 'Gran Artista', 'Completa 5 dibujos', '🎨'],
    ]

    const insertAch = db.prepare(
      `INSERT INTO achievements (id, child_id, key, title, description, icon) VALUES (?, ?, ?, ?, ?, ?)`
    )
    achievements.forEach(([key, title, desc, icon]) => {
      insertAch.run(`ach-${key}`, 'child-001', key, title, desc, icon)
    })

    console.log('✅ BD inicializada con datos de ejemplo')
  } catch (err) {
    // Database already has data, ignore
  }

  return db
}
