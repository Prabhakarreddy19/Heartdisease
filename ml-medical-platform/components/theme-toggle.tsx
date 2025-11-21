"use client"

import { Moon, Sun, Settings } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <Button
        variant="ghost"
        size="sm"
        className="w-full justify-start gap-3 text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground font-serif"
      >
        <Settings className="h-4 w-4" />
        <span className="ml-1">Theme</span>
        <div className="ml-auto flex items-center">
          <Sun className="h-3 w-3" />
        </div>
      </Button>
    )
  }

  const handleToggle = () => {
    if (theme === "system") {
      // If currently using system theme, switch to the opposite of resolved theme
      setTheme(resolvedTheme === "dark" ? "light" : "dark")
    } else {
      // If using explicit theme, toggle between light and dark
      setTheme(theme === "light" ? "dark" : "light")
    }
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleToggle}
      className="w-full justify-start gap-3 text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground font-serif"
    >
      <Settings className="h-4 w-4" />
      <span className="ml-1">Theme</span>
      <div className="ml-auto flex items-center">
        {resolvedTheme === "dark" ? (
          <Moon className="h-3 w-3" />
        ) : (
          <Sun className="h-3 w-3" />
        )}
      </div>
    </Button>
  )
}
