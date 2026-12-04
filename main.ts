import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Independent BTC price call for 21:00 WIB (14:00 UTC), 5 December 2026.
// Live check 2026-12-04 ~10:48 WIB: BTC $52,309 (CoinGecko, -11.77% in 24h);
// Kraken last $52,212, 24h high $59,371.90, 24h low $50,731.90.
// After the sharp flush, sellers still control the tape, bounces cap under
// $54k, so the price retests the low and settles just above $51k.
const ENTRY =
  "BTC $51,400 at 21:00 WIB, 5 Dec 2026. After a -12% flush to $50,732, sellers still control the tape and bounces cap under $54k; price retests the low and settles just above $51k. A reclaim of $55k voids the call.";

// The sealed gate accepts UTF-8 text of 1 to 280 characters, so the program
// checks its own entry against that gate before writing it.
const MAX_ENTRY_CHARS = 280;

function entryIsValid(text: string): boolean {
  return text.trim().length > 0 && text.length <= MAX_ENTRY_CHARS;
}

function writeEntry(outDir: string): void {
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  const text = entryIsValid(ENTRY) ? ENTRY : ENTRY.slice(0, MAX_ENTRY_CHARS);
  writeFileSync(outPath, text, "utf8");
  chmodSync(outPath, 0o644);
  console.error(`wrote ${text.length} chars to ${outPath}`);
}

function main(): void {
  try {
    const outDir =
      process.env.MAKEFUN_OUTPUT_DIR || join(process.cwd(), "output");
    writeEntry(outDir);
  } catch {
    try {
      writeEntry(join(process.cwd(), "output"));
    } catch {
      // Best effort only: still exit 0 so a partial failure is not fatal.
    }
  }
}

main();
