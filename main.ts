import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const line =
  "Restart required to update. We waited for your screen-share, 47 unsaved tabs, and a form that times out in 60 seconds — 'Remind me later' is decorative; see you in 4 minutes.";

function fail(message: string): never {
  console.error(`gate failed: ${message}`);
  process.exit(1);
}

// Self-gates mirroring the competition gate (1-199 chars, single line, non-blank).
if (line.length < 1 || line.length > 199) fail(`length ${line.length} outside 1-199`);
if (line.includes("\n") || line.includes("\r")) fail("line must be a single line");
if (line.trim().length === 0) fail("line must not be blank");
if (line !== line.trim()) fail("line must have no leading/trailing whitespace");
// Topic gate: it must read as a restart/update popup.
if (!/restart/i.test(line)) fail("line must mention restart");
if (!/update/i.test(line)) fail("line must mention update");
// Strengthened gates: no control characters, and the popup's fake-politeness
// button must be named so the joke cannot drift off-topic in a later edit.
if (/[\u0000-\u001f\u007f]/.test(line)) fail("line must contain no control characters");
if (!line.includes("Remind me later")) fail("line must name the 'Remind me later' lie");
if (!/unsaved/i.test(line)) fail("line must keep the unsaved-work stakes");

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", line, "utf8");

// Read-back check: the file on disk must hold exactly these bytes.
const expected = Buffer.from(line, "utf8");
const written = readFileSync("/output/entry.txt");
if (!written.equals(expected)) fail("read-back does not match the line byte for byte");
if (written.length !== expected.length) fail("read-back byte length mismatch");

console.log(`wrote ${line.length} chars to /output/entry.txt`);
