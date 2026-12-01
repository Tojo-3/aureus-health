import Dexie, { type Table } from 'dexie'

// Toutes les données vivent dans IndexedDB, sur l'appareil. Aucun serveur.
export interface KV { key: string; value: unknown }
export interface Measure { id?: number; date: string; weightKg?: number; waistCm?: number; neckCm?: number; hipCm?: number; note?: string }
export interface SetLog { exId: string; set: number; reps?: number; kg?: number; sec?: number; min?: number }
export interface SessionLog { id?: number; date: string; programId: string; title: string; minutes?: number; sets: SetLog[] }
export interface MealLog { id?: number; date: string; name: string; kcal: number; proteinG?: number; carbsG?: number; fatG?: number }

class AureusDB extends Dexie {
  kv!: Table<KV, string>
  measures!: Table<Measure, number>
  sessions!: Table<SessionLog, number>
  meals!: Table<MealLog, number>
  constructor() {
    super('aureus-health')
    this.version(1).stores({ kv: 'key', measures: '++id, date', sessions: '++id, date, programId', meals: '++id, date' })
  }
}

export const db = new AureusDB()

const TABLES = ['kv', 'measures', 'sessions', 'meals'] as const
const FORMAT = 'aureus-backup'

export async function exportBackup(): Promise<Blob> {
  const data: Record<string, unknown[]> = {}
  for (const t of TABLES) data[t] = await db.table(t).toArray()
  const payload = { format: FORMAT, version: 1, exportedAt: new Date().toISOString(), data }
  return new Blob([JSON.stringify(payload)], { type: 'application/json' })
}

export async function importBackup(file: File): Promise<void> {
  const parsed = JSON.parse(await file.text())
  if (parsed?.format !== FORMAT || typeof parsed.data !== 'object') throw new Error('invalid')
  await db.transaction('rw', TABLES.map((t) => db.table(t)), async () => {
    for (const t of TABLES) {
      const rows = parsed.data[t]
      if (!Array.isArray(rows)) continue
      await db.table(t).clear()
      await db.table(t).bulkAdd(rows)
    }
  })
}

export async function eraseAll() {
  await db.transaction('rw', TABLES.map((t) => db.table(t)), async () => {
    for (const t of TABLES) await db.table(t).clear()
  })
}

export async function getKV<T>(key: string): Promise<T | undefined> {
  return (await db.kv.get(key))?.value as T | undefined
}
export async function setKV(key: string, value: unknown) { await db.kv.put({ key, value }) }
