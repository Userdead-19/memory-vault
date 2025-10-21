"use client"

import { useState, useMemo } from "react"
import { MemoryGallery } from "@/components/memory-gallery"
import { MemoryUpload } from "@/components/memory-upload"
import { SearchBar } from "@/components/search-bar"
import { useMemories } from "@/hooks/use-memories"
import { useUser } from "@/lib/user-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

export default function Page() {
  const { userId, isLoading: userLoading } = useUser()
  const { memories, isLoading: memoriesLoading, error } = useMemories()
  const [query, setQuery] = useState("")
  const [date, setDate] = useState<string>("all")

  const filtered = useMemo(() => {
    const now = Date.now()
    const dateOk = (createdAt: number) => {
      if (date === "all") return true
      if (date === "last-7") return now - createdAt <= 7 * 24 * 60 * 60 * 1000
      if (date === "last-30") return now - createdAt <= 30 * 24 * 60 * 60 * 1000
      if (date === "this-year") return new Date(createdAt).getFullYear() === new Date().getFullYear()
      return true
    }
    const q = query.trim().toLowerCase()
    return (memories || []).filter((m) => {
      const inText =
        m.title.toLowerCase().includes(q) ||
        (m.description || "").toLowerCase().includes(q) ||
        (m.summary || "").toLowerCase().includes(q) ||
        m.tags.some((t) => t.toLowerCase().includes(q))
      return dateOk(m.createdAt) && (q ? inText : true)
    })
  }, [memories, query, date])

  const anniversaries = useMemo(() => {
    const today = new Date()
    const mm = today.getMonth()
    const dd = today.getDate()
    return (memories || []).filter((m) => {
      const d = new Date(m.createdAt)
      return d.getMonth() === mm && d.getDate() === dd
    })
  }, [memories])

  if (userLoading) {
    return (
      <main className="min-h-dvh flex items-center justify-center">
        <Spinner />
      </main>
    )
  }

  return (
    <main className="min-h-dvh flex flex-col">
      <header className="w-full border-b bg-card">
        <div className="max-w-6xl mx-auto px-4 py-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold text-balance">Personal Memory Vault</h1>
            <p className="text-sm text-muted-foreground">Store, organize, and rediscover your memories.</p>
          </div>
          <div className="hidden md:flex gap-2">
            <Button variant="outline" asChild>
              <a href="#upload">Upload</a>
            </Button>
            <Button asChild>
              <a href="#gallery">Open Gallery</a>
            </Button>
          </div>
        </div>
      </header>

      <section className="max-w-6xl mx-auto w-full px-4 py-6 grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Search & Filter</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <SearchBar value={query} onChange={setQuery} dateValue={date} onDateChange={setDate} />
            <p className="text-xs text-muted-foreground">
              Tip: Try keywords like "birthday", "vacation", file types like "image", "video", "audio", or any tag
              you've added.
            </p>
          </CardContent>
        </Card>

        <Card id="upload">
          <CardHeader>
            <CardTitle>Add a Memory</CardTitle>
          </CardHeader>
          <CardContent>
            <MemoryUpload />
          </CardContent>
        </Card>
      </section>

      {error && (
        <section className="max-w-6xl mx-auto w-full px-4">
          <Card className="bg-destructive/10 border-destructive">
            <CardContent className="pt-6">
              <p className="text-sm text-destructive">{error}</p>
            </CardContent>
          </Card>
        </section>
      )}

      {anniversaries.length > 0 && (
        <section className="max-w-6xl mx-auto w-full px-4">
          <Card className="bg-secondary">
            <CardHeader>
              <CardTitle>Today's Anniversaries</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {anniversaries.slice(0, 3).map((a) => {
                const years = Math.max(0, new Date().getFullYear() - new Date(a.createdAt).getFullYear())
                return (
                  <div key={a.id} className="text-sm">
                    <span className="font-medium">{a.title}</span>{" "}
                    <span className="text-muted-foreground">({years === 0 ? "Today" : `${years}y ago`})</span>
                  </div>
                )
              })}
              {anniversaries.length > 3 && (
                <p className="text-xs text-muted-foreground">{anniversaries.length - 3} more…</p>
              )}
            </CardContent>
          </Card>
        </section>
      )}

      <Separator className="my-6 max-w-6xl mx-auto w-full" />

      <section id="gallery" className="max-w-6xl mx-auto w-full px-4 pb-10">
        {memoriesLoading ? (
          <div className="flex justify-center py-12">
            <Spinner />
          </div>
        ) : (
          <MemoryGallery memories={filtered} />
        )}
      </section>

      <footer className="mt-auto border-t bg-card">
        <div className="max-w-6xl mx-auto px-4 py-6 text-sm text-muted-foreground">
          <p>
            <strong>Cloud-Based Memory Vault</strong> — Powered by Vercel Blob (storage), Neon (database), and Vercel AI
            Gateway (AI tagging & summarization).
          </p>
          <p className="mt-2 text-xs">
            Demo User ID: <code className="bg-muted px-2 py-1 rounded">{userId}</code>
          </p>
        </div>
      </footer>
    </main>
  )
}
