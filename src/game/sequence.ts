import type { RoomId } from './room.ts'

export const sequence: readonly RoomId[] = ['solo', 'ensemble', 'lift', 'press']

export const rooms: Record<RoomId, { name: string, hint: string }> = {
  solo: { name: 'One echo', hint: 'Record eight seconds. Let your echo hold the plate.' },
  ensemble: { name: 'Ensemble', hint: 'Record three echoes. Hold all three plates together.' },
  lift: { name: 'Fly Loft', hint: 'Leave an echo on the plate. Ride the lift to the gate.' },
  press: { name: 'Final Press', hint: 'Ride the lift. Wait for the press to rise, then run.' },
}

export function nextRoom(id: RoomId): RoomId | undefined {
  return sequence[sequence.indexOf(id) + 1]
}
