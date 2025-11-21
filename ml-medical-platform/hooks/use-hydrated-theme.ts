'use client'

import { useEffect, useState } from 'react'
import { useTheme } from 'next-themes'

export function useHydratedTheme() {
  const [mounted, setMounted] = useState(false)
  const theme = useTheme()

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return {
      ...theme,
      theme: undefined,
      systemTheme: undefined,
    }
  }

  return theme
}
