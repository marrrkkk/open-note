import { useCallback, useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { readNoteFromHash, writeNoteToHash } from "@/lib/storage"

const DEBOUNCE_MS = 600

export function useNote() {
  const [content, setContentState] = useState(() => readNoteFromHash())
  const debounceRef = useRef<number | null>(null)
  // Tracks the latest content value so we can discard stale worker responses.
  const latestContentRef = useRef(content)

  const clearTimers = useCallback(() => {
    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current)
      debounceRef.current = null
    }
  }, [])

  const persistContent = useCallback(async (nextContent: string) => {
    // Stale check: if the user kept typing while the worker was busy,
    // the debounce will have scheduled a newer call. Skip this one.
    if (nextContent !== latestContentRef.current) return

    const success = await writeNoteToHash(nextContent)

    if (nextContent === latestContentRef.current && !success) {
      toast("Note is too long for the URL")
    }
  }, [])

  const setContent = useCallback(
    (value: string) => {
      setContentState(value)
      latestContentRef.current = value

      if (debounceRef.current !== null) {
        window.clearTimeout(debounceRef.current)
      }

      debounceRef.current = window.setTimeout(() => {
        persistContent(value)
        debounceRef.current = null
      }, DEBOUNCE_MS)
    },
    [persistContent],
  )

  useEffect(() => clearTimers, [clearTimers])

  const [clearVersion, setClearVersion] = useState(0)

  const clearNote = useCallback(() => {
    clearTimers()
    setContentState("")
    latestContentRef.current = ""
    writeNoteToHash("")
    setClearVersion((version) => version + 1)
    toast("Note cleared")
  }, [clearTimers])

  return { content, setContent, clearNote, clearVersion }
}

