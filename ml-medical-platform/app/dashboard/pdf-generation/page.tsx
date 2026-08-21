"use client"

import { useState } from "react"
import { DashboardHeader } from "@/components/dashboard-header"   // ✅ now works

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FileDown, FileText, Download, Eye, Trash2, User, Heart, TreesIcon as Lungs } from "lucide-react"

const userPredictionHistory = [
  {
    id: "PRED001",
    patientName: "John Doe",
    type: "Heart Disease",
    riskLevel: "High",
    probability: 0.87,
    date: "2024-12-15T10:30:00Z",
    symptoms: ["Chest Pain", "Shortness of Breath", "High BP"],
    recommendations: ["Immediate cardiology consultation", "ECG monitoring", "Lifestyle changes"],
  },
  {
    id: "PRED002",
    patientName: "Sarah Johnson",
    type: "Pneumonia",
    riskLevel: "Medium",
    probability: 0.64,
    date: "2024-12-14T16:45:00Z",
    symptoms: ["Cough", "Fever", "Fatigue"],
    recommendations: ["Chest X-ray", "Blood tests", "Monitor symptoms"],
  },
  {
    id: "PRED003",
    patientName: "Michael Chen",
    type: "Heart Disease",
    riskLevel: "Low",
    probability: 0.23,
    date: "2024-12-13T09:15:00Z",
    symptoms: ["Mild chest discomfort"],
    recommendations: ["Regular check-ups", "Exercise routine", "Diet monitoring"],
  },
]

const generatedPDFs = [
  {
    id: "PDF001",
    title: "Heart Disease Risk Assessment - John Doe",
    description: "Comprehensive analysis with 87% risk probability",
    type: "Patient Report",
    patientId: "PRED001",
    createdAt: "2024-12-15T11:00:00Z",
    size: "2.4 MB",
    status: "completed",
  },
  {
    id: "PDF002",
    title: "Monthly Analytics Summary - December 2024",
    description: "Platform performance and prediction trends",
    type: "Analytics Report",
    createdAt: "2024-12-15T09:15:00Z",
    size: "3.8 MB",
    status: "completed",
  },
]

