"use client"

import { useState, useEffect } from "react"
import { DashboardHeader } from "@/components/dashboard-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Area,
  AreaChart,
  ScatterChart,
  Scatter,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from "recharts"
import { TrendingUp, TrendingDown, Activity, AlertTriangle, CheckCircle, Clock, FileDown } from "lucide-react"

const realWorldPredictionTrends = [
  { month: "Jan", heartDisease: 142, pneumonia: 98, accuracy: 94.2, falsePositives: 8, falseNegatives: 5 },
  { month: "Feb", heartDisease: 156, pneumonia: 87, accuracy: 93.8, falsePositives: 12, falseNegatives: 7 },
  { month: "Mar", heartDisease: 189, pneumonia: 134, accuracy: 95.1, falsePositives: 6, falseNegatives: 4 },
  { month: "Apr", heartDisease: 203, pneumonia: 156, accuracy: 94.7, falsePositives: 9, falseNegatives: 8 },
  { month: "May", heartDisease: 234, pneumonia: 178, accuracy: 96.2, falsePositives: 5, falseNegatives: 3 },
  { month: "Jun", heartDisease: 267, pneumonia: 145, accuracy: 95.8, falsePositives: 7, falseNegatives: 6 },
  { month: "Jul", heartDisease: 289, pneumonia: 167, accuracy: 96.5, falsePositives: 4, falseNegatives: 2 },
  { month: "Aug", heartDisease: 312, pneumonia: 189, accuracy: 97.1, falsePositives: 3, falseNegatives: 1 },
]

const riskFactorAnalysis = [
  { factor: "Age > 65", heartDisease: 78, pneumonia: 65, combined: 82 },
  { factor: "Smoking", heartDisease: 89, pneumonia: 45, combined: 67 },
  { factor: "Diabetes", heartDisease: 67, pneumonia: 34, combined: 51 },
  { factor: "Hypertension", heartDisease: 85, pneumonia: 28, combined: 57 },
  { factor: "Obesity", heartDisease: 72, pneumonia: 41, combined: 57 },
  { factor: "Family History", heartDisease: 56, pneumonia: 12, combined: 34 },
]

const modelPerformanceMetrics = [
  { model: "Heart Disease RF", accuracy: 96.8, precision: 94.2, recall: 97.1, f1Score: 95.6, auc: 0.982 },
  { model: "Pneumonia XGB", accuracy: 94.3, precision: 91.7, recall: 95.8, f1Score: 93.7, auc: 0.967 },
  { model: "Combined Ensemble", accuracy: 97.2, precision: 95.1, recall: 98.3, f1Score: 96.7, auc: 0.989 },
]

const patientDemographics = [
  { ageGroup: "18-30", total: 234, heartDisease: 12, pneumonia: 45, riskLevel: "Low" },
  { ageGroup: "31-45", total: 456, heartDisease: 67, pneumonia: 89, riskLevel: "Low-Medium" },
  { ageGroup: "46-60", total: 678, heartDisease: 156, pneumonia: 134, riskLevel: "Medium" },
  { ageGroup: "61-75", total: 543, heartDisease: 234, pneumonia: 167, riskLevel: "High" },
  { ageGroup: "75+", total: 321, heartDisease: 189, pneumonia: 123, riskLevel: "Very High" },
]

const geographicDistribution = [
  { region: "North America", cases: 1234, accuracy: 96.2, avgAge: 58 },
  { region: "Europe", cases: 987, accuracy: 95.8, avgAge: 62 },
  { region: "Asia", cases: 1567, accuracy: 94.9, avgAge: 54 },
  { region: "South America", cases: 456, accuracy: 93.7, avgAge: 51 },
  { region: "Africa", cases: 234, accuracy: 92.1, avgAge: 47 },
]

const riskDistribution = [
  { name: "Low Risk", value: 1456, color: "hsl(142, 76%, 36%)", percentage: 52.3 },
  { name: "Medium Risk", value: 876, color: "hsl(48, 96%, 53%)", percentage: 31.4 },
  { name: "High Risk", value: 345, color: "hsl(0, 84%, 60%)", percentage: 12.4 },
  { name: "Critical", value: 109, color: "hsl(0, 62%, 30%)", percentage: 3.9 },
]

const chartConfig = {
  heartDisease: { label: "Heart Disease", color: "hsl(0, 84%, 60%)" },
  pneumonia: { label: "Pneumonia", color: "hsl(221, 83%, 53%)" },
  accuracy: { label: "Accuracy", color: "hsl(142, 76%, 36%)" },
  total: { label: "Total", color: "hsl(262, 83%, 58%)" },
}

