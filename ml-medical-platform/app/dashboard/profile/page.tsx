"use client"

import { useEffect, useState } from "react"
import { DashboardHeader } from "@/components/dashboard-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { User, Calendar, Shield, Activity, Save, Camera } from "lucide-react"

interface UserProfile {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  role: string
  organization: string
  department: string
  bio: string
  location: string
  joinDate: string
  lastActive: string
  avatar: string
}

interface StoredUserProfile {
  firstName?: string
  lastName?: string
  email?: string
  role?: string
  organization?: string
}

const formatRoleFromStored = (role: string | undefined): string | undefined => {
  if (!role) return undefined
  // Simple formatter: capitalize each word (e.g. "doctor" → "Doctor", "data analyst" → "Data Analyst")
  return role
    .split(" ")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ")
}

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false)
  const [profile, setProfile] = useState<UserProfile>({
    id: "USR001",
    firstName: "Dr. Sarah",
    lastName: "Johnson",
    email: "sarah.johnson@hospital.com",
    phone: "+1 (555) 123-4567",
    role: "Doctor",
    organization: "General Hospital",
    department: "Cardiology",
    bio: "Experienced cardiologist specializing in preventive care and AI-assisted diagnostics. Passionate about leveraging technology to improve patient outcomes.",
    location: "New York, NY",
    joinDate: "2023-06-15",
    lastActive: "2024-12-15T10:30:00Z",
    avatar: "/placeholder.svg?height=100&width=100",
  })

  // When a user signs up or logs in, we persist basic info in localStorage as "medml_user".
  // Sync that into the profile view on mount so the UI reflects the current account.
  useEffect(() => {
    if (typeof window === "undefined") return

    try {
      const raw = localStorage.getItem("medml_user")
      if (!raw) return

      const stored: StoredUserProfile = JSON.parse(raw)

      setProfile((prev) => ({
        ...prev,
        firstName: stored.firstName || prev.firstName,
        lastName: stored.lastName || prev.lastName,
        email: stored.email || prev.email,
        role: formatRoleFromStored(stored.role) || prev.role,
        organization: stored.organization || prev.organization,
      }))
    } catch (err) {
      console.error("Failed to load stored user profile from localStorage", err)
    }
  }, [])

  const handleInputChange = (field: keyof UserProfile, value: string) => {
    setProfile((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = () => {
    // TODO: Implement save functionality
    console.log("Saving profile:", profile)
    setIsEditing(false)
  }

  const formatDate = (dateString: string) => {
    // Use a consistent date format to avoid hydration mismatches
    return new Date(dateString).toISOString().split('T')[0]
  }

  const formatLastActive = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))

    if (diffInHours < 1) return "Active now"
    if (diffInHours < 24) return `${diffInHours} hours ago`
    return `${Math.floor(diffInHours / 24)} days ago`
  }

  return (
    <div className="flex flex-col">
      <DashboardHeader title="User Profile" description="Manage your account information and preferences" />

      <main className="flex-1 p-4 lg:p-6 space-y-6">
        {/* Profile Header */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-6">
              <div className="relative">
                <Avatar className="h-24 w-24">
                  <AvatarImage
                    src={profile.avatar || "/placeholder.svg"}
                    alt={`${profile.firstName} ${profile.lastName}`}
                  />
                  <AvatarFallback className="text-lg">
                    {profile.firstName.charAt(0)}
                    {profile.lastName.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <Button
                  size="sm"
                  variant="outline"
                  className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full p-0 bg-background"
                >
                  <Camera className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex-1">
                <h2 className="text-2xl font-bold font-sans">
                  {profile.firstName} {profile.lastName}
                </h2>
                <p className="text-muted-foreground font-serif">{profile.email}</p>
                <div className="flex items-center gap-4 mt-2">
                  <Badge variant="secondary">{profile.role}</Badge>
                  <Badge variant="outline">{profile.organization}</Badge>
                </div>
              </div>

              <div className="text-right">
                <Button onClick={() => (isEditing ? handleSave() : setIsEditing(true))} className="mb-2">
                  {isEditing ? (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Save Changes
                    </>
                  ) : (
                    "Edit Profile"
                  )}
                </Button>
                {isEditing && (
                  <Button variant="outline" onClick={() => setIsEditing(false)} className="ml-2 bg-transparent">
                    Cancel
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Profile Details */}
        <Tabs defaultValue="personal" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="personal">Personal Information</TabsTrigger>
            <TabsTrigger value="professional">Professional Details</TabsTrigger>
            <TabsTrigger value="activity">Activity & Stats</TabsTrigger>
          </TabsList>

          <TabsContent value="personal" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="font-sans">Personal Information</CardTitle>
                <CardDescription className="font-serif">Your basic personal details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="firstName" className="font-serif">
                      First Name
                    </Label>
                    <Input
                      id="firstName"
                      value={profile.firstName}
                      onChange={(e) => handleInputChange("firstName", e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName" className="font-serif">
                      Last Name
                    </Label>
                    <Input
                      id="lastName"
                      value={profile.lastName}
                      onChange={(e) => handleInputChange("lastName", e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email" className="font-serif">
                      Email Address
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={profile.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="font-serif">
                      Phone Number
                    </Label>
                    <Input
                      id="phone"
                      value={profile.phone}
                      onChange={(e) => handleInputChange("phone", e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="location" className="font-serif">
                      Location
                    </Label>
                    <Input
                      id="location"
                      value={profile.location}
                      onChange={(e) => handleInputChange("location", e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="bio" className="font-serif">
                      Bio
                    </Label>
                    <Textarea
                      id="bio"
                      value={profile.bio}
                      onChange={(e) => handleInputChange("bio", e.target.value)}
                      disabled={!isEditing}
                      rows={3}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="professional" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="font-sans">Professional Details</CardTitle>
                <CardDescription className="font-serif">Your work and organizational information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="role" className="font-serif">
                      Role
                    </Label>
                    <Select
                      value={profile.role}
                      onValueChange={(value) => handleInputChange("role", value)}
                      disabled={!isEditing}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Doctor">Doctor</SelectItem>
                        <SelectItem value="Nurse">Nurse</SelectItem>
                        <SelectItem value="Researcher">Researcher</SelectItem>
                        <SelectItem value="Administrator">Administrator</SelectItem>
                        <SelectItem value="Data Analyst">Data Analyst</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="department" className="font-serif">
                      Department
                    </Label>
                    <Input
                      id="department"
                      value={profile.department}
                      onChange={(e) => handleInputChange("department", e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="organization" className="font-serif">
                      Organization
                    </Label>
                    <Input
                      id="organization"
                      value={profile.organization}
                      onChange={(e) => handleInputChange("organization", e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2 pt-4">
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium font-sans">Member Since</p>
                      <p className="text-sm text-muted-foreground font-serif">{formatDate(profile.joinDate)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Activity className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium font-sans">Last Active</p>
                      <p className="text-sm text-muted-foreground font-serif">{formatLastActive(profile.lastActive)}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="activity" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium font-sans">Predictions Made</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-sans">247</div>
                  <p className="text-xs text-muted-foreground font-serif">+12 this week</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium font-sans">Reports Generated</CardTitle>
                  <Shield className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-sans">18</div>
                  <p className="text-xs text-muted-foreground font-serif">+3 this month</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium font-sans">Accuracy Rate</CardTitle>
                  <User className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-sans">94.2%</div>
                  <p className="text-xs text-muted-foreground font-serif">Above average</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium font-sans">Login Streak</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-sans">15</div>
                  <p className="text-xs text-muted-foreground font-serif">days</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="font-sans">Recent Activity</CardTitle>
                <CardDescription className="font-serif">Your latest actions on the platform</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { action: "Heart disease prediction completed", time: "2 hours ago", type: "prediction" },
                    { action: "Monthly report generated", time: "1 day ago", type: "report" },
                    { action: "Profile updated", time: "3 days ago", type: "profile" },
                    { action: "Pneumonia analysis performed", time: "5 days ago", type: "prediction" },
                  ].map((activity, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 border border-border rounded-lg">
                      <div className="w-2 h-2 bg-primary rounded-full"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium font-sans">{activity.action}</p>
                        <p className="text-xs text-muted-foreground font-serif">{activity.time}</p>
                      </div>
                      <Badge variant="outline">{activity.type}</Badge>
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
