export type MemoryKind = "image" | "video" | "audio"

export type Memory = {
  id: string
  userId: string
  fileName: string
  fileType: MemoryKind
  fileUrl: string
  fileSize?: number
  title?: string
  description?: string
  tags: string[]
  summary?: string
  transcript?: string
  durationSeconds?: number
  createdAt: number
  uploadedAt: number
}

export type Tag = {
  id: string
  memoryId: string
  tag: string
  confidence: number
}

export type Summary = {
  id: string
  memoryId: string
  summaryText: string
  summaryType: "transcript" | "description" | "auto-generated"
}

export type ApiResponse<T> = {
  success: boolean
  data?: T
  error?: string
}

export type UploadResponse = {
  memoryId: string
  fileUrl: string
  tags: string[]
  summary?: string
}

export type SearchResponse = {
  memories: Memory[]
  total: number
}