export default function PDFGenerationPage() {
  const [selectedPrediction, setSelectedPrediction] = useState("")
  const [reportType, setReportType] = useState("")
  const [includeCharts, setIncludeCharts] = useState(true)
  const [includeRecommendations, setIncludeRecommendations] = useState(true)
  const [includeHistory, setIncludeHistory] = useState(false)
  const [customNotes, setCustomNotes] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)

  const selectedPredictionData = userPredictionHistory.find((p) => p.id === selectedPrediction)

  const handleGeneratePDF = async () => {
    if (!selectedPredictionData) {
      alert("Please select a patient prediction.")
      return
    }

    if (!reportType) {
      alert("Please select a report type.")
      return
    }

    setIsGenerating(true)

    try {
      const response = await fetch("/api/generate-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prediction_id: selectedPredictionData.id,
          report_type: "patient",
          include_charts: includeCharts,
          include_recommendations: includeRecommendations,
          include_history: includeHistory,
          custom_notes: customNotes,
          patient_data: {
            id: selectedPredictionData.id,
            patientName: selectedPredictionData.patientName,
            type: selectedPredictionData.type,
            riskLevel: selectedPredictionData.riskLevel,
            probability: selectedPredictionData.probability,
            date: selectedPredictionData.date,
            symptoms: selectedPredictionData.symptoms,
            recommendations: selectedPredictionData.recommendations,
          },
        }),
      })

      if (!response.ok) {
        const txt = await response.text()
        console.error("PDF generate error:", response.status, txt)
        alert("Failed to generate PDF. Check console for details.")
        return
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${selectedPredictionData.patientName}_${selectedPredictionData.type}_Report.pdf`
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
    } catch (error) {
      console.error("PDF generation failed:", error)
      alert("Something went wrong while generating the PDF.")
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="flex flex-col">
      <DashboardHeader
        title="Personalized PDF Generation"
        description="Generate detailed medical reports based on patient prediction history"
      />

      <main className="flex-1 p-4 lg:p-6 space-y-6">
        {/* Stats row */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium font-sans">Patient Reports</CardTitle>
              <User className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-sans">89</div>
              <p className="text-xs text-muted-foreground font-serif">+12 this week</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-red-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium font-sans">Heart Disease PDFs</CardTitle>
              <Heart className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-sans">54</div>
              <p className="text-xs text-muted-foreground font-serif">High priority cases</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium font-sans">Pneumonia PDFs</CardTitle>
              <Lungs className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-sans">35</div>
              <p className="text-xs text-muted-foreground font-serif">Respiratory analysis</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium font-sans">Downloads</CardTitle>
              <Download className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-sans">1,247</div>
              <p className="text-xs text-muted-foreground font-serif">+23% increase</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="generate" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="generate">Generate Report</TabsTrigger>
            <TabsTrigger value="history">Prediction History</TabsTrigger>
            <TabsTrigger value="reports">Generated Reports</TabsTrigger>
          </TabsList>

          {/* GENERATE TAB */}
          <TabsContent value="generate" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="font-sans">Generate Patient-Specific PDF Report</CardTitle>
                <CardDescription className="font-serif">
                  Create detailed medical reports based on prediction history
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label className="font-serif">Select Patient Prediction</Label>
                    <Select value={selectedPrediction} onValueChange={setSelectedPrediction}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a patient prediction" />
                      </SelectTrigger>
                      <SelectContent>
                        {userPredictionHistory.map((prediction) => (
                          <SelectItem key={prediction.id} value={prediction.id}>
                            {prediction.patientName} - {prediction.type} ({prediction.riskLevel} Risk)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="font-serif">Report Type</Label>
                    <Select value={reportType} onValueChange={setReportType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select report type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="detailed">Detailed Clinical Report</SelectItem>
                        <SelectItem value="summary">Executive Summary</SelectItem>
                        <SelectItem value="follow-up">Follow-up Report</SelectItem>
                        <SelectItem value="referral">Referral Letter</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {selectedPredictionData && (
                  <Card className="bg-muted/50">
                    <CardHeader>
                      <CardTitle className="text-lg font-sans">Patient Preview</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <Label className="font-serif">Patient Name</Label>
                          <p className="font-sans font-medium">{selectedPredictionData.patientName}</p>
                        </div>
                        <div>
                          <Label className="font-serif">Condition</Label>
                          <p className="font-sans font-medium">{selectedPredictionData.type}</p>
                        </div>
                        <div>
                          <Label className="font-serif">Risk Level</Label>
                          <Badge
                            variant={
                              selectedPredictionData.riskLevel === "High"
                                ? "destructive"
                                : selectedPredictionData.riskLevel === "Medium"
                                ? "default"
                                : "secondary"
                            }
                          >
                            {selectedPredictionData.riskLevel} Risk
                          </Badge>
                        </div>
                        <div>
                          <Label className="font-serif">Probability</Label>
                          <p className="font-sans font-medium">
                            {(selectedPredictionData.probability * 100).toFixed(1)}%
                          </p>
                        </div>
                      </div>
                      <div>
                        <Label className="font-serif">Symptoms</Label>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {selectedPredictionData.symptoms.map((symptom, index) => (
                            <Badge key={index} variant="outline">
                              {symptom}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                <div className="space-y-4">
                  <Label className="font-serif">Report Options</Label>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="charts"
                        checked={includeCharts}
                        onCheckedChange={(checked) => setIncludeCharts(checked === true)}
                      />
                      <Label htmlFor="charts" className="font-serif">
                        Include Charts and Visualizations
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="recommendations"
                        checked={includeRecommendations}
                        onCheckedChange={(checked) => setIncludeRecommendations(checked === true)}
                      />
                      <Label htmlFor="recommendations" className="font-serif">
                        Include Clinical Recommendations
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="history"
                        checked={includeHistory}
                        onCheckedChange={(checked) => setIncludeHistory(checked === true)}
                      />
                      <Label htmlFor="history" className="font-serif">
                        Include Patient History
                      </Label>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes" className="font-serif">
                    Additional Clinical Notes
                  </Label>
                  <Textarea
                    id="notes"
                    placeholder="Add any additional observations or notes for this patient..."
                    value={customNotes}
                    onChange={(e) => setCustomNotes(e.target.value)}
                    rows={4}
                  />
                </div>

                <Button
                  onClick={handleGeneratePDF}
                  disabled={!selectedPrediction || !reportType || isGenerating}
                  className="w-full"
                >
                  {isGenerating ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                      Generating Patient Report...
                    </>
                  ) : (
                    <>
                      <FileDown className="h-4 w-4 mr-2" />
                      Generate Patient PDF Report
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* HISTORY TAB */}
          <TabsContent value="history" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="font-sans">Patient Prediction History</CardTitle>
                <CardDescription className="font-serif">
                  Recent predictions available for PDF generation
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {userPredictionHistory.map((prediction) => (
                    <Card
                      key={prediction.id}
                      className="border-l-4"
                      style={{
                        borderLeftColor:
                          prediction.riskLevel === "High"
                            ? "#ef4444"
                            : prediction.riskLevel === "Medium"
                            ? "#f59e0b"
                            : "#10b981",
                      }}
                    >
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <h3 className="font-medium font-sans">{prediction.patientName}</h3>
                              <Badge
                                variant={
                                  prediction.riskLevel === "High"
                                    ? "destructive"
                                    : prediction.riskLevel === "Medium"
                                    ? "default"
                                    : "secondary"
                                }
                              >
                                {prediction.riskLevel} Risk
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground font-serif">
                              {prediction.type} - {(prediction.probability * 100).toFixed(1)}% probability
                            </p>
                            <div className="flex flex-wrap gap-1">
                              {prediction.symptoms.map((symptom, index) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {symptom}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedPrediction(prediction.id)}
                            >
                              Generate PDF
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* REPORTS TAB */}
          <TabsContent value="reports" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="font-sans">Generated PDF Reports</CardTitle>
                <CardDescription className="font-serif">
                  View and manage generated patient reports
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {generatedPDFs.map((pdf) => (
                    <div
                      key={pdf.id}
                      className="flex items-center justify-between p-4 border border-border rounded-lg"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/20">
                          <FileText className="h-5 w-5 text-red-600 dark:text-red-400" />
                        </div>
                        <div>
                          <h3 className="font-medium font-sans">{pdf.title}</h3>
                          <p className="text-sm text-muted-foreground font-serif">{pdf.description}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge variant="outline">{pdf.type}</Badge>
                            <span className="text-xs text-muted-foreground font-serif">{pdf.size}</span>
                            <span className="text-xs text-muted-foreground font-serif">
                              {new Date(pdf.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="default">Completed</Badge>
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Download className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
