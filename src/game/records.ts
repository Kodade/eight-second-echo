import type { RoomId } from './room.ts'
import { sequence } from './sequence.ts'

interface RecordStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

function key(id: RoomId) {
  return `eight-second-echo:best:${id}`
}

function valid(id: RoomId, takes: unknown): takes is number {
  return typeof takes === 'number' && Number.isSafeInteger(takes)
    && takes >= (id === 'ensemble' ? 4 : 2)
}

// Only null means an empty slot. Leave unreadable or unfamiliar data untouched.
function load(storage: RecordStorage, id: RoomId): number | null | undefined {
  if (!sequence.includes(id)) return undefined
  try {
    const raw = storage.getItem(key(id))
    if (raw === null) return null
    const record = JSON.parse(raw)
    if (record?.version === 1 && valid(id, record.takes) && Object.keys(record).length === 2) {
      return record.takes
    }
  } catch {
    return undefined
  }
}

export function readBest(storage: RecordStorage | null, id: RoomId): number | null {
  return storage ? load(storage, id) ?? null : null
}

export function saveBest(storage: RecordStorage | null, id: RoomId, takes: number): number | null {
  if (!storage) return null
  const best = load(storage, id)
  if (best === undefined) return null
  if (!valid(id, takes) || (best !== null && best <= takes)) return best
  try {
    storage.setItem(key(id), JSON.stringify({ version: 1, takes }))
    return takes
  } catch {
    return best
  }
}
