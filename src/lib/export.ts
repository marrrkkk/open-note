function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")

  link.href = url
  link.download = filename
  link.click()

  URL.revokeObjectURL(url)
}

export function downloadMarkdown(content: string) {
  downloadFile("note.md", content, "text/markdown;charset=utf-8")
}

export function downloadText(content: string) {
  downloadFile("note.txt", content, "text/plain;charset=utf-8")
}
