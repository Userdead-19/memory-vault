// Simple localStorage-backed store for the MVP

import type { Memory } from "./types"

const KEY = "memory-vault.items"

export function loadMemories(): Memory[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Memory[]) : []
  } catch {
    return []
  }
}

export function saveMemories(items: Memory[]) {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(KEY, JSON.stringify(items))
  } catch {
    // Ignore storage errors in MVP
  }
}
