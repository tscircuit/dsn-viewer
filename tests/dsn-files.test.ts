import { describe, expect, test } from "bun:test"
import {
  classifyDsnFile,
  mergeDsnSessionFiles,
  normalizeDsnContent,
} from "../src/dsn-files"

describe("classifyDsnFile", () => {
  test("recognizes BOM-prefixed and case-insensitive pcb/session headers with token boundaries", () => {
    expect(classifyDsnFile("\uFEFF  (PCB board.dsn)")).toBe("pcb")
    expect(classifyDsnFile("\uFEFF\n(SESSION board.ses)")).toBe("session")
    expect(classifyDsnFile("(pcbsomething foo)")).toBe("unknown")
    expect(classifyDsnFile("(sessionid foo)")).toBe("unknown")
  })
})

describe("mergeDsnSessionFiles", () => {
  test("merges simultaneously dropped PCB and session files in one batch", () => {
    const pcb = "\uFEFF(pcb board.dsn (parser))"
    const ses = "\uFEFF(session board.ses (routes))"

    const result = mergeDsnSessionFiles(
      { dsnPcbFile: null, sessionFile: null },
      [pcb, ses],
    )

    expect(result.hasInvalidFile).toBe(false)
    expect(result.next.dsnPcbFile).toBe(normalizeDsnContent(pcb))
    expect(result.next.sessionFile).toBe(normalizeDsnContent(ses))
  })

  test("preserves valid files while flagging invalid files in a mixed drop", () => {
    const result = mergeDsnSessionFiles(
      { dsnPcbFile: null, sessionFile: null },
      ["(pcb board.dsn)", "not a dsn file"],
    )

    expect(result.hasInvalidFile).toBe(true)
    expect(result.next.dsnPcbFile).toBe("(pcb board.dsn)")
    expect(result.next.sessionFile).toBeNull()
  })
})
