import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const dataset = searchParams.get("dataset")
    const limit = Number.parseInt(searchParams.get("limit") || "10")

    if (!dataset) {
      return NextResponse.json({ error: "Dataset parameter is required" }, { status: 400 })
    }

    // In a real implementation, this would fetch from your actual datasets
    let sampleData

    if (dataset === "heart-disease") {
      sampleData = await fetchHeartDiseaseSample(limit)
    } else if (dataset === "pneumonia") {
      sampleData = await fetchPneumoniaSample(limit)
    } else {
      return NextResponse.json({ error: "Invalid dataset" }, { status: 400 })
    }

    return NextResponse.json({
      dataset,
      records: sampleData.length,
      data: sampleData,
    })
  } catch (error) {
    console.error("Sample data fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

async function fetchHeartDiseaseSample(limit: number) {
  // In production, this would fetch from the actual CSV or database
  return Array.from({ length: Math.min(limit, 10) }, (_, i) => ({
    id: `HD${String(i + 1).padStart(3, "0")}`,
    age: 40 + Math.floor(Math.random() * 40),
    sex: Math.random() > 0.5 ? "M" : "F",
    chestPainType: ["ASY", "NAP", "ATA", "TA"][Math.floor(Math.random() * 4)],
    restingBP: 110 + Math.floor(Math.random() * 50),
    restingECG: ["Normal", "ST", "LVH"][Math.floor(Math.random() * 3)],
    maxHR: 120 + Math.floor(Math.random() * 80),
    exerciseAngina: Math.random() > 0.7 ? "Y" : "N",
    oldpeak: Math.round(Math.random() * 4 * 10) / 10,
    stSlope: ["Up", "Flat", "Down"][Math.floor(Math.random() * 3)],
    heartDisease: Math.random() > 0.6 ? 1 : 0,
  }))
}

async function fetchPneumoniaSample(limit: number) {
  return Array.from({ length: Math.min(limit, 10) }, (_, i) => ({
    id: `PN${String(i + 1).padStart(3, "0")}`,
    age: 25 + Math.floor(Math.random() * 60),
    cough: Math.random() > 0.4 ? "Yes" : "No",
    fever: Math.random() > 0.6 ? "Yes" : "No",
    shortnessOfBreath: Math.random() > 0.7 ? "Yes" : "No",
    fatigue: Math.random() > 0.5 ? "Yes" : "No",
    chestPain: Math.random() > 0.6 ? "Yes" : "No",
    underlyingHealthConditions: ["None", "Heart Disease", "COPD", "Diabetes", "Asthma"][Math.floor(Math.random() * 5)],
    pneumonia: Math.random() > 0.7 ? "Yes" : "No",
  }))
}
