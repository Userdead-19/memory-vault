"use client"

import type React from "react"

import { useState } from "react"
import { useMemories } from "@/hooks/use-memories"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"

export function MemoryUpload() {
  const { addMemory, isAdding } = useMemories()
  const [file, setFile] = useState<File | null>(null)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [tags, setTags] = useState("")

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file || !title.trim()) return
    await addMemory(file, {
      title: title.trim(),
      description: description.trim(),
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    })
    setFile(null)
    setTitle("")
    setDescription("")
    setTags("")
  }

  const fileTypeHint = file?.type || "—"

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="file">Media</Label>
        <Input
          id="file"
          type="file"
          accept="image/*,video/*,audio/*"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
        <p className="text-xs text-muted-foreground">Accepted: images, videos, audio. Detected type: {fileTypeHint}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            placeholder="e.g., Summer trip to Goa"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="tags">Tags</Label>
          <Input
            id="tags"
            placeholder="e.g., vacation, beach, family"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="desc">Description</Label>
        <Textarea
          id="desc"
          placeholder="Add an optional description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <Separator />

      <div className="flex items-center justify-end gap-2">
        <Button type="submit" disabled={!file || !title.trim() || isAdding}>
          {isAdding ? "Saving…" : "Save Memory"}
        </Button>
      </div>
    </form>
  )
}
