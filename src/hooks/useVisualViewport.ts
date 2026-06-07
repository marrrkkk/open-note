import { useEffect } from "react"

export function useVisualViewport() {
  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return

    const update = () => {
      const keyboardInset = Math.max(
        0,
        window.innerHeight - viewport.height - viewport.offsetTop,
      )
      document.documentElement.style.setProperty(
        "--keyboard-inset",
        `${keyboardInset}px`,
      )
    }

    update()
    viewport.addEventListener("resize", update, { passive: true })
    viewport.addEventListener("scroll", update, { passive: true })

    return () => {
      viewport.removeEventListener("resize", update)
      viewport.removeEventListener("scroll", update)
      document.documentElement.style.removeProperty("--keyboard-inset")
    }
  }, [])
}
