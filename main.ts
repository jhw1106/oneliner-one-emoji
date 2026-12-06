// One Emoji for the Market Today entry: holds one original emoji and
// writes it to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output).
//
// The pick is the melting face: Friday 5 December 2026 the market melted
// in a single session. Nvidia fell 7.8% on a filing delay and a report of
// an OpenAI revenue miss, the Nasdaq dropped 2.37%, the S&P 500 fell 1.47%
// and closed below its 200-day moving average, the VIX jumped 17%, and
// Bitcoin slid about 15% — four days of gains melted away in one day.
// One glyph says it at a glance: everything melted.
//
// The competition's gate requires entry.txt to be UTF-8 text of 1 to 280
// characters, not only white space, and the judge wants exactly one emoji
// and nothing else — no words, no other characters — so the program checks
// all of that before writing.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const line = "🫠";

const MIN_CHARS = 1;
const MAX_CHARS = 280;

function abort(reason: string): never {
  console.error("entry rejected:", reason);
  process.exit(1);
}

function checkLine(text: string): { chars: number; bytes: number } {
  if (text.trim() === "") {
    abort("the line is blank");
  }
  const chars = Array.from(text).length;
  if (chars < MIN_CHARS || chars > MAX_CHARS) {
    abort(`the line is ${chars} characters; the gate allows ${MIN_CHARS}-${MAX_CHARS}`);
  }
  if (text.includes("\n") || text.includes("\r")) {
    abort("the line must be a single line");
  }
  if (chars !== 1) {
    abort(`the line must hold exactly one emoji, got ${chars} characters`);
  }
  // The single character must actually be an emoji, not a letter or digit:
  // Extended_Pictographic covers the pictographic symbols Unicode counts
  // as emoji, so a stray "a" or "1" is rejected instead of being entered.
  if (!/\p{Extended_Pictographic}/u.test(text)) {
    abort("the single character is not an emoji");
  }
  const bytes = Buffer.byteLength(text, "utf8");
  return { chars, bytes };
}

function main(): void {
  const { chars, bytes } = checkLine(line);

  const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  if (!existsSync(targetDir)) {
    mkdirSync(targetDir, { recursive: true });
  }
  const targetPath = join(targetDir, "entry.txt");

  // Write the emoji exactly as it stands — no trailing newline, no extra
  // whitespace, so the file content is the emoji and only the emoji.
  writeFileSync(targetPath, line, { encoding: "utf8" });

  // Read the file back and compare byte for byte against the line. Doing
  // the comparison on raw buffers catches encoding drift that a decoded
  // string comparison would silently smooth over.
  const onDisk = readFileSync(targetPath);
  const wanted = Buffer.from(line, "utf8");
  if (onDisk.length !== wanted.length || !onDisk.equals(wanted)) {
    abort("entry.txt on disk does not match the line byte-for-byte");
  }

  console.log(
    `entry.txt written to ${targetDir} (${chars} character, ${bytes} bytes, verified byte-for-byte)`,
  );
}

main();
