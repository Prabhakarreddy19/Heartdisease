"use client"

import type React from "react"

import { useState } from "react"
import { DashboardHeader } from "@/components/dashboard-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { TreesIcon as Lungs, AlertTriangle, CheckCircle, Loader2, FileDown } from "lucide-react"

interface PneumoniaFormData {
  age: string
  cough: string
  fever: string
  shortnessOfBreath: string
  fatigue: string
  chestPain: string
  underlyingHealthConditions: string
}

interface PredictionResult {
  risk: "Low" | "Medium" | "High"
  probability: number
  confidence: number
  recommendations: string[]
}

export default function PneumoniaPage() {
  const [formData, setFormData] = useState<PneumoniaFormData>({
    age: "",
    cough: "",
    fever: "",
    shortnessOfBreath: "",
    fatigue: "",
    chestPain: "",
    underlyingHealthConditions: "",
  })

  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<PredictionResult | null>(null)
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false)

  const handleInputChange = (field: keyof PneumoniaFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await fetch("/api/predict/pneumonia", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          age: Number.parseInt(formData.age),
          cough: formData.cough,
          fever: formData.fever,
          shortnessOfBreath: formData.shortnessOfBreath,
          fatigue: formData.fatigue,
          chestPain: formData.chestPain,
          underlyingHealthConditions: formData.underlyingHealthConditions,
        }),
      })

      if (!response.ok) {
        throw new Error("Prediction failed")
      }

      const data = await response.json()

      setResult({
        risk: data.risk,
        probability: data.probability,
        confidence: data.confidence,
        recommendations: data.recommendations,
      })
    } catch (error) {
      console.error("Prediction error:", error)
      // Show error message to user
    } finally {
      setIsLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      age: "",
      cough: "",
      fever: "",
      shortnessOfBreath: "",
      fatigue: "",
      chestPain: "",
      underlyingHealthConditions: "",
    })
    setResult(null)
  }

  const generatePDFReport = async () => {
    if (!result) return

    setIsGeneratingPDF(true)
    try {
      const reportData = {
        prediction_id: `PN_${Date.now()}`,
        report_type: "patient",
        include_charts: true,
        include_recommendations: true,
        include_history: false,
        custom_notes: `Pneumonia risk assessment completed on ${new Date().toLocaleDateString()}. Patient data: Age ${formData.age}, Symptoms present: ${[formData.cough, formData.fever, formData.shortnessOfBreath, formData.fatigue, formData.chestPain].filter(s => s === "Yes").length} out of 5.`,
        patient_data: {
          id: `PN_${Date.now()}`,
          patientName: "Pneumonia Patient",
          type: "Pneumonia",
          riskLevel: result.risk,
          probability: result.probability / 100,
          date: new Date().toISOString(),
          symptoms: [
            formData.cough === "Yes" ? "Cough" : "",
            formData.fever === "Yes" ? "Fever" : "",
            formData.shortnessOfBreath === "Yes" ? "Shortness of Breath" : "",
            formData.fatigue === "Yes" ? "Fatigue" : "",
            formData.chestPain === "Yes" ? "Chest Pain" : "",
            formData.underlyingHealthConditions !== "None" ? `Underlying condition: ${formData.underlyingHealthConditions}` : ""
          ].filter(Boolean),
          recommendations: result.recommendations
        }
      }

      const response = await fetch("/api/generate-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reportData),
      })

      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `Pneumonia_Report_${new Date().toISOString().split('T')[0]}.pdf`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      } else {
        console.error("PDF generation failed")
      }
    } catch (error) {
      console.error("Error generating PDF:", error)
    } finally {
      setIsGeneratingPDF(false)
    }
  }

  return (
    <div className="flex flex-col">
      <DashboardHeader
        title="Pneumonia Prediction"
        description="AI-powered respiratory infection risk assessment using symptom analysis"
      />

      <main className="flex-1 p-4 lg:p-6">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Prediction Form */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-sans">
                <Lungs className="h-5 w-5 text-blue-500" />
                Patient Symptoms
              </CardTitle>
              <CardDescription className="font-serif">
                Enter patient symptoms and medical history for pneumonia risk assessment
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="age" className="font-serif">
                      Age (years)
                    </Label>
                    <Input
                      id="age"
                      type="number"
                      placeholder="45"
                      value={formData.age}
                      onChange={(e) => handleInputChange("age", e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="cough" className="font-serif">
                      Cough
                    </Label>
                    <Select onValueChange={(value) => handleInputChange("cough", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select option" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Yes">Yes</SelectItem>
                        <SelectItem value="No">No</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="fever" className="font-serif">
                      Fever
                    </Label>
                    <Select onValueChange={(value) => handleInputChange("fever", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select option" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Yes">Yes</SelectItem>
                        <SelectItem value="No">No</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="shortnessOfBreath" className="font-serif">
                      Shortness of Breath
                    </Label>
                    <Select onValueChange={(value) => handleInputChange("shortnessOfBreath", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select option" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Yes">Yes</SelectItem>
                        <SelectItem value="No">No</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="fatigue" className="font-serif">
                      Fatigue
                    </Label>
                    <Select onValueChange={(value) => handleInputChange("fatigue", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select option" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Yes">Yes</SelectItem>
                        <SelectItem value="No">No</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="chestPain" className="font-serif">
                      Chest Pain
                    </Label>
                    <Select onValueChange={(value) => handleInputChange("chestPain", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select option" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Yes">Yes</SelectItem>
                        <SelectItem value="No">No</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="underlyingHealthConditions" className="font-serif">
                      Underlying Health Conditions
                    </Label>
                    <Select onValueChange={(value) => handleInputChange("underlyingHealthConditions", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select condition" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="None">None</SelectItem>
                        <SelectItem value="Heart Disease">Heart Disease</SelectItem>
                        <SelectItem value="COPD">COPD</SelectItem>
                        <SelectItem value="Diabetes">Diabetes</SelectItem>
                        <SelectItem value="Asthma">Asthma</SelectItem>
                        <SelectItem value="Hypertension">Hypertension</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button type="submit" disabled={isLoading} className="flex-1">
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      "Predict Pneumonia Risk"
                    )}
                  </Button>
                  <Button type="button" variant="outline" onClick={resetForm} className="bg-transparent">
                    Reset Form
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Results Panel */}
          <div className="space-y-6">
            {result ? (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 font-sans">
                    {result.risk === "High" ? (
                      <AlertTriangle className="h-5 w-5 text-red-500" />
                    ) : (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    )}
                    Prediction Result
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <Badge
                      variant={
                        result.risk === "High" ? "destructive" : result.risk === "Medium" ? "secondary" : "default"
                      }
                      className="text-lg px-4 py-2"
                    >
                      {result.risk} Risk
                    </Badge>
                    <p className="text-2xl font-bold mt-2 font-sans">{result.probability}%</p>
                    <p className="text-sm text-muted-foreground font-serif">Probability of pneumonia</p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-serif">Model Confidence</span>
                      <span className="font-sans">{result.confidence}%</span>
                    </div>
                    <Progress value={result.confidence} className="h-2" />
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-semibold font-sans">Recommendations</h4>
                    <ul className="space-y-1">
                      {result.recommendations.map((rec, index) => (
                        <li key={index} className="text-sm text-muted-foreground font-serif flex items-start gap-2">
                          <span className="text-primary">•</span>
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* PDF Generation Button */}
                  <div className="pt-4 border-t">
                    <Button
                      onClick={generatePDFReport}
                      disabled={isGeneratingPDF}
                      className="w-full"
                      variant="outline"
                    >
                      {isGeneratingPDF ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Generating PDF...
                        </>
                      ) : (
                        <>
                          <FileDown className="mr-2 h-4 w-4" />
                          Download PDF Report
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="font-sans">Prediction Result</CardTitle>
                  <CardDescription className="font-serif">Results will appear here after analysis</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-muted-foreground">
                    <Lungs className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p className="font-serif">Complete the form to get AI-powered pneumonia risk assessment</p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Model Information */}
            <Card>
              <CardHeader>
                <CardTitle className="font-sans">Model Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm font-serif">Algorithm</span>
                  <span className="text-sm font-sans">Gradient Boosting</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-serif">Accuracy</span>
                  <span className="text-sm font-sans">91.8%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-serif">Training Data</span>
                  <span className="text-sm font-sans">8,500+ cases</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-serif">Last Updated</span>
                  <span className="text-sm font-sans">Dec 2024</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
