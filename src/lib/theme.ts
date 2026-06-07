/**
 * Theme management utilities
 * Handles system preference detection, storage, and application
 */

export type Theme = "light" | "dark"

/**
 * Get the system's color scheme preference
 */
export function getSystemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light"
}

const STORAGE_KEY = "theme"

/**
 * Get the user's stored theme preference
 */
export function getStoredTheme(): Theme | null {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored === "light" || stored === "dark") return stored
  return null
}

/**
 * Apply a theme by toggling the dark class on the document element
 */
export function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark")
}

/**
 * Store the user's theme preference
 */
export function storeTheme(theme: Theme) {
  localStorage.setItem(STORAGE_KEY, theme)
}
