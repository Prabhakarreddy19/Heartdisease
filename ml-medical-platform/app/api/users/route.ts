import { type NextRequest, NextResponse } from "next/server"

interface User {
  id: string
  name: string
  email: string
  role: string
  department: string
  status: "active" | "inactive" | "pending"
  lastActive: string
  joinDate: string
  avatar: string
}

// Mock user data
const mockUsers: User[] = [
  {
    id: "USR001",
    name: "Dr. Sarah Johnson",
    email: "sarah.johnson@hospital.com",
    role: "Doctor",
    department: "Cardiology",
    status: "active",
    lastActive: "2024-12-15T10:30:00Z",
    joinDate: "2023-06-15",
    avatar: "/placeholder.svg?height=40&width=40",
  },
  {
    id: "USR002",
    name: "Nurse Emily Davis",
    email: "emily.davis@hospital.com",
    role: "Nurse",
    department: "Emergency",
    status: "active",
    lastActive: "2024-12-15T09:15:00Z",
    joinDate: "2023-08-22",
    avatar: "/placeholder.svg?height=40&width=40",
  },
]

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("id")
    const role = searchParams.get("role")
    const status = searchParams.get("status")

    let filteredUsers = mockUsers

    if (userId) {
      const user = mockUsers.find((u) => u.id === userId)
      if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 })
      }
      return NextResponse.json(user)
    }

    if (role && role !== "all") {
      filteredUsers = filteredUsers.filter((u) => u.role === role)
    }

    if (status && status !== "all") {
      filteredUsers = filteredUsers.filter((u) => u.status === status)
    }

    return NextResponse.json({
      users: filteredUsers,
      total: filteredUsers.length,
      stats: {
        total: mockUsers.length,
        active: mockUsers.filter((u) => u.status === "active").length,
        inactive: mockUsers.filter((u) => u.status === "inactive").length,
        pending: mockUsers.filter((u) => u.status === "pending").length,
      },
    })
  } catch (error) {
    console.error("Users fetch error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const userData = await request.json()

    // Validate required fields
    const requiredFields = ["firstName", "lastName", "email", "role", "department"]
    for (const field of requiredFields) {
      if (!userData[field]) {
        return NextResponse.json({ error: `Missing required field: ${field}` }, { status: 400 })
      }
    }

    // Create new user
    const newUser: User = {
      id: `USR${String(mockUsers.length + 1).padStart(3, "0")}`,
      name: `${userData.firstName} ${userData.lastName}`,
      email: userData.email,
      role: userData.role,
      department: userData.department,
      status: "pending",
      lastActive: new Date().toISOString(),
      joinDate: new Date().toISOString().split("T")[0],
      avatar: `/placeholder.svg?height=40&width=40&query=${userData.role.toLowerCase()}`,
    }

    // In a real implementation, this would save to database
    mockUsers.push(newUser)

    return NextResponse.json(newUser, { status: 201 })
  } catch (error) {
    console.error("User creation error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
