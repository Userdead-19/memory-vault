"use client"

import useSWR from "swr"
import { useUser } from "@/lib/user-context"
import type { Memory } from "@/lib/types"
import { useCallback, useState } from "react"

type AddMeta = {
  title: string
  description?: string
  tags?: string[]
}

export function useMemories() {
  const { userId } = useUser()
  const [isAdding, setIsAdding] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const { data, mutate, isLoading } = useSWR<Memory[]>(
    userId ? `/api/memories?userId=${userId}` : null,
    async (url) => {
      const res = await fetch(url)
      if (!res.ok) throw new Error("Failed to fetch memories")
      const json = await res.json()
      return json.data?.memories || []
    },
    {
      fallbackData: [],
      revalidateOnFocus: false,
    },
  )

  const addMemory = useCallback(
    async (file: File, meta: AddMeta) => {
      if (!userId) {
        setError("User not initialized")
        return
      }

      setIsAdding(true)
      setError(null)

      try {
        const formData = new FormData()
        formData.append("file", file)
        formData.append("userId", userId)
        formData.append("title", meta.title)
        formData.append("description", meta.description || "")

        const res = await fetch("/api/memories/upload", {
          method: "POST",
          body: formData,
        })

        if (!res.ok) {
          const err = await res.json()
          throw new Error(err.error || "Upload failed")
        }

        const result = await res.json()

        await mutate()
      } catch (err) {
        const message = err instanceof Error ? err.message : "Upload failed"
        setError(message)
        console.error("[v0] Add memory error:", err)
      } finally {
        setIsAdding(false)
      }
    },
    [userId, mutate],
  )

  const removeMemory = useCallback(
    async (id: string) => {
      if (!userId) return

      try {
        const res = await fetch("/api/memories/delete", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ memoryId: id, userId }),
        })

        if (!res.ok) throw new Error("Delete failed")

        await mutate()
      } catch (err) {
        console.error("[v0] Remove memory error:", err)
      }
    },
    [userId, mutate],
  )

  return {
    memories: data || [],
    addMemory,
    removeMemory,
    isAdding,
    isLoading,
    error,
  }
}
