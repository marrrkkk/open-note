/**
 * Note storage utilities via URL hash
 * Handles reading/writing notes to the browser's URL hash
 */

import { decompressNote } from "@/lib/compression"
import { compressInWorker } from "@/lib/compression/worker-client"

/**
 * Maximum total URL length. Beyond this, browsers may truncate, sharing
 * platforms may break links, and history.replaceState can fail.
 * 8 192 chars is the common ceiling across browsers and servers.
 */
const MAX_URL_LENGTH = 8_192

/**
 * Read note content from the current URL hash.
 * Synchronous — decompression only runs once on page load.
 */
export function readNoteFromHash(): string {
  const hash = window.location.hash.slice(1)
  if (!hash) return ""

  return decompressNote(hash) ?? ""
}

/**
 * Write note content to the URL hash via the compression Web Worker.
 * Returns true if successful, false if content is too large.
 */
export async function writeNoteToHash(content: string): Promise<boolean> {
  const url = new URL(window.location.href)

  if (!content) {
    url.hash = ""
    window.history.replaceState(null, "", url.toString())
    return true
  }

  const compressed = await compressInWorker(content)
  if (!compressed) return false

  url.hash = compressed
  const finalUrl = url.toString()

  if (finalUrl.length > MAX_URL_LENGTH) {
    return false
  }

  window.history.replaceState(null, "", finalUrl)
  return true
}

/**
 * Generate a shareable URL for the given note content.
 * Returns null if content is empty or too large for URL.
 */
export async function generateShareUrl(content: string): Promise<string | null> {
  if (!content) return null

  const compressed = await compressInWorker(content)
  if (!compressed) return null

  const url = window.location.origin + "/#" + compressed

  if (url.length > MAX_URL_LENGTH) return null

  return url
}

