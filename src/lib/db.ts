import { ensureDb } from './init'

export function getDb() {
  return ensureDb()
}
