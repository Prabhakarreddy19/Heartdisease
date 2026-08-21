import { type NextRequest, NextResponse } from "next/server"
import fs from "fs"
import path from "path"

const ALLOWED_DATASETS: Record<string, { filename: string; name: string }> = {
  "heart-disease": {
    filename: "labeled_data.csv",
    name: "Heart Disease Dataset"
  },
  "pneumonia": {
    filename: "pneumonia.csv",
    name: "Pneumonia Dataset"
  },
  "combined": {
    filename: "final data set.csv",
    name: "Combined Medical Dataset"
  }
}

function parseCSV(content: string, limit: number): { headers: string[]; rows: Record<string, any>[] } {
  const lines = content.split(/\r?\n/).filter((l) => l.trim().length > 0)
  if (lines.length === 0) {
    return { headers: [], rows: [] }
  }

  const rawHeaders = lines[0].split(",").map((h) => h.trim())
  const headers = rawHeaders.filter((h) => h.length > 0)

  const rows: Record<string, any>[] = []
  const dataLines = lines.slice(1, limit + 1)

  for (const line of dataLines) {
    const values = line.split(",").map((v) => v.trim())
    const rowObj: Record<string, any> = {}
    headers.forEach((h, idx) => {
      const val = values[idx] ?? ""
      // Convert number if numeric
      const num = Number(val)
      rowObj[h] = !isNaN(num) && val !== "" ? num : val
    })
    rows.push(rowObj)
  }

  return { headers, rows }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const datasetId = searchParams.get("dataset")
    const rawLimit = Number.parseInt(searchParams.get("limit") || "10", 10)
    const limit = Math.min(Math.max(isNaN(rawLimit) ? 10 : rawLimit, 1), 50)

    if (!datasetId) {
      return NextResponse.json(
        { error: "Dataset parameter is required. Valid options: heart-disease, pneumonia, combined" },
        { status: 400 }
      )
    }

    if (!ALLOWED_DATASETS[datasetId]) {
      return NextResponse.json(
        { error: `Invalid dataset '${datasetId}'. Allowed values: ${Object.keys(ALLOWED_DATASETS).join(", ")}` },
        { status: 400 }
      )
    }

    const { filename, name } = ALLOWED_DATASETS[datasetId]

    // Candidate paths for CSV on disk (safe restricted paths only)
    const candidatePaths = [
      path.join(process.cwd(), "backend", "Datasets", filename),
      path.join(process.cwd(), "Datasets", filename),
      path.join(process.cwd(), "..", "backend", "Datasets", filename),
    ]

    let foundPath: string | null = null
    for (const p of candidatePaths) {
      if (fs.existsSync(p)) {
        foundPath = p
        break
      }
    }

    if (foundPath) {
      const fileContent = await fs.promises.readFile(foundPath, "utf-8")
      const { headers, rows } = parseCSV(fileContent, limit)

      return NextResponse.json({
        dataset: datasetId,
        datasetName: name,
        source: "disk_csv",
        totalSampled: rows.length,
        headers,
        data: rows,
      })
    }

    // Fallback benchmark sample if file not found
    const fallbackData = getFallbackData(datasetId, limit)
    return NextResponse.json({
      dataset: datasetId,
      datasetName: name,
      source: "fallback_benchmark",
      totalSampled: fallbackData.length,
      headers: fallbackData.length > 0 ? Object.keys(fallbackData[0]) : [],
      data: fallbackData,
    })

  } catch (error) {
    console.error("Sample data fetch error:", error)
    return NextResponse.json(
      { error: "Internal server error reading dataset sample" },
      { status: 500 }
    )
  }
}

function getFallbackData(dataset: string, limit: number) {
  if (dataset === "heart-disease") {
    return Array.from({ length: limit }, (_, i) => ({
      Age: 40 + (i * 3) % 40,
      Sex: i % 2 === 0 ? "M" : "F",
      ChestPainType: ["ASY", "NAP", "ATA", "TA"][i % 4],
      RestingBP: 120 + (i * 5) % 40,
      RestingECG: ["Normal", "ST", "LVH"][i % 3],
      MaxHR: 130 + (i * 7) % 50,
      ExerciseAngina: i % 3 === 0 ? "Y" : "N",
      Oldpeak: Math.round(((i * 0.4) % 3) * 10) / 10,
      ST_Slope: ["Up", "Flat", "Down"][i % 3],
      HeartDisease: i % 2 === 0 ? 1 : 0,
    }))
  }

  if (dataset === "pneumonia") {
    return Array.from({ length: limit }, (_, i) => ({
      Age: 30 + (i * 4) % 50,
      Cough: i % 2 === 0 ? "Yes" : "No",
      Fever: i % 3 === 0 ? "Yes" : "No",
      ShortnessOfBreath: i % 2 === 1 ? "Yes" : "No",
      Fatigue: "Yes",
      ChestPain: i % 4 === 0 ? "Yes" : "No",
      UnderlyingHealthConditions: ["None", "Asthma", "Diabetes", "COPD", "Hypertension"][i % 5],
      Pneumonia: i % 3 === 0 ? "Yes" : "No",
    }))
  }

  return Array.from({ length: limit }, (_, i) => ({
    RecordID: `REC-${1000 + i}`,
    Condition: i % 2 === 0 ? "Cardiovascular" : "Respiratory",
    RiskScore: Math.round((0.3 + (i * 0.1) % 0.6) * 100) / 100,
    Status: "Verified",
  }))
}
