/**
 * Editor extensions and configuration
 */

import CharacterCount from "@tiptap/extension-character-count"
import Image from "@tiptap/extension-image"
import Link from "@tiptap/extension-link"
import Placeholder from "@tiptap/extension-placeholder"
import { Table } from "@tiptap/extension-table"
import TableCell from "@tiptap/extension-table-cell"
import TableHeader from "@tiptap/extension-table-header"
import TableRow from "@tiptap/extension-table-row"
import TaskItem from "@tiptap/extension-task-item"
import TaskList from "@tiptap/extension-task-list"
import { Markdown } from "@tiptap/markdown"
import StarterKit from "@tiptap/starter-kit"

import { getLinkShortcutHandler } from "@/lib/editor/link-handler"

export const noteEditorExtensions = [
  Image,
  TaskList,
  TaskItem.configure({
    nested: true,
  }),
  Table.configure({
    resizable: true,
  }),
  TableRow,
  TableHeader,
  TableCell,
  StarterKit.configure({
    heading: {
      levels: [1, 2, 3],
    },
  }),
  Link.extend({
    addKeyboardShortcuts(this) {
      return {
        "Mod-k": getLinkShortcutHandler(this.editor),
      }
    },
  }).configure({
    openOnClick: false,
    HTMLAttributes: {
      rel: "noopener noreferrer",
      target: "_blank",
    },
  }),
  Placeholder.configure({
    placeholder: "Start typing...",
  }),
  CharacterCount.configure({
    limit: 10000,
  }),
  Markdown,
]
