import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import { uploadToBlob } from "@/lib/blob"
import { generateTags, generateSummary } from "@/lib/ai-helper"
import type { UploadResponse, ApiResponse } from "@/lib/types"

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File
    const userId = formData.get("userId") as string
    const title = formData.get("title") as string
    const description = formData.get("description") as string

    if (!file || !userId) {
      return NextResponse.json({ success: false, error: "Missing file or userId" } as ApiResponse<null>, {
        status: 400,
      })
    }

    // Determine file type
    const fileType = file.type.startsWith("image/")
      ? "image"
      : file.type.startsWith("video/")
        ? "video"
        : file.type.startsWith("audio/")
          ? "audio"
          : "image"

    // Upload to Blob
    const buffer = await file.arrayBuffer()
    const blobData = await uploadToBlob(`${userId}/${Date.now()}-${file.name}`, Buffer.from(buffer), file.type)

    // Store metadata in Neon
    const result = await query(
      `INSERT INTO memories (user_id, file_url, file_name, file_type, file_size, title, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id`,
      [userId, blobData.url, file.name, fileType, file.size, title || file.name, description],
    )

    const memoryId = result[0].id

    // Generate tags using AI
    const tags = await generateTags(title || file.name, description || "", fileType)

    // Store tags
    for (const tag of tags) {
      await query(`INSERT INTO tags (memory_id, tag, confidence) VALUES ($1, $2, $3)`, [memoryId, tag, 0.9])
    }

    // Generate summary if description provided
    let summary: string | undefined
    if (description) {
      summary = await generateSummary(description, "description")
      await query(`INSERT INTO summaries (memory_id, summary_text, summary_type) VALUES ($1, $2, $3)`, [
        memoryId,
        summary,
        "description",
      ])
    }

    const response: ApiResponse<UploadResponse> = {
      success: true,
      data: {
        memoryId,
        fileUrl: blobData.url,
        tags,
        summary,
      },
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("[v0] Upload error:", error)
    return NextResponse.json({ success: false, error: "Upload failed" } as ApiResponse<null>, { status: 500 })
  }
}
