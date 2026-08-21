import { type NextRequest, NextResponse } from "next/server"

export interface DatasetMeta {
  id: string
  name: string
  description: string
  records: number
  features: number
  targetColumn: string
  featureList: string[]
  dataTypes: Record<string, string>
  classDistribution: Record<string, string | number>
  lastUpdated: string
  status: "active" | "processing" | "ready"
  accuracy: number
}

const DATASETS: DatasetMeta[] = [
  {
    id: "heart-disease",
    name: "Heart Disease Clinical Dataset",
    description: "Comprehensive cardiovascular prediction dataset with 918 patient observations across key ECG, chest pain, and hemodynamic features.",
    records: 918,
    features: 12,
    targetColumn: "HeartDisease (0: Normal, 1: Disease)",
    featureList: [
      "Age_In_Days",
      "Sex",
      "ChestPainType",
      "RestingBP",
      "RestingECG",
      "MaxHR",
      "ExerciseAngina",
      "Oldpeak",
      "ST_Slope",
      "slp",
      "caa",
      "thall"
    ],
    dataTypes: {
      Age_In_Days: "Numeric (Years)",
      Sex: "Categorical (M/F)",
      ChestPainType: "Categorical (ASY, ATA, NAP, TA)",
      RestingBP: "Numeric (mmHg)",
      RestingECG: "Categorical (Normal, ST, LVH)",
      MaxHR: "Numeric (bpm)",
      ExerciseAngina: "Categorical (Y/N)",
      Oldpeak: "Numeric (ST depression)",
      ST_Slope: "Categorical (Up, Flat, Down)",
      HeartDisease: "Binary Target (0/1)"
    },
    classDistribution: {
      "Positive (Disease)": "55.3% (508 cases)",
      "Negative (Normal)": "44.7% (410 cases)"
    },
    lastUpdated: "2024-12-15T10:00:00Z",
    status: "active",
    accuracy: 85.3,
  },
  {
    id: "pneumonia",
    name: "Pneumonia Symptom & Clinical Dataset",
    description: "Respiratory diagnostic dataset mapping vital symptom indicators and underlying health conditions to pneumonia outcomes.",
    records: 100,
    features: 7,
    targetColumn: "Pneumonia (Yes/No)",
    featureList: [
      "Age",
      "Cough",
      "Fever",
      "Shortness of Breath",
      "Fatigue",
      "Chest Pain",
      "Underlying Health Conditions"
    ],
    dataTypes: {
      Age: "Numeric (Years)",
      Cough: "Binary (Yes/No)",
      Fever: "Binary (Yes/No)",
      "Shortness of Breath": "Binary (Yes/No)",
      Fatigue: "Binary (Yes/No)",
      "Chest Pain": "Binary (Yes/No)",
      "Underlying Health Conditions": "Categorical (Asthma, COPD, Diabetes, Hypertension, None)",
      Pneumonia: "Binary Target (Yes/No)"
    },
    classDistribution: {
      "Positive (Pneumonia)": "38.0% (38 cases)",
      "Negative (Normal)": "62.0% (62 cases)"
    },
    lastUpdated: "2024-12-14T15:30:00Z",
    status: "active",
    accuracy: 90.0,
  },
  {
    id: "combined",
    name: "Combined Multi-Condition Dataset",
    description: "Merged multi-modal dataset integrating cardiovascular metrics and respiratory symptom profiles for holistic risk scoring.",
    records: 1018,
    features: 19,
    targetColumn: "Condition (Heart Disease / Pneumonia)",
    featureList: [
      "Age",
      "Sex",
      "ChestPainType",
      "RestingBP",
      "RestingECG",
      "MaxHR",
      "ExerciseAngina",
      "Oldpeak",
      "ST_Slope",
      "Cough",
      "Fever",
      "ShortnessOfBreath",
      "Fatigue"
    ],
    dataTypes: {
      Age: "Numeric (Years)",
      Hemodynamics: "Multi-parameter",
      Symptoms: "Multi-parameter",
      Diagnosis: "Multi-class Target"
    },
    classDistribution: {
      "Cardiovascular Cohort": "918 records",
      "Respiratory Cohort": "100 records"
    },
    lastUpdated: "2024-12-15T09:15:00Z",
    status: "ready",
    accuracy: 87.6,
  },
]

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const datasetId = searchParams.get("id")

    if (datasetId) {
      const dataset = DATASETS.find((d) => d.id === datasetId)
      if (!dataset) {
        return NextResponse.json(
          { error: `Dataset '${datasetId}' not found. Valid IDs: heart-disease, pneumonia, combined` },
          { status: 404 }
        )
      }
      return NextResponse.json(dataset)
    }

    return NextResponse.json(DATASETS)
  } catch (error) {
    console.error("Dataset fetch error:", error)
    return NextResponse.json({ error: "Internal server error fetching datasets" }, { status: 500 })
  }
}
