/**
 * Promise-based client for the compression Web Worker.
 * Lazily spawns the worker on first use and provides a simple
 * async API to compress note content off the main thread.
 */

type WorkerResponse = { id: number; result: string | null }

let worker: Worker | null = null
let nextId = 0
const pending = new Map<number, (result: string | null) => void>()

function getWorker(): Worker {
  if (!worker) {
    worker = new Worker(
      new URL("./compression.worker.ts", import.meta.url),
      { type: "module" },
    )
    worker.onmessage = (e: MessageEvent<WorkerResponse>) => {
      const { id, result } = e.data
      const resolve = pending.get(id)
      if (resolve) {
        pending.delete(id)
        resolve(result)
      }
    }
  }
  return worker
}

/**
 * Compress note content using a Web Worker (non-blocking).
 * Safe to call concurrently — each request gets a unique ID.
 */
export function compressInWorker(content: string): Promise<string | null> {
  return new Promise((resolve) => {
    const id = nextId++
    pending.set(id, resolve)
    getWorker().postMessage({ id, content })
  })
}
