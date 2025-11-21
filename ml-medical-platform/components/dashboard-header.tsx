"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

import {
  Bell,
  Search,
  User,
  AlertTriangle,
  Activity,
  FileText,
  CheckCircle2,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { SidebarTrigger } from "@/components/ui/sidebar"

interface DashboardHeaderProps {
  title: string
  description?: string
}

interface StoredUser {
  firstName?: string
  lastName?: string
  email?: string
  role?: string
  organization?: string
}


export function DashboardHeader({ title, description }: DashboardHeaderProps) {
  const router = useRouter()

  // Show user data / fallback
  const [user, setUser] = useState<{ name: string; email: string }>({
    name: "MedML User",
    email: "user@medml.com",
  })

  // 🔔 Notifications
  const notifications = [
    {
      id: 1,
      type: "alert",
      title: "3 new high-risk heart disease predictions",
      description: "Review patients P104, P105, P106 in the dashboard.",
      time: "5 min ago",
      icon: AlertTriangle,
    },
    {
      id: 2,
      type: "info",
      title: "New analytics report generated",
      description: "Monthly heart disease analytics summary is ready.",
      time: "20 min ago",
      icon: FileText,
    },
    {
      id: 3,
      type: "ok",
      title: "System status: healthy",
      description: "All ML services are running normally.",
      time: "1 hour ago",
      icon: Activity,
    },
  ]

  // Load user from localStorage
  useEffect(() => {
    if (typeof window === "undefined") return

    try {
      const raw = localStorage.getItem("medml_user")
      if (!raw) return

      const parsed: StoredUser = JSON.parse(raw)
      const fullName = `${parsed.firstName ?? ""} ${parsed.lastName ?? ""}`.trim()

      setUser({
        name: fullName || "MedML User",
        email: parsed.email || "user@medml.com",
      })
    } catch (err) {
      console.error("Failed to read user from localStorage", err)
    }
  }, [])

  // Sign out → clear user + redirect
  const handleSignOut = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("medml_user")
    }
    router.push("/login")
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center gap-4 px-4 lg:px-6">

        <SidebarTrigger />

        {/* TITLE */}
        <div className="flex-1">
          <h1 className="text-lg font-semibold text-foreground font-sans">{title}</h1>
          {description && (
            <p className="text-sm text-muted-foreground font-serif">{description}</p>
          )}
        </div>

        {/* RIGHT SIDE — DESKTOP */}
        <div className="hidden md:flex items-center gap-4">

          {/* 🔍 Search */}
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search patients, reports..."
              className="w-64 pl-8"
            />
          </div>

          {/* 🔔 Notifications */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-red-600 text-[10px] text-white flex items-center justify-center">
                    {notifications.length}
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent className="w-80" align="end">
              <DropdownMenuLabel className="flex items-center justify-between">
                <span>Notifications</span>
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <CheckCircle2 className="h-3 w-3" />
                  System monitored
                </span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />

              {/* Each Notification Item */}
              {notifications.map((n) => {
                const Icon = n.icon
                return (
                  <DropdownMenuItem key={n.id} className="flex items-start gap-3 py-3">
                    <div
                      className={`mt-0.5 flex h-7 w-7 items-center justify-center rounded-full ${
                        n.type === "alert"
                          ? "bg-red-500/10 text-red-500"
                          : n.type === "ok"
                          ? "bg-emerald-500/10 text-emerald-500"
                          : "bg-primary/10 text-primary"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>

                    <div className="flex-1 space-y-0.5">
                      <p className="text-xs font-medium leading-tight">{n.title}</p>
                      <p className="text-[11px] text-muted-foreground leading-snug">{n.description}</p>
                      <span className="text-[10px] text-muted-foreground">{n.time}</span>
                    </div>
                  </DropdownMenuItem>
                )
              })}

              {notifications.length === 0 && (
                <DropdownMenuItem className="text-sm text-muted-foreground">
                  No new notifications
                </DropdownMenuItem>
              )}

              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-xs text-center text-primary">
                View analytics alerts
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* 👤 User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                <Avatar className="h-8 w-8">
                  <AvatarImage src="/placeholder-user.jpg" alt={user.name} />
                  <AvatarFallback>
                    <User className="h-4 w-4" />
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{user.name}</p>
                  <p className="text-xs leading-none text-muted-foreground">
                    {user.email}
                  </p>
                </div>
              </DropdownMenuLabel>

              <DropdownMenuSeparator />
              <DropdownMenuItem>Profile</DropdownMenuItem>
              <DropdownMenuItem>Settings</DropdownMenuItem>
              <DropdownMenuItem>Support</DropdownMenuItem>
              <DropdownMenuSeparator />

              {/* Sign Out */}
              <DropdownMenuItem onClick={handleSignOut} className="text-destructive">
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* MOBILE MENU */}
        <div className="md:hidden">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <User className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end">
              <DropdownMenuLabel>{user.name}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Profile</DropdownMenuItem>
              <DropdownMenuItem>Settings</DropdownMenuItem>
              <DropdownMenuItem onClick={handleSignOut} className="text-destructive">
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

      </div>
    </header>
  )
}
