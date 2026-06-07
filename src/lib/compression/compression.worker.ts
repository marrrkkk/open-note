/**
 * Web Worker for note compression.
 * Runs both fflate (v2) and lz-string (v1) off the main thread,
 * then returns the shorter result.
 */

import { deflateSync, strToU8 } from "fflate"
import LZString from "lz-string"

const V2_PREFIX = "v2."

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = ""
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]!)
  }

  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "")
}

function compressV2(content: string): string | null {
  try {
    const compressed = deflateSync(strToU8(content), { level: 9 })
    return V2_PREFIX + bytesToBase64Url(compressed)
  } catch {
    return null
  }
}

function compressV1(content: string): string | null {
  return LZString.compressToEncodedURIComponent(content)
}

function compressNote(content: string): string | null {
  const v2 = compressV2(content)
  const v1 = compressV1(content)

  if (v2 && v1) {
    return v2.length <= v1.length ? v2 : v1
  }

  return v2 ?? v1
}

self.onmessage = (e: MessageEvent<{ id: number; content: string }>) => {
  const { id, content } = e.data
  const result = compressNote(content)
  self.postMessage({ id, result })
}
