import { useSyncExternalStore } from 'react'
import { readStored, removeStored, writeStored } from './storage'

export type AppRole = 'family' | 'doctor'

const ROLE_KEY = 'shotorko.role'
const listeners = new Set<() => void>()

function storedRole(): AppRole | null {
  const stored = readStored(ROLE_KEY)
  return stored === 'family' || stored === 'doctor' ? stored : null
}

let currentRole: AppRole | null = storedRole()

export function setRole(role: AppRole | null): void {
  currentRole = role
  if (role === null) removeStored(ROLE_KEY)
  else writeStored(ROLE_KEY, role)
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useRole(): AppRole | null {
  return useSyncExternalStore(subscribe, () => currentRole)
}