export default function AnalyticsPage() {
  const [selectedTimeRange, setSelectedTimeRange] = useState("6months")
  const [selectedMetric, setSelectedMetric] = useState("predictions")
  const [realTimeData, setRealTimeData] = useState({
    activePredictions: 23,
    queuedAnalysis: 7,
    systemLoad: 68,
    responseTime: 1.2,
  })

  useEffect(() => {
    const interval = setInterval(() => {
      setRealTimeData((prev) => ({
        activePredictions: Math.floor(Math.random() * 50) + 10,
        queuedAnalysis: Math.floor(Math.random() * 15),
        systemLoad: Math.floor(Math.random() * 30) + 50,
        responseTime: Math.random() * 2 + 0.5,
      }))
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex flex-col">
      <DashboardHeader
        title="Advanced Analytics Dashboard"
        description="Real-time insights into prediction patterns, model performance, and clinical outcomes"
      />

      <main className="flex-1 p-4 lg:p-6 space-y-6">
        {/* Real-time Metrics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium font-sans">Total Predictions</CardTitle>
              <Activity className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-sans">4,847</div>
              <p className="text-xs text-muted-foreground font-serif flex items-center">
                <TrendingUp className="h-3 w-3 mr-1 text-green-600" />
                +18.2% from last month
              </p>
              <div className="text-xs text-muted-foreground mt-1">Active: {realTimeData.activePredictions}</div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium font-sans">Model Accuracy</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-sans">97.1%</div>
              <p className="text-xs text-muted-foreground font-serif flex items-center">
                <TrendingUp className="h-3 w-3 mr-1 text-green-600" />
                +2.8% improvement
              </p>
              <div className="text-xs text-muted-foreground mt-1">
                Response: {realTimeData.responseTime.toFixed(1)}s
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-red-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium font-sans">High Risk Cases</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-sans">454</div>
              <p className="text-xs text-muted-foreground font-serif flex items-center">
                <TrendingDown className="h-3 w-3 mr-1 text-green-600" />
                -5.7% reduction
              </p>
              <div className="text-xs text-muted-foreground mt-1">Critical: 109 cases</div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium font-sans">System Load</CardTitle>
              <Clock className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-sans">{realTimeData.systemLoad}%</div>
              <p className="text-xs text-muted-foreground font-serif flex items-center">
                <Activity className="h-3 w-3 mr-1 text-blue-500" />
                Optimal performance
              </p>
              <div className="text-xs text-muted-foreground mt-1">Queue: {realTimeData.queuedAnalysis} pending</div>
            </CardContent>
          </Card>
        </div>

        {/* Control Panel */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex gap-2">
            <Select value={selectedTimeRange} onValueChange={setSelectedTimeRange}>
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1month">Last Month</SelectItem>
                <SelectItem value="3months">3 Months</SelectItem>
                <SelectItem value="6months">6 Months</SelectItem>
                <SelectItem value="1year">1 Year</SelectItem>
              </SelectContent>
            </Select>
            <Select value={selectedMetric} onValueChange={setSelectedMetric}>
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="predictions">Predictions</SelectItem>
                <SelectItem value="accuracy">Accuracy</SelectItem>
                <SelectItem value="risk">Risk Analysis</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button variant="outline" className="gap-2 bg-transparent">
            <FileDown className="h-4 w-4" />
            Export Analytics
          </Button>
        </div>

        {/* Advanced Charts */}
        <Tabs defaultValue="trends" className="space-y-4">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="trends">Prediction Trends</TabsTrigger>
            <TabsTrigger value="performance">Model Performance</TabsTrigger>
            <TabsTrigger value="demographics">Demographics</TabsTrigger>
            <TabsTrigger value="risk">Risk Analysis</TabsTrigger>
            <TabsTrigger value="geographic">Geographic</TabsTrigger>
          </TabsList>

          <TabsContent value="trends" className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="font-sans">Monthly Prediction Trends</CardTitle>
                  <CardDescription className="font-serif">
                    Prediction volume and accuracy trends over time
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={chartConfig} className="h-[350px]">
                    <LineChart data={realWorldPredictionTrends}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis yAxisId="left" />
                      <YAxis yAxisId="right" orientation="right" domain={[90, 100]} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <ChartLegend content={<ChartLegendContent payload={undefined} />} />
                      <Bar yAxisId="left" dataKey="heartDisease" fill="var(--color-heartDisease)" />
                      <Bar yAxisId="left" dataKey="pneumonia" fill="var(--color-pneumonia)" />
                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="accuracy"
                        stroke="var(--color-accuracy)"
                        strokeWidth={3}
                      />
                    </LineChart>
                  </ChartContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="font-sans">Error Analysis</CardTitle>
                  <CardDescription className="font-serif">False positives and negatives tracking</CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={chartConfig} className="h-[350px]">
                    <AreaChart data={realWorldPredictionTrends}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Area
                        type="monotone"
                        dataKey="falsePositives"
                        stackId="1"
                        stroke="hsl(0, 84%, 60%)"
                        fill="hsl(0, 84%, 60%)"
                        fillOpacity={0.6}
                      />
                      <Area
                        type="monotone"
                        dataKey="falseNegatives"
                        stackId="1"
                        stroke="hsl(48, 96%, 53%)"
                        fill="hsl(48, 96%, 53%)"
                        fillOpacity={0.6}
                      />
                    </AreaChart>
                  </ChartContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="performance" className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="font-sans">Model Performance Comparison</CardTitle>
                  <CardDescription className="font-serif">
                    Comprehensive performance metrics across all models
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={chartConfig} className="h-[350px]">
                    <RadarChart data={modelPerformanceMetrics}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="model" />
                      <PolarRadiusAxis domain={[85, 100]} />
                      <Radar
                        name="Accuracy"
                        dataKey="accuracy"
                        stroke="var(--color-heartDisease)"
                        fill="var(--color-heartDisease)"
                        fillOpacity={0.3}
                      />
                      <Radar
                        name="Precision"
                        dataKey="precision"
                        stroke="var(--color-pneumonia)"
                        fill="var(--color-pneumonia)"
                        fillOpacity={0.3}
                      />
                      <ChartTooltip content={<ChartTooltipContent />} />
                    </RadarChart>
                  </ChartContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="font-sans">Risk Factor Impact</CardTitle>
                  <CardDescription className="font-serif">
                    Correlation between risk factors and predictions
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={chartConfig} className="h-[350px]">
                    <BarChart data={riskFactorAnalysis} layout="horizontal">
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis dataKey="factor" type="category" width={100} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="heartDisease" fill="var(--color-heartDisease)" />
                      <Bar dataKey="pneumonia" fill="var(--color-pneumonia)" />
                    </BarChart>
                  </ChartContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="demographics" className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="font-sans">Age Group Analysis</CardTitle>
                  <CardDescription className="font-serif">Patient distribution and risk levels by age</CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={chartConfig} className="h-[350px]">
                    <BarChart data={patientDemographics}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="ageGroup" />
                      <YAxis />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="total" fill="hsl(262, 83%, 58%)" />
                      <Bar dataKey="heartDisease" fill="var(--color-heartDisease)" />
                      <Bar dataKey="pneumonia" fill="var(--color-pneumonia)" />
                    </BarChart>
                  </ChartContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="font-sans">Geographic Distribution</CardTitle>
                  <CardDescription className="font-serif">Cases and accuracy by region</CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={chartConfig} className="h-[350px]">
                    <ScatterChart data={geographicDistribution}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="cases" name="Cases" />
                      <YAxis dataKey="accuracy" name="Accuracy" domain={[90, 100]} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Scatter name="Regions" dataKey="avgAge" fill="var(--color-total)" />
                    </ScatterChart>
                  </ChartContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="risk" className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="font-sans">Risk Level Distribution</CardTitle>
                  <CardDescription className="font-serif">Current patient risk categorization</CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={chartConfig} className="h-[350px]">
                    <PieChart>
                      <Pie
                        data={riskDistribution}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={(entry: { name?: string; percentage?: number; value?: number }) => `${entry.name || ""}: ${entry.percentage ?? entry.value ?? 0}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {riskDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <ChartTooltip content={<ChartTooltipContent />} />
                    </PieChart>
                  </ChartContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="font-sans">Risk Trend Analysis</CardTitle>
                  <CardDescription className="font-serif">Monthly risk level changes</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {riskDistribution.map((risk, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-serif">{risk.name}</span>
                          <span className="text-sm font-sans font-bold">{risk.value} patients</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-700">
                          <div
                            className="h-2 rounded-full"
                            style={{
                              width: `${risk.percentage}%`,
                              backgroundColor: risk.color,
                            }}
                          ></div>
                        </div>
                        <div className="text-xs text-muted-foreground font-serif">
                          {risk.percentage}% of total cases
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="geographic" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="font-sans">Global Performance Metrics</CardTitle>
                <CardDescription className="font-serif">
                  Regional analysis of prediction accuracy and case volume
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {geographicDistribution.map((region, index) => (
                    <Card key={index} className="border-l-4" style={{ borderLeftColor: chartConfig.total.color }}>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-lg font-sans">{region.region}</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm font-serif">Total Cases:</span>
                          <span className="font-bold font-sans">{region.cases.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm font-serif">Accuracy:</span>
                          <span className="font-bold font-sans text-green-600">{region.accuracy}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm font-serif">Avg Age:</span>
                          <span className="font-bold font-sans">{region.avgAge} years</span>
                        </div>
                      </CardContent>
                    </Card>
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
