/**
 * Editor toolbar visibility utilities
 * Determines when and where the format toolbar should be displayed
 */

import type { Editor } from "@tiptap/react"
import { isTextSelection } from "@tiptap/core"

type ShouldShowProps = {
  editor: Editor
  element: HTMLElement
  view: Editor["view"]
  state: Editor["state"]
  from: number
  to: number
}

/**
 * Determine if the format toolbar should be visible
 * based on current editor state and selection
 */
export function shouldShowFormatToolbar({
  editor,
  element,
  view,
  state,
  from,
  to,
}: ShouldShowProps): boolean {
  const { doc, selection } = state
  const { empty } = selection

  const isEmptyTextBlock =
    !doc.textBetween(from, to).length && isTextSelection(selection)
  const isChildOfMenu = element.contains(document.activeElement)
  const hasEditorFocus = view.hasFocus() || isChildOfMenu

  if (!hasEditorFocus || !editor.isEditable) return false
  if (empty || isEmptyTextBlock) return false

  return to > from
}
