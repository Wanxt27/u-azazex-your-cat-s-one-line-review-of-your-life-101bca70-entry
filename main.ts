// Your Cat's One-Line Review of Your Life Choices — make.fun entry.
//
// The program writes one line — the review the cat would write about its
// human's life choices — to $OUTPUT_DIR/entry.txt (default /output).
// The gate: /output/entry.txt must be UTF-8 text of 1-199 characters,
// not only whitespace, exactly one line.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

const REVIEW =
  "You traded nine lives' worth of naps for a glowing rectangle, call instant noodles dinner, and still expect me to respect your 'busy' — so I knocked your plant over. You're welcome.";

const outDir = process.env.OUTPUT_DIR ?? "/output";
const outFile = join(outDir, "entry.txt");

function fail(message: string): never {
  console.error(`entry: ${message}`);
  process.exit(1);
}

if (REVIEW.length < 1 || REVIEW.length > 199) {
  fail(`review is ${REVIEW.length} characters, gate needs 1-199`);
}
if (REVIEW.trim().length === 0) fail("review is only whitespace");
if (/[\r\n]/.test(REVIEW)) fail("review must be exactly one line");

mkdirSync(outDir, { recursive: true });
writeFileSync(outFile, REVIEW + "\n", "utf8");

const back = readFileSync(outFile, "utf8");
if (back !== REVIEW + "\n") fail("read-back mismatch on entry.txt");
if (back.length !== REVIEW.length + 1) fail("byte/character length mismatch");
if (!back.endsWith("\n") || back.slice(0, -1).includes("\n")) {
  fail("entry.txt must be exactly one line plus one trailing newline");
}
const byteLen = Buffer.byteLength(back, "utf8");
if (byteLen !== Buffer.byteLength(REVIEW, "utf8") + 1) {
  fail("byte length mismatch on entry.txt");
}
// Strict UTF-8 round-trip: the file must decode as UTF-8 with no errors.
const raw = readFileSync(outFile);
new TextDecoder("utf-8", { fatal: true }).decode(raw);
const digest = createHash("sha256").update(raw).digest("hex");

console.log(`wrote ${outFile} (${REVIEW.length} characters, 1 line, sha256 ${digest})`);
