import { NextResponse } from "next/server"
import { query } from "@/lib/db"
import type { ApiResponse } from "@/lib/types"

export async function GET() {
  try {
    // Test database connection
    await query("SELECT 1")

    const response: ApiResponse<{ status: string }> = {
      success: true,
      data: { status: "healthy" },
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error("[v0] Health check error:", error)
    return NextResponse.json({ success: false, error: "Database connection failed" } as ApiResponse<null>, {
      status: 500,
    })
  }
}
