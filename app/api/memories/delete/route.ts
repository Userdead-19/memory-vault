import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/db"
import { deleteFromBlob } from "@/lib/blob"
import type { ApiResponse } from "@/lib/types"

export async function DELETE(request: NextRequest) {
  try {
    const { memoryId, userId } = await request.json()

    if (!memoryId || !userId) {
      return NextResponse.json({ success: false, error: "Missing memoryId or userId" } as ApiResponse<null>, {
        status: 400,
      })
    }

    // Get memory details
    const result = await query(`SELECT file_url FROM memories WHERE id = $1 AND user_id = $2`, [memoryId, userId])

    if (result.length === 0) {
      return NextResponse.json({ success: false, error: "Memory not found" } as ApiResponse<null>, { status: 404 })
    }

    const fileUrl = result[0].file_url

    // Delete from Blob
    await deleteFromBlob(fileUrl)

    // Delete from database (cascades to tags and summaries)
    await query(`DELETE FROM memories WHERE id = $1`, [memoryId])

    const response: ApiResponse<null> = {
      success: true,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("[v0] Delete error:", error)
    return NextResponse.json({ success: false, error: "Delete failed" } as ApiResponse<null>, { status: 500 })
  }
}
