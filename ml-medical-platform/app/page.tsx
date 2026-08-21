import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Heart, TreesIcon as Lungs, Activity, Shield, Users, BarChart3 } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-foreground font-sans">MedML Platform</h1>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="outline">Sign In</Button>
            </Link>
            <Link href="/signup">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <h2 className="text-5xl font-bold text-foreground mb-6 font-sans">
            Advanced Medical AI for Better Healthcare
          </h2>
          <p className="text-xl text-muted-foreground mb-8 font-serif leading-relaxed">
            Leverage cutting-edge machine learning models to predict heart disease and pneumonia with unprecedented
            accuracy. Empower healthcare professionals with data-driven insights.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link href="/signup">
              <Button size="lg" className="px-8">
                Start Predicting
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="outline" size="lg" className="px-8 bg-transparent">
                View Demo
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="container mx-auto max-w-6xl">
          <h3 className="text-3xl font-bold text-center mb-12 font-sans">Powerful Medical AI Features</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card>
              <CardHeader>
                <Heart className="h-12 w-12 text-primary mb-4" />
                <CardTitle className="font-sans">Heart Disease Prediction</CardTitle>
                <CardDescription className="font-serif">
                  Advanced ML models analyze patient data to predict cardiovascular risks with high accuracy.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Lungs className="h-12 w-12 text-primary mb-4" />
                <CardTitle className="font-sans">Pneumonia Detection</CardTitle>
                <CardDescription className="font-serif">
                  Sophisticated algorithms identify pneumonia patterns from patient symptoms and medical history.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <BarChart3 className="h-12 w-12 text-primary mb-4" />
                <CardTitle className="font-sans">Data Visualization</CardTitle>
                <CardDescription className="font-serif">
                  Interactive charts and graphs provide clear insights into patient data and prediction results.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Shield className="h-12 w-12 text-primary mb-4" />
                <CardTitle className="font-sans">Secure & Compliant</CardTitle>
                <CardDescription className="font-serif">
                  HIPAA-compliant platform ensures patient data privacy and security at all times.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Users className="h-12 w-12 text-primary mb-4" />
                <CardTitle className="font-sans">Multi-User Support</CardTitle>
                <CardDescription className="font-serif">
                  Collaborative platform for healthcare teams with role-based access controls.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Activity className="h-12 w-12 text-primary mb-4" />
                <CardTitle className="font-sans">Real-time Analysis</CardTitle>
                <CardDescription className="font-serif">
                  Instant predictions and analysis results to support quick medical decision-making.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center max-w-3xl">
          <h3 className="text-4xl font-bold text-foreground mb-6 font-sans">Ready to Transform Healthcare?</h3>
          <p className="text-lg text-muted-foreground mb-8 font-serif">
            Join thousands of healthcare professionals using our AI platform to improve patient outcomes.
          </p>
          <Link href="/signup">
            <Button size="lg" className="px-12">
              Get Started Today
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-8 px-4">
        <div className="container mx-auto text-center">
          <p className="text-muted-foreground font-serif">
            © 2024 MedML Platform. Advanced medical AI for better healthcare outcomes.
          </p>
        </div>
      </footer>
    </div>
  )
}
