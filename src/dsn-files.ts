export type DsnFileKind = "pcb" | "session" | "unknown"

export function normalizeDsnContent(content: string): string {
  return content.replace(/^\uFEFF/, "")
}

export function classifyDsnFile(content: string): DsnFileKind {
  const trimmed = normalizeDsnContent(content).trimStart()
  if (/^\(pcb(?:\s|$)/i.test(trimmed)) {
    return "pcb"
  }
  if (/^\(session(?:\s|$)/i.test(trimmed)) {
    return "session"
  }
  return "unknown"
}

export interface DsnSessionPair {
  dsnPcbFile: string | null
  sessionFile: string | null
}

export function mergeDsnSessionFiles(
  current: DsnSessionPair,
  contents: readonly string[],
): {
  next: DsnSessionPair
  hasInvalidFile: boolean
} {
  let dsnPcbFile = current.dsnPcbFile
  let sessionFile = current.sessionFile
  let hasInvalidFile = false

  for (const rawContent of contents) {
    const content = normalizeDsnContent(rawContent)
    const kind = classifyDsnFile(content)
    if (kind === "pcb") {
      dsnPcbFile = content
    } else if (kind === "session") {
      sessionFile = content
    } else {
      hasInvalidFile = true
    }
  }

  return {
    next: { dsnPcbFile, sessionFile },
    hasInvalidFile,
  }
}
