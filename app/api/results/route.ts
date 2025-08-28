import { type NextRequest, NextResponse } from "next/server"
import { saveTestResult } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const result = await request.json()

    await saveTestResult(result)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Save result error:", error)
    return NextResponse.json({ error: "Failed to save result" }, { status: 500 })
  }
}
