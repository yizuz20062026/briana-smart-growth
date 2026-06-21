export interface Child {
  id: string
  name: string
  avatar: string
  birth_date: string
  level: number
  points: number
  coins: number
  total_earned_minutes: number
  theme_color: string
}

export interface Task {
  id: string
  child_id: string
  title: string
  description: string | null
  reward_minutes: number
  reward_coins: number
  category: TaskCategory
  icon: string
  is_recurring: boolean
  recurring_type: RecurringType | null
  created_at: string
}

export type TaskCategory = "habitos" | "estudio" | "hogar" | "creatividad" | "ejercicio"
export type RecurringType = "daily" | "weekdays" | "weekends" | "weekly"

export interface TaskCompletion {
  id: string
  task_id: string
  child_id: string
  completed_at: string
  photo_url: string | null
  approved: boolean | null
  approved_by: string | null
  earned_minutes: number
  earned_coins: number
}

export interface Reward {
  id: string
  child_id: string
  name: string
  description: string | null
  cost_coins: number
  cost_minutes: number
  type: RewardType
  icon: string
  is_active: boolean
}

export type RewardType = "screen_time" | "activity" | "physical" | "special"

export interface Achievement {
  id: string
  child_id: string
  key: string
  title: string
  description: string
  icon: string
  unlocked_at: string | null
}

export interface ScreenTimeLog {
  id: string
  child_id: string
  date: string
  earned_minutes: number
  used_minutes: number
}

export interface ParentUser {
  id: string
  email: string
  name: string
  pin_code: string
}
