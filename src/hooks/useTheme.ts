import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"

import {
  type Theme,
  getSystemTheme,
  getStoredTheme,
  applyTheme,
  storeTheme,
} from "@/lib/theme"

export type { Theme }

/**
 * Hook that manages theme state with system preference detection,
 * localStorage persistence, and automatic application to DOM
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    return getStoredTheme() ?? getSystemTheme()
  })

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  useEffect(() => {
    const stored = getStoredTheme()
    if (stored) return

    const media = window.matchMedia("(prefers-color-scheme: dark)")
    const handleChange = (event: MediaQueryListEvent) => {
      setTheme(event.matches ? "dark" : "light")
    }

    media.addEventListener("change", handleChange)
    return () => media.removeEventListener("change", handleChange)
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next = current === "dark" ? "light" : "dark"
      storeTheme(next)
      toast(`${next === "dark" ? "Dark" : "Light"} mode`)
      return next
    })
  }, [])

  return { theme, toggleTheme }
}
