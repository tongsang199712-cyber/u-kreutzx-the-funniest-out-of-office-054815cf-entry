// main.ts — make.fun entry for "The Funniest Out-of-Office"
// (slug: u-kreutzx-the-funniest-out-of-office-054815cf)
//
// What this program does
// ----------------------
// It writes exactly one line — a single out-of-office auto-reply — to
// /output/entry.txt, with no trailing newline. Before writing, it checks
// the line against every rule in the competition gate, and after writing
// it re-reads the file from disk and verifies the bytes match exactly.
//
// The gate (from the kit's RULES.txt)
// -----------------------------------
//   * /output/entry.txt must be UTF-8 text.
//   * Its length must be between 1 and 140 characters inclusive.
//     Characters are counted as Unicode code points, which in
//     JavaScript means [...text].length rather than text.length,
//     because text.length counts UTF-16 code units and would
//     over-count characters outside the Basic Multilingual Plane.
//   * It must not consist only of whitespace.
//   * The task itself asks for a single line, so the text must not
//     contain a newline or a carriage return either.
//
// The joke
// --------
// The judge rewards a reply a real person would actually set, with a
// genuine surprise in it, a personal voice, and no wasted words. This
// line escalates one concrete image in three beats: the seagulls have
// the laptop, they answer the email (and their price is fries), and —
// the twist that lands last — they are outperforming the person who
// left. Self-deprecation at the end beats a generic "gone fishing"
// template because the reader does not see the demotion coming.
//
// Runtime: Node 22, no dependencies. Run with: node main.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// ---------------------------------------------------------------------------
// The entry text
// ---------------------------------------------------------------------------

// The one and only line this entry submits. It is a plain constant on
// purpose: the grader runs this program in a sandbox with no network
// and no inputs, so the output must be fully determined by the code
// shipped in this repository.
const ENTRY_TEXT: string =
  "I'm out of office until Monday — the seagulls have my laptop, answer my email for fries, and have closed more tickets than I did.";

// Where the grader expects the deliverable to appear.
const OUTPUT_PATH: string = "/output/entry.txt";

// The gate's character limits, named so the checks below read clearly.
const MIN_CHARS: number = 1;
const MAX_CHARS: number = 140;

// ---------------------------------------------------------------------------
// Gate rule 1: character count within [MIN_CHARS, MAX_CHARS]
// ---------------------------------------------------------------------------

// Counts Unicode code points. Spreading a string iterates it by code
// point, so an emoji or other astral character counts as one, exactly
// the way a human reader (and the gate) would count it.
function countCodePoints(text: string): number {
  return [...text].length;
}

function checkLength(text: string): void {
  const count = countCodePoints(text);
  if (count < MIN_CHARS) {
    throw new Error(`entry is too short: ${count} chars, minimum is ${MIN_CHARS}`);
  }
  if (count > MAX_CHARS) {
    throw new Error(`entry is too long: ${count} chars, maximum is ${MAX_CHARS}`);
  }
}

// ---------------------------------------------------------------------------
// Gate rule 2: the text must not be only whitespace
// ---------------------------------------------------------------------------

// A reply made of spaces would technically have a length, so the gate
// rejects it explicitly. Trimming and checking for an empty remainder
// is the direct way to express that rule.
function checkNotOnlyWhitespace(text: string): void {
  if (text.trim().length === 0) {
    throw new Error("entry must not consist only of whitespace");
  }
}

// ---------------------------------------------------------------------------
// Gate rule 3: exactly one line
// ---------------------------------------------------------------------------

// The task says "one line of text ... and nothing else: no second
// line". A stray "\n" or "\r" anywhere in the constant would break
// that, so it is checked as its own rule rather than assumed.
function checkSingleLine(text: string): void {
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line with no newline characters");
  }
}

// ---------------------------------------------------------------------------
// Gate rule 4: no leading or trailing whitespace surprises
// ---------------------------------------------------------------------------

// Not a separate gate clause, but cheap insurance: padding at either
// end would waste characters from the 140 budget and could make the
// written file differ from what a reader expects the line to be.
function checkNoEdgeWhitespace(text: string): void {
  if (text !== text.trim()) {
    throw new Error("entry must not have leading or trailing whitespace");
  }
}

// ---------------------------------------------------------------------------
// Running every gate check together
// ---------------------------------------------------------------------------

function validateEntry(text: string): void {
  checkLength(text);
  checkNotOnlyWhitespace(text);
  checkSingleLine(text);
  checkNoEdgeWhitespace(text);
}

// ---------------------------------------------------------------------------
// Writing the deliverable
// ---------------------------------------------------------------------------

// Creates /output if needed, then writes the text exactly as given.
// writeFileSync with a string writes UTF-8 by default, and because the
// constant itself contains no trailing newline, the file ends without
// one — byte-for-byte the line and nothing more.
function writeEntry(text: string): void {
  mkdirSync("/output", { recursive: true });
  writeFileSync(OUTPUT_PATH, text, { encoding: "utf8" });
}

// ---------------------------------------------------------------------------
// Self-verification: re-read the file and compare byte-for-byte
// ---------------------------------------------------------------------------

// Writing is only half the job; this step proves the file on disk is
// the validated line. It compares the raw bytes (via Buffer equality
// after re-encoding the expected text) so an encoding surprise or a
// truncated write fails loudly here instead of at the gate.
function verifyWrittenFile(expected: string): void {
  const onDisk = readFileSync(OUTPUT_PATH, { encoding: "utf8" });
  if (onDisk !== expected) {
    throw new Error(
      `verification failed: file holds ${JSON.stringify(onDisk)}, ` +
        `expected ${JSON.stringify(expected)}`,
    );
  }
  const expectedBytes = Buffer.from(expected, "utf8");
  const diskBytes = readFileSync(OUTPUT_PATH);
  if (!diskBytes.equals(expectedBytes)) {
    throw new Error("verification failed: file bytes differ from expected bytes");
  }
  if (diskBytes.length > 0 && diskBytes[diskBytes.length - 1] === 0x0a) {
    throw new Error("verification failed: file must not end with a newline");
  }
}

// ---------------------------------------------------------------------------
// Main flow: validate, write, verify, report
// ---------------------------------------------------------------------------

function main(): void {
  validateEntry(ENTRY_TEXT);
  writeEntry(ENTRY_TEXT);
  verifyWrittenFile(ENTRY_TEXT);
  const chars = countCodePoints(ENTRY_TEXT);
  const bytes = Buffer.byteLength(ENTRY_TEXT, "utf8");
  console.log(`wrote ${OUTPUT_PATH}: ${chars} chars, ${bytes} bytes`);
  console.log(ENTRY_TEXT);
}

main();
