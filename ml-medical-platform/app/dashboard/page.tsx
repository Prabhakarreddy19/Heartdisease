import { DashboardHeader } from "@/components/dashboard-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Heart, TreesIcon as Lungs, Users, Activity, TrendingUp, AlertTriangle, CheckCircle, Clock } from "lucide-react"

export default function DashboardPage() {
  return (
    <div className="flex flex-col">
      <DashboardHeader title="Dashboard" description="Overview of your medical AI platform activity" />

      <main className="flex-1 p-4 lg:p-6 space-y-6">
        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium font-sans">Total Predictions</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-sans">2,847</div>
              <p className="text-xs text-muted-foreground font-serif">
                <span className="text-green-600">+12.5%</span> from last month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium font-sans">Heart Disease Cases</CardTitle>
              <Heart className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-sans">1,234</div>
              <p className="text-xs text-muted-foreground font-serif">
                <span className="text-red-600">+8.2%</span> from last month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium font-sans">Pneumonia Cases</CardTitle>
              <Lungs className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-sans">892</div>
              <p className="text-xs text-muted-foreground font-serif">
                <span className="text-blue-600">+15.3%</span> from last month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium font-sans">Active Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold font-sans">156</div>
              <p className="text-xs text-muted-foreground font-serif">
                <span className="text-green-600">+5.1%</span> from last month
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Recent Predictions */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="font-sans">Recent Predictions</CardTitle>
              <CardDescription className="font-serif">Latest AI model predictions and results</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  {
                    id: "P001",
                    type: "Heart Disease",
                    risk: "High",
                    confidence: 94,
                    status: "completed",
                    time: "2 minutes ago",
                  },
                  {
                    id: "P002",
                    type: "Pneumonia",
                    risk: "Low",
                    confidence: 87,
                    status: "completed",
                    time: "5 minutes ago",
                  },
                  {
                    id: "P003",
                    type: "Heart Disease",
                    risk: "Medium",
                    confidence: 76,
                    status: "processing",
                    time: "8 minutes ago",
                  },
                  {
                    id: "P004",
                    type: "Pneumonia",
                    risk: "High",
                    confidence: 91,
                    status: "completed",
                    time: "12 minutes ago",
                  },
                ].map((prediction) => (
                  <div
                    key={prediction.id}
                    className="flex items-center justify-between p-4 border border-border rounded-lg"
                  >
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
                          {prediction.type} - {prediction.id}
                        </p>
                        <p className="text-sm text-muted-foreground font-serif">{prediction.time}</p>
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
                          {prediction.confidence}% confidence
                        </p>
                      </div>
                      {prediction.status === "completed" ? (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      ) : (
                        <Clock className="h-5 w-5 text-yellow-500" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4">
                <Button variant="outline" className="w-full bg-transparent">
                  View All Predictions
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions & System Status */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="font-sans">Quick Actions</CardTitle>
                <CardDescription className="font-serif">Start new predictions and analysis</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start gap-2">
                  <Heart className="h-4 w-4" />
                  Heart Disease Prediction
                </Button>
                <Button variant="outline" className="w-full justify-start gap-2 bg-transparent">
                  <Lungs className="h-4 w-4" />
                  Pneumonia Analysis
                </Button>
                <Button variant="outline" className="w-full justify-start gap-2 bg-transparent">
                  <TrendingUp className="h-4 w-4" />
                  Generate Report
                </Button>
              </CardContent>
            </Card>

            {/* System Status */}
            <Card>
              <CardHeader>
                <CardTitle className="font-sans">System Status</CardTitle>
                <CardDescription className="font-serif">AI models and system health</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-serif">Heart Disease Model</span>
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  </div>
                  <Progress value={98} className="h-2" />
                  <p className="text-xs text-muted-foreground font-serif">98% accuracy</p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-serif">Pneumonia Model</span>
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  </div>
                  <Progress value={95} className="h-2" />
                  <p className="text-xs text-muted-foreground font-serif">95% accuracy</p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-serif">API Response Time</span>
                    <AlertTriangle className="h-4 w-4 text-yellow-500" />
                  </div>
                  <Progress value={78} className="h-2" />
                  <p className="text-xs text-muted-foreground font-serif">1.2s average</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
