/**
 * Note compression utilities
 * Supports multiple compression versions for backward compatibility
 */

import { deflateSync, decompressSync, strFromU8, strToU8 } from "fflate"
import LZString from "lz-string"
import { bytesToBase64Url, base64UrlToBytes } from "@/lib/encoding/base64url"

const V2_PREFIX = "v2."

/**
 * Compress using v2 format (fflate raw deflate)
 * Generally produces smaller payloads than v1
 */
function compressV2(content: string): string | null {
  try {
    const compressed = deflateSync(strToU8(content), { level: 9 })
    return V2_PREFIX + bytesToBase64Url(compressed)
  } catch {
    return null
  }
}

/**
 * Decompress v2 format (fflate raw deflate)
 */
function decompressV2(payload: string): string | null {
  try {
    const bytes = base64UrlToBytes(payload)
    return strFromU8(decompressSync(bytes))
  } catch {
    return null
  }
}

/**
 * Compress using v1 format (lz-string)
 * Kept for backward compatibility with existing notes
 */
function compressV1(content: string): string | null {
  return LZString.compressToEncodedURIComponent(content)
}

/**
 * Decompress v1 format (lz-string)
 */
function decompressV1(payload: string): string | null {
  try {
    return LZString.decompressFromEncodedURIComponent(payload)
  } catch {
    return null
  }
}

/**
 * Pick the smallest URL-safe encoding for the note content
 * Automatically selects between v2 (preferred) and v1 (fallback)
 */
export function compressNote(content: string): string | null {
  const v2 = compressV2(content)
  const v1 = compressV1(content)

  if (v2 && v1) {
    return v2.length <= v1.length ? v2 : v1
  }

  return v2 ?? v1
}

/**
 * Decompress a note payload, automatically detecting format
 */
export function decompressNote(payload: string): string | null {
  if (payload.startsWith(V2_PREFIX)) {
    return decompressV2(payload.slice(V2_PREFIX.length))
  }

  return decompressV1(payload)
}
