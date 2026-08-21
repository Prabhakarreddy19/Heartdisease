import { type NextRequest, NextResponse } from "next/server"

const BACKEND_URL = process.env.FASTAPI_URL || process.env.BACKEND_URL || "http://localhost:8000"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Forward the request to the FastAPI backend
    const response = await fetch(`${BACKEND_URL}/api/generate-pdf`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    })

    if (!response.ok) {
      throw new Error(`Backend responded with status: ${response.status}`)
    }

    // Get the PDF binary data
    const pdfBuffer = await response.arrayBuffer()

    // Extract filename from Content-Disposition header
    const contentDisposition = response.headers.get("Content-Disposition")
    const filename = contentDisposition?.match(/filename="([^"]+)"/)?.[1] || "report.pdf"

    // Return the PDF as a download
    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`
      }
    })

  } catch (error) {
    console.error("PDF generation error:", error)
    return NextResponse.json(
      { 
        success: false, 
        message: "Failed to generate PDF", 
        error: error instanceof Error ? error.message : "Unknown error"
      }, 
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    // Forward GET requests to the test PDF endpoint
    const response = await fetch(`${BACKEND_URL}/api/generate-pdf/test`)

    if (!response.ok) {
      throw new Error(`Backend responded with status: ${response.status}`)
    }

    const pdfBuffer = await response.arrayBuffer()

    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": "attachment; filename=\"Test_Report.pdf\""
      }
    })

  } catch (error) {
    console.error("Test PDF generation error:", error)
    return NextResponse.json(
      { 
        success: false, 
        message: "Failed to generate test PDF",
        error: error instanceof Error ? error.message : "Unknown error" 
      }, 
      { status: 500 }
    )
  }
}
