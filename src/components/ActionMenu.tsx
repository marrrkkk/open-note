import { useEffect, useRef, useState } from "react"
import {
  Ellipsis,
  FileDown,
  FileText,
  Link2,
  Moon,
  QrCode,
  Sun,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { downloadMarkdown, downloadText } from "@/lib/export"
import { generateShareUrl } from "@/lib/storage"
import type { Theme } from "@/hooks/useTheme"

type ActionMenuProps = {
  content: string
  theme: Theme
  onToggleTheme: () => void
  onClearNote: () => void
}

type QrMatrix = boolean[][]

function QrCanvas({ matrix }: { matrix: QrMatrix }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvasRef.current || !matrix) return
    drawRoundedQr(canvasRef.current, matrix)
  }, [matrix])

  return <canvas ref={canvasRef} />
}

function drawRoundedQr(
  canvas: HTMLCanvasElement,
  matrix: QrMatrix,
) {
  const moduleCount = matrix.length
  const size = 240
  const margin = 16
  const totalSize = size + margin * 2
  const scale = window.devicePixelRatio || 1

  canvas.width = totalSize * scale
  canvas.height = totalSize * scale
  canvas.style.width = `${totalSize}px`
  canvas.style.height = `${totalSize}px`

  const ctx = canvas.getContext("2d")!
  ctx.scale(scale, scale)

  // Always use a bright background for the quiet zone so scanners can detect it
  ctx.fillStyle = "#ffffff"
  ctx.beginPath()
  ctx.roundRect(0, 0, totalSize, totalSize, 14)
  ctx.fill()

  const cellSize = size / moduleCount
  const halfCell = cellSize / 2
  // Slightly larger dots for better finder pattern merging
  const dotRadius = cellSize * 0.46
  const TWO_PI = Math.PI * 2

  // Always use dark dots for contrast
  ctx.fillStyle = "#000000"

  for (let row = 0; row < moduleCount; row++) {
    for (let col = 0; col < moduleCount; col++) {
      if (matrix[row]![col]) {
        const cx = margin + col * cellSize + halfCell
        const cy = margin + row * cellSize + halfCell

        ctx.beginPath()
        ctx.arc(cx, cy, dotRadius, 0, TWO_PI)
        ctx.fill()
      }
    }
  }
}

export function ActionMenu({
  content,
  theme,
  onToggleTheme,
  onClearNote,
}: ActionMenuProps) {
  const [qrOpen, setQrOpen] = useState(false)
  const [qrMatrix, setQrMatrix] = useState<QrMatrix | null>(null)

  const handleCopyLink = async () => {
    const url = await generateShareUrl(content)
    if (!url) {
      toast(content ? "Note is too long to share via link" : "Nothing to share")
      return
    }

    try {
      await navigator.clipboard.writeText(url)
      toast("Link copied")
    } catch {
      toast("Could not copy link")
    }
  }

  const handleExportMarkdown = () => {
    downloadMarkdown(content)
    toast("Markdown exported")
  }

  const handleExportText = () => {
    downloadText(content)
    toast("Text exported")
  }

  const handleGenerateQr = async () => {
    const url = await generateShareUrl(content)
    if (!url) {
      toast(content ? "Note is too long to share via QR" : "Nothing to share")
      return
    }

    try {
      const QRCode = await import("qrcode")
      const segments = QRCode.default.create(url)
      const moduleCount = segments.modules.size
      const data = segments.modules.data

      const matrix: QrMatrix = []
      for (let row = 0; row < moduleCount; row++) {
        const rowData: boolean[] = []
        for (let col = 0; col < moduleCount; col++) {
          rowData.push(data[row * moduleCount + col] === 1)
        }
        matrix.push(rowData)
      }

      setQrMatrix(matrix)
      setQrOpen(true)
    } catch {
      toast("Could not generate QR code")
    }
  }


  return (
    <>
      <div className="floating-action-menu">
        <DropdownMenu>
          <DropdownMenuTrigger
            className="floating-action-trigger"
            aria-label="Open menu"
          >
            <Ellipsis className="size-[18px]" strokeWidth={2} />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side="top"
            align="end"
            sideOffset={8}
            className="action-menu-content"
          >
            <DropdownMenuItem className="action-menu-item" onClick={handleCopyLink}>
              <Link2 className="action-menu-icon" />
              Copy Link
            </DropdownMenuItem>
            <DropdownMenuItem
              className="action-menu-item"
              onClick={handleGenerateQr}
            >
              <QrCode className="action-menu-icon" />
              Generate QR
            </DropdownMenuItem>
            <DropdownMenuSeparator className="action-menu-separator" />
            <DropdownMenuItem
              className="action-menu-item"
              onClick={handleExportMarkdown}
            >
              <FileDown className="action-menu-icon" />
              Export Markdown
            </DropdownMenuItem>
            <DropdownMenuItem
              className="action-menu-item"
              onClick={handleExportText}
            >
              <FileText className="action-menu-icon" />
              Export Text
            </DropdownMenuItem>
            <DropdownMenuSeparator className="action-menu-separator" />
            <DropdownMenuItem className="action-menu-item" onClick={onToggleTheme}>
              {theme === "dark" ? (
                <Sun className="action-menu-icon" />
              ) : (
                <Moon className="action-menu-icon" />
              )}
              Toggle Theme
            </DropdownMenuItem>
            <DropdownMenuSeparator className="action-menu-separator" />
            <DropdownMenuItem
              className="action-menu-item"
              variant="destructive"
              onClick={onClearNote}
            >
              <Trash2 className="action-menu-icon" />
              Clear Note
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Dialog open={qrOpen} onOpenChange={setQrOpen}>
        <DialogContent className="qr-dialog" showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>Share Note</DialogTitle>
            <DialogDescription>
              Scan to open on another device
            </DialogDescription>
          </DialogHeader>
          <div className="qr-canvas-wrap">
            {qrMatrix && <QrCanvas matrix={qrMatrix} />}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
