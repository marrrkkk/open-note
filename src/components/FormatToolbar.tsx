import type { Editor } from "@tiptap/react"
import { BubbleMenu } from "@tiptap/react/menus"
import {
  Bold,
  Code,
  Heading,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  Link,
  List,
  ListOrdered,
} from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { applyLink } from "@/lib/editor/link-handler"
import { shouldShowFormatToolbar } from "@/lib/editor/toolbar"
import { useEditorState } from "@/hooks/useEditorState"
import { cn } from "@/lib/utils"

/** Hoisted to module scope to avoid a new function reference per render. */
const preventMouseDefault = (e: React.MouseEvent) => e.preventDefault()

type FormatToolbarProps = {
  editor: Editor
}

type ToolbarButtonProps = {
  label: string
  active?: boolean
  onClick: () => void
  children: React.ReactNode
}

function ToolbarButton({
  label,
  active = false,
  onClick,
  children,
}: ToolbarButtonProps) {
  return (
    <button
      type="button"
      className={cn("format-toolbar-btn", active && "is-active")}
      aria-label={label}
      aria-pressed={active}
      onMouseDown={preventMouseDefault}
      onClick={onClick}
    >
      {children}
    </button>
  )
}

const HEADING_LEVELS = [1, 2, 3] as const

const HEADING_ICONS = {
  1: Heading1,
  2: Heading2,
  3: Heading3,
} as const

function getActiveHeadingLevel(editor: Editor): 1 | 2 | 3 | null {
  for (const level of HEADING_LEVELS) {
    if (editor.isActive("heading", { level })) return level
  }
  return null
}

function HeadingToolbarButton({ editor }: { editor: Editor }) {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const activeLevel = getActiveHeadingLevel(editor)
  const isHeadingActive = activeLevel !== null
  const HeadingIcon = activeLevel ? HEADING_ICONS[activeLevel] : Heading
  const headingLabel = activeLevel ? `Heading ${activeLevel}` : "Heading"

  useEffect(() => {
    if (!open) return

    const handlePointerDown = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    document.addEventListener("pointerdown", handlePointerDown)
    return () => document.removeEventListener("pointerdown", handlePointerDown)
  }, [open])

  const applyHeading = (level: (typeof HEADING_LEVELS)[number]) => {
    if (editor.isActive("heading", { level })) {
      editor.chain().focus().setParagraph().run()
    } else {
      editor.chain().focus().setHeading({ level }).run()
    }
    setOpen(false)
  }

  const applyParagraph = () => {
    editor.chain().focus().setParagraph().run()
    setOpen(false)
  }

  return (
    <div ref={wrapRef} className="heading-toolbar-wrap">
      <button
        type="button"
        className={cn("format-toolbar-btn", isHeadingActive && "is-active")}
        aria-label={headingLabel}
        aria-pressed={isHeadingActive}
        aria-expanded={open}
        aria-haspopup="menu"
        onMouseDown={preventMouseDefault}
        onClick={() => setOpen((value) => !value)}
      >
        <HeadingIcon className="size-3.5" />
      </button>
      {open ? (
        <div className="heading-popover" role="menu">
          {HEADING_LEVELS.map((level) => (
            <button
              key={level}
              type="button"
              role="menuitem"
              className={cn(
                "heading-popover-item",
                editor.isActive("heading", { level }) && "is-active",
              )}
              onMouseDown={preventMouseDefault}
              onClick={() => applyHeading(level)}
            >
              Heading {level}
            </button>
          ))}
          {isHeadingActive ? (
            <button
              type="button"
              role="menuitem"
              className="heading-popover-item"
              onMouseDown={preventMouseDefault}
              onClick={applyParagraph}
            >
              Paragraph
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

export function FormatToolbar({ editor }: FormatToolbarProps) {
  useEditorState(editor)

  return (
    <BubbleMenu
      editor={editor}
      className="format-toolbar"
      options={{
        placement: "top",
        offset: 10,
        flip: true,
        shift: { padding: 12 },
      }}
      shouldShow={shouldShowFormatToolbar}
    >
      <ToolbarButton
        label="Bold"
        active={editor.isActive("bold")}
        onClick={() => editor.chain().focus().toggleBold().run()}
      >
        <Bold className="size-3.5" />
      </ToolbarButton>
      <ToolbarButton
        label="Italic"
        active={editor.isActive("italic")}
        onClick={() => editor.chain().focus().toggleItalic().run()}
      >
        <Italic className="size-3.5" />
      </ToolbarButton>
      <ToolbarButton
        label="Link"
        active={editor.isActive("link")}
        onClick={() => applyLink(editor)}
      >
        <Link className="size-3.5" />
      </ToolbarButton>
      <ToolbarButton
        label="Inline code"
        active={editor.isActive("code")}
        onClick={() => editor.chain().focus().toggleCode().run()}
      >
        <Code className="size-3.5" />
      </ToolbarButton>
      <HeadingToolbarButton editor={editor} />
      <ToolbarButton
        label="Bullet list"
        active={editor.isActive("bulletList")}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
      >
        <List className="size-3.5" />
      </ToolbarButton>
      <ToolbarButton
        label="Numbered list"
        active={editor.isActive("orderedList")}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
      >
        <ListOrdered className="size-3.5" />
      </ToolbarButton>
    </BubbleMenu>
  )
}
