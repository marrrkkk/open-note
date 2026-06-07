import type { Editor as TiptapEditor } from "@tiptap/react"
import { EditorContent, useEditor } from "@tiptap/react"
import { useEffect, useRef } from "react"
import { toast } from "sonner"

import { FormatToolbar } from "@/components/FormatToolbar"
import { noteEditorExtensions } from "@/lib/editor"

type EditorProps = {
  content: string
  onChange: (value: string) => void
  clearVersion: number
}

function normalizeMarkdown(markdown: string) {
  return markdown.replace(/\u00a0/g, " ").trim()
}

/** Delay before serializing the document to markdown after a keystroke. */
const SERIALIZE_DEBOUNCE_MS = 150

export function Editor({ content, onChange, clearVersion }: EditorProps) {
  const onChangeRef = useRef(onChange)
  const editorRef = useRef<TiptapEditor | null>(null)
  const serializeTimerRef = useRef<number | null>(null)

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  const wasAtLimitRef = useRef(false)

  const editor = useEditor({
    extensions: noteEditorExtensions,
    content,
    contentType: "markdown",
    autofocus: "end",
    editorProps: {
      attributes: {
        class: "tiptap note-editor-content",
        "aria-label": "Note editor",
        spellcheck: "true",
      },
      handlePaste: (_view, event) => {
        const plainText = event.clipboardData?.getData("text/plain")
        if (!plainText?.trim()) return false

        const html = event.clipboardData?.getData("text/html") ?? ""
        const isCodeEditorPaste =
          html.includes("<pre") ||
          html.includes("<code") ||
          html.includes("vscode")
        const hasMarkdownSyntax = /^#{1,6}\s|^\s*[-*+]\s|^\s*\d+\.\s|\*\*|__|```|^\|.*\|$/m.test(
          plainText,
        )

        if (isCodeEditorPaste || hasMarkdownSyntax) {
          event.preventDefault()
          const tiptapEditor = editorRef.current
          if (tiptapEditor) {
            // Hack: Tiptap's marked engine strictly follows CommonMark and refuses to parse
            // markdown inside HTML blocks. GitHub's parser is lenient. If the user pastes
            // a README wrapped in <div align="center">, marked treats the ENTIRE document as
            // raw text, breaking all headings/lists. We strip outer div wrappers to fix this.
            let sanitizedText = plainText
            if (/^<div[^>]*>/i.test(sanitizedText.trim())) {
              sanitizedText = sanitizedText.replace(/^<div[^>]*>\s*/i, "").replace(/\s*<\/div>\s*$/i, "")
            }

            try {
              // Instruct Tiptap to parse the plain text as markdown natively!
              ;(tiptapEditor.commands as any).insertContent(sanitizedText, {
                contentType: "markdown",
              })
            } catch (err) {
              console.error("Markdown insertion natively failed, falling back to clean JSON", err)
              // Fallback: If Tiptap's parser crashes due to \n in text nodes from HTML blocks,
              // clean the parsed JSON and insert manually using ProseMirror.
              const manager = tiptapEditor.storage?.markdown?.manager
              if (manager) {
                try {
                  const parsed = manager.parse(sanitizedText)
                  const cleanNodes = (node: any): any => {
                    if (Array.isArray(node)) return node.map(cleanNodes)
                    if (!node || typeof node !== "object") return node
                    if (node.type === "text" && typeof node.text === "string") {
                      node.text = node.text.replace(/\n/g, " ")
                    }
                    if (node.content) {
                      node.content = cleanNodes(node.content)
                    }
                    return node
                  }
                  const cleanJson = cleanNodes(parsed)
                  const docNode = tiptapEditor.view.state.schema.nodeFromJSON(cleanJson)
                  const slice = docNode.slice(0, docNode.content.size)
                  tiptapEditor.view.dispatch(tiptapEditor.view.state.tr.replaceSelection(slice))
                } catch (e) {
                  tiptapEditor.commands.insertContent(sanitizedText)
                }
              } else {
                tiptapEditor.commands.insertContent(sanitizedText)
              }
            }
            return true
          }
        }
        return false
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      // Character count is cheap — Tiptap stores it internally (O(1)).
      const isAtLimit =
        currentEditor.storage.characterCount.characters() >= 10000
      if (isAtLimit && !wasAtLimitRef.current) {
        toast("Note character limit reached")
      }
      wasAtLimitRef.current = isAtLimit

      // Debounce the expensive getMarkdown() serialization so it only runs
      // after the user pauses typing, not on every single keystroke.
      if (serializeTimerRef.current !== null) {
        window.clearTimeout(serializeTimerRef.current)
      }
      serializeTimerRef.current = window.setTimeout(() => {
        onChangeRef.current(normalizeMarkdown(currentEditor.getMarkdown()))
        serializeTimerRef.current = null
      }, SERIALIZE_DEBOUNCE_MS)
    },
    onDestroy: () => {
      if (serializeTimerRef.current !== null) {
        window.clearTimeout(serializeTimerRef.current)
      }
    },
  })

  useEffect(() => {
    editorRef.current = editor
  }, [editor])


  useEffect(() => {
    if (!editor || clearVersion === 0) return

    editor.commands.setContent("", {
      contentType: "markdown",
      emitUpdate: false,
    })
    editor.commands.focus("end")
  }, [clearVersion, editor])

  if (!editor) return null

  return (
    <div className="note-editor">
      <FormatToolbar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  )
}
