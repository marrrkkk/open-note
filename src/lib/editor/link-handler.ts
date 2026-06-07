/**
 * Link insertion and editing handler for the editor
 */

function promptForLink(href = "") {
  const url = window.prompt("URL", href || "https://")
  if (url === null) return null
  return url.trim()
}

type EditorChain = {
  focus: () => {
    extendMarkRange: (mark: string) => {
      unsetLink: () => { run: () => boolean }
      setLink: (attrs: { href: string }) => { run: () => boolean }
    }
  }
}

type EditorInstance = {
  chain: () => EditorChain
  getAttributes: (mark: string) => { href?: string }
}

/**
 * Apply or remove a link at the current cursor position
 */
export function applyLink(editor: EditorInstance) {
  const previousUrl = editor.getAttributes("link").href
  const url = promptForLink(previousUrl)

  if (url === null) return

  if (!url) {
    editor.chain().focus().extendMarkRange("link").unsetLink().run()
    return
  }

  editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run()
}

/**
 * Get keyboard shortcut handler for link insertion (Mod+K)
 */
export function getLinkShortcutHandler(editor: EditorInstance) {
  return () => {
    const previousUrl = editor.getAttributes("link").href as string | undefined
    const url = promptForLink(previousUrl)

    if (url === null) return true

    if (!url) {
      return editor
        .chain()
        .focus()
        .extendMarkRange("link")
        .unsetLink()
        .run()
    }

    return editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url })
      .run()
  }
}
