"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Heart, TreesIcon as Lungs, Calendar, Download } from "lucide-react"

interface PredictionRecord {
  id: string
  type: "Heart Disease" | "Pneumonia"
  patientId: string
  risk: "Low" | "Medium" | "High"
  probability: number
  confidence: number
  timestamp: string
  status: "completed" | "processing"
}

const mockPredictions: PredictionRecord[] = [
  {
    id: "P001",
    type: "Heart Disease",
    patientId: "PT-2024-001",
    risk: "High",
    probability: 87,
    confidence: 94,
    timestamp: "2024-12-15T10:30:00Z",
    status: "completed",
  },
  {
    id: "P002",
    type: "Pneumonia",
    patientId: "PT-2024-002",
    risk: "Low",
    probability: 23,
    confidence: 89,
    timestamp: "2024-12-15T09:15:00Z",
    status: "completed",
  },
  {
    id: "P003",
    type: "Heart Disease",
    patientId: "PT-2024-003",
    risk: "Medium",
    probability: 56,
    confidence: 82,
    timestamp: "2024-12-15T08:45:00Z",
    status: "completed",
  },
]

export function PredictionHistory() {
  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleString()
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="font-sans">Prediction History</CardTitle>
            <CardDescription className="font-serif">Recent AI model predictions and results</CardDescription>
          </div>
          <Button variant="outline" size="sm" className="bg-transparent">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {mockPredictions.map((prediction) => (
            <div key={prediction.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
              <div className="flex items-center gap-4">
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-muted">
                  {prediction.type === "Heart Disease" ? (
                    <Heart className="h-5 w-5 text-red-500" />
                  ) : (
                    <Lungs className="h-5 w-5 text-blue-500" />
                  )}
                </div>
                <div>
                  <p className="font-medium font-sans">
                    {prediction.type} - {prediction.patientId}
                  </p>
                  <p className="text-sm text-muted-foreground font-serif flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {formatDate(prediction.timestamp)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <Badge
                    variant={
                      prediction.risk === "High"
                        ? "destructive"
                        : prediction.risk === "Medium"
                          ? "secondary"
                          : "default"
                    }
                  >
                    {prediction.risk} Risk
                  </Badge>
                  <p className="text-sm text-muted-foreground font-serif mt-1">
                    {prediction.probability}% ({prediction.confidence}% confidence)
                  </p>
                </div>
                <Button variant="ghost" size="sm">
                  View Details
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
