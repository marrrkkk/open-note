import { Editor } from "@/components/Editor"
import { ActionMenu } from "@/components/ActionMenu"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { useNote } from "@/hooks/useNote"
import { useTheme } from "@/hooks/useTheme"
import { useVisualViewport } from "@/hooks/useVisualViewport"

export default function App() {
  const { content, setContent, clearNote, clearVersion } = useNote()
  const { theme, toggleTheme } = useTheme()

  useVisualViewport()

  return (
    <TooltipProvider>
      <div className="app-shell">
        <main className="app-content">
          <div className="app-content-inner">
            <Editor
              content={content}
              onChange={setContent}
              clearVersion={clearVersion}
            />
          </div>
        </main>
        <ActionMenu
          content={content}
          theme={theme}
          onToggleTheme={toggleTheme}
          onClearNote={clearNote}
        />
        <div className="app-safe-area-bottom" aria-hidden="true" />
        <Toaster
          theme={theme}
          position="bottom-center"
          offset={16}
          mobileOffset={{ bottom: "max(16px, env(safe-area-inset-bottom))" }}
        />
      </div>
    </TooltipProvider>
  )
}
