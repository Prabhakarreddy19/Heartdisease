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
import { Heart, AlertTriangle, CheckCircle, Loader2, FileDown } from "lucide-react"

interface HeartDiseaseFormData {
  age: string
  sex: string
  chestPainType: string
  restingBP: string
  restingECG: string
  maxHR: string
  exerciseAngina: string
  oldpeak: string
  stSlope: string
}

interface PredictionResult {
  risk: "Low" | "Medium" | "High"
  probability: number
  confidence: number
  recommendations: string[]
}

export default function HeartDiseasePage() {
  const [formData, setFormData] = useState<HeartDiseaseFormData>({
    age: "",
    sex: "",
    chestPainType: "",
    restingBP: "",
    restingECG: "",
    maxHR: "",
    exerciseAngina: "",
    oldpeak: "",
    stSlope: "",
  })

  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<PredictionResult | null>(null)
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false)

  const handleInputChange = (field: keyof HeartDiseaseFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await fetch("/api/predict/heart-disease", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          age: Number.parseInt(formData.age),
          sex: formData.sex,
          chestPainType: formData.chestPainType,
          restingBP: Number.parseInt(formData.restingBP),
          restingECG: formData.restingECG,
          maxHR: Number.parseInt(formData.maxHR),
          exerciseAngina: formData.exerciseAngina,
          oldpeak: Number.parseFloat(formData.oldpeak),
          stSlope: formData.stSlope,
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
      sex: "",
      chestPainType: "",
      restingBP: "",
      restingECG: "",
      maxHR: "",
      exerciseAngina: "",
      oldpeak: "",
      stSlope: "",
    })
    setResult(null)
  }

  const generatePDFReport = async () => {
    if (!result) return

    setIsGeneratingPDF(true)
    try {
      const reportData = {
        prediction_id: `HD_${Date.now()}`,
        report_type: "patient",
        include_charts: true,
        include_recommendations: true,
        include_history: false,
        custom_notes: `Heart disease risk assessment completed on ${new Date().toLocaleDateString()}. Patient data: Age ${formData.age}, Sex ${formData.sex}, Chest Pain Type ${formData.chestPainType}.`,
        patient_data: {
          id: `HD_${Date.now()}`,
          patientName: "Heart Disease Patient",
          type: "Heart Disease",
          riskLevel: result.risk,
          probability: result.probability / 100,
          date: new Date().toISOString(),
          symptoms: [
            formData.chestPainType !== "" ? `Chest Pain Type: ${formData.chestPainType}` : "",
            formData.exerciseAngina === "Y" ? "Exercise-induced angina" : "",
            `Resting BP: ${formData.restingBP} mmHg`,
            `Max Heart Rate: ${formData.maxHR} bpm`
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
        a.download = `Heart_Disease_Report_${new Date().toISOString().split('T')[0]}.pdf`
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
        title="Heart Disease Prediction"
        description="AI-powered cardiovascular risk assessment using patient data"
      />

      <main className="flex-1 p-4 lg:p-6">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Prediction Form */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-sans">
                <Heart className="h-5 w-5 text-red-500" />
                Patient Information
              </CardTitle>
              <CardDescription className="font-serif">
                Enter patient data for heart disease risk assessment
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
                      placeholder="65"
                      value={formData.age}
                      onChange={(e) => handleInputChange("age", e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="sex" className="font-serif">
                      Sex
                    </Label>
                    <Select onValueChange={(value) => handleInputChange("sex", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select sex" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="M">Male</SelectItem>
                        <SelectItem value="F">Female</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="chestPainType" className="font-serif">
                      Chest Pain Type
                    </Label>
                    <Select onValueChange={(value) => handleInputChange("chestPainType", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select chest pain type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ASY">Asymptomatic</SelectItem>
                        <SelectItem value="NAP">Non-Anginal Pain</SelectItem>
                        <SelectItem value="ATA">Atypical Angina</SelectItem>
                        <SelectItem value="TA">Typical Angina</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="restingBP" className="font-serif">
                      Resting Blood Pressure (mmHg)
                    </Label>
                    <Input
                      id="restingBP"
                      type="number"
                      placeholder="120"
                      value={formData.restingBP}
                      onChange={(e) => handleInputChange("restingBP", e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="restingECG" className="font-serif">
                      Resting ECG
                    </Label>
                    <Select onValueChange={(value) => handleInputChange("restingECG", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select ECG result" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Normal">Normal</SelectItem>
                        <SelectItem value="ST">ST-T Wave Abnormality</SelectItem>
                        <SelectItem value="LVH">Left Ventricular Hypertrophy</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="maxHR" className="font-serif">
                      Maximum Heart Rate
                    </Label>
                    <Input
                      id="maxHR"
                      type="number"
                      placeholder="150"
                      value={formData.maxHR}
                      onChange={(e) => handleInputChange("maxHR", e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="exerciseAngina" className="font-serif">
                      Exercise Induced Angina
                    </Label>
                    <Select onValueChange={(value) => handleInputChange("exerciseAngina", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select option" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Y">Yes</SelectItem>
                        <SelectItem value="N">No</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="oldpeak" className="font-serif">
                      ST Depression (Oldpeak)
                    </Label>
                    <Input
                      id="oldpeak"
                      type="number"
                      step="0.1"
                      placeholder="1.0"
                      value={formData.oldpeak}
                      onChange={(e) => handleInputChange("oldpeak", e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="stSlope" className="font-serif">
                      ST Slope
                    </Label>
                    <Select onValueChange={(value) => handleInputChange("stSlope", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select ST slope" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Up">Upsloping</SelectItem>
                        <SelectItem value="Flat">Flat</SelectItem>
                        <SelectItem value="Down">Downsloping</SelectItem>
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
                      "Predict Heart Disease Risk"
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
                    <p className="text-sm text-muted-foreground font-serif">Probability of heart disease</p>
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
                    <Heart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p className="font-serif">Complete the form to get AI-powered heart disease risk assessment</p>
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
                  <span className="text-sm font-sans">Random Forest</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-serif">Accuracy</span>
                  <span className="text-sm font-sans">94.2%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-serif">Training Data</span>
                  <span className="text-sm font-sans">10,000+ cases</span>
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
