import { type NextRequest, NextResponse } from "next/server"

interface Dataset {
  id: string
  name: string
  description: string
  records: number
  features: number
  lastUpdated: string
  status: "active" | "processing" | "error"
  accuracy: number
  url: string
}

const datasets: Dataset[] = [
  {
    id: "heart-disease",
    name: "Heart Disease Dataset",
    description: "Comprehensive heart disease prediction dataset with patient medical records",
    records: 10420,
    features: 14,
    lastUpdated: "2024-12-15T10:00:00Z",
    status: "active",
    accuracy: 94.2,
    url: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/labeled_data-W432f0JvqHQ31uzRfAClIawbnzuWxo.csv",
  },
  {
    id: "pneumonia",
    name: "Pneumonia Dataset",
    description: "Pneumonia prediction dataset with symptom and patient history data",
    records: 8500,
    features: 8,
    lastUpdated: "2024-12-14T15:30:00Z",
    status: "active",
    accuracy: 91.8,
    url: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/pneumonia-Bfn5dgYvHz2ditOdC4a0tactOlQUEa.csv",
  },
  {
    id: "combined",
    name: "Combined Medical Dataset",
    description: "Merged dataset combining heart disease and pneumonia prediction data",
    records: 15200,
    features: 21,
    lastUpdated: "2024-12-15T09:15:00Z",
    status: "processing",
    accuracy: 92.5,
    url: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/final%20data%20set-h16yjLxGoY5TanU5jeaG2k4hzZsCo5.csv",
  },
]

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const datasetId = searchParams.get("id")

    if (datasetId) {
      const dataset = datasets.find((d) => d.id === datasetId)
      if (!dataset) {
        return NextResponse.json({ error: "Dataset not found" }, { status: 404 })
      }
      return NextResponse.json(dataset)
    }

    return NextResponse.json(datasets)
  } catch (error) {
    console.error("Dataset fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
