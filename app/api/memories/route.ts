import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import type { Memory, ApiResponse } from "@/lib/types"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const userId = searchParams.get("userId")
    const limit = Number.parseInt(searchParams.get("limit") || "50")
    const offset = Number.parseInt(searchParams.get("offset") || "0")

    if (!userId) {
      return NextResponse.json({ success: false, error: "Missing userId" } as ApiResponse<null>, { status: 400 })
    }

    const results = await query(
      `SELECT m.id, m.user_id, m.file_url, m.file_name, m.file_type, m.file_size,
              m.title, m.description, m.created_at, m.uploaded_at, m.duration_seconds,
              ARRAY_AGG(DISTINCT t.tag) as tags,
              s.summary_text as summary
       FROM memories m
       LEFT JOIN tags t ON m.id = t.memory_id
       LEFT JOIN summaries s ON m.id = s.memory_id
       WHERE m.user_id = $1
       GROUP BY m.id, s.summary_text
       ORDER BY m.created_at DESC
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset],
    )

    const memories: Memory[] = results.map((row: any) => ({
      id: row.id,
      userId: row.user_id,
      fileName: row.file_name,
      fileType: row.file_type,
      fileUrl: row.file_url,
      fileSize: row.file_size,
      title: row.title,
      description: row.description,
      tags: row.tags?.filter((t: string) => t !== null) || [],
      summary: row.summary,
      durationSeconds: row.duration_seconds,
      createdAt: new Date(row.created_at).getTime(),
      uploadedAt: new Date(row.uploaded_at).getTime(),
    }))

    const response: ApiResponse<{ memories: Memory[] }> = {
      success: true,
      data: { memories },
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("[v0] Get memories error:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch memories" } as ApiResponse<null>, {
      status: 500,
    })
  }
}
