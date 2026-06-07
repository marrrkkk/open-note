import { useEffect, useState } from "react"
import type { Editor } from "@tiptap/react"

/**
 * Hook that triggers re-renders when the editor selection changes
 * Only subscribes to selectionUpdate — not transaction.
 * transaction fires on every keystroke, causing unnecessary re-renders.
 * selectionUpdate is sufficient because toolbar state (bold/italic/etc.)
 * only changes when the selection moves.
 */
export function useEditorState(editor: Editor | null) {
  const [, setVersion] = useState(0)

  useEffect(() => {
    if (!editor) return

    const update = () => setVersion((version) => version + 1)
    editor.on("selectionUpdate", update)

    return () => {
      editor.off("selectionUpdate", update)
    }
  }, [editor])
}

