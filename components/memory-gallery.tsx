"use client"

import type { Memory } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useMemories } from "@/hooks/use-memories"

export function MemoryGallery({ memories }: { memories: Memory[] }) {
  const { removeMemory } = useMemories()

  if (!memories?.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Gallery</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">No memories yet. Upload your first one!</CardContent>
      </Card>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {memories.map((m) => (
        <Card key={m.id} className="overflow-hidden">
          <div className="aspect-video bg-muted flex items-center justify-center">
            {m.fileType === "image" && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={m.fileUrl || "/placeholder.svg"} alt={m.title} className="h-full w-full object-cover" />
            )}
            {m.fileType === "video" && (
              <video className="h-full w-full object-cover" controls>
                <source src={m.fileUrl} />
              </video>
            )}
            {m.fileType === "audio" && (
              <div className="p-4 w-full">
                <audio className="w-full" controls src={m.fileUrl} />
              </div>
            )}
          </div>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{m.title}</CardTitle>
            <div className="flex flex-wrap gap-1 mt-2">
              {m.tags.map((t, i) => (
                <Badge key={`${m.id}-tag-${i}`} variant="secondary">
                  {t}
                </Badge>
              ))}
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {m.summary && <p className="text-sm text-muted-foreground">{m.summary}</p>}
            {m.description && <p className="text-sm">{m.description}</p>}
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-muted-foreground">{new Date(m.createdAt).toLocaleString()}</span>
              <Button variant="destructive" size="sm" onClick={() => removeMemory(m.id)}>
                Delete
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
