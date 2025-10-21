import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import type { SearchResponse, ApiResponse, Memory } from "@/lib/types"

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const userId = searchParams.get("userId")
    const keyword = searchParams.get("keyword")
    const tag = searchParams.get("tag")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    const limit = Number.parseInt(searchParams.get("limit") || "20")
    const offset = Number.parseInt(searchParams.get("offset") || "0")

    if (!userId) {
      return NextResponse.json({ success: false, error: "Missing userId" } as ApiResponse<null>, { status: 400 })
    }

    let whereClause = "WHERE m.user_id = $1"
    const params: any[] = [userId]
    let paramIndex = 2

    // Search by keyword in title or summary
    if (keyword) {
      whereClause += ` AND (m.title ILIKE $${paramIndex} OR s.summary_text ILIKE $${paramIndex})`
      params.push(`%${keyword}%`)
      paramIndex++
    }

    // Filter by tag
    if (tag) {
      whereClause += ` AND t.tag ILIKE $${paramIndex}`
      params.push(`%${tag}%`)
      paramIndex++
    }

    // Filter by date range
    if (startDate) {
      whereClause += ` AND m.created_at >= $${paramIndex}`
      params.push(new Date(startDate))
      paramIndex++
    }

    if (endDate) {
      whereClause += ` AND m.created_at <= $${paramIndex}`
      params.push(new Date(endDate))
      paramIndex++
    }

    // Get total count
    const countResult = await query(
      `SELECT COUNT(DISTINCT m.id) as count FROM memories m
       LEFT JOIN tags t ON m.id = t.memory_id
       LEFT JOIN summaries s ON m.id = s.memory_id
       ${whereClause}`,
      params,
    )

    const total = countResult[0].count

    // Get paginated results
    const results = await query(
      `SELECT DISTINCT m.id, m.user_id, m.file_url, m.file_name, m.file_type, m.file_size,
              m.title, m.description, m.created_at, m.uploaded_at, m.duration_seconds,
              ARRAY_AGG(DISTINCT t.tag) as tags,
              s.summary_text as summary
       FROM memories m
       LEFT JOIN tags t ON m.id = t.memory_id
       LEFT JOIN summaries s ON m.id = s.memory_id
       ${whereClause}
       GROUP BY m.id, s.summary_text
       ORDER BY m.created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...params, limit, offset],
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

    const response: ApiResponse<SearchResponse> = {
      success: true,
      data: {
        memories,
        total,
      },
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("[v0] Search error:", error)
    return NextResponse.json({ success: false, error: "Search failed" } as ApiResponse<null>, { status: 500 })
  }
}
