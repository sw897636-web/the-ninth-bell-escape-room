// main.ts — hands The Ninth Bell in: copies game/ and screenshots/ from
// this repository to the output directory and writes dossier.json with
// buildDossier from the kit's vendor/makefun-game.ts, unchanged.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// The bounty's caps: dossier text at most 160 KiB, at most 4 screenshots
// of at most 256 KiB each, game/ at most 993 entries and 48 MiB.
const CAPS = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000
};

function copyEntryTree(name: string): void {
  const from = join(repoRoot, name);
  const to = join(outputDir, name);
  rmSync(to, { recursive: true, force: true });
  cpSync(from, to, { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyEntryTree("game");
copyEntryTree("screenshots");

const dossier = buildDossier(outputDir, CAPS);
if (dossier.length > 1_572_864) {
  throw new Error(`dossier.json is ${dossier.length} bytes, over the 1.5 MiB gate`);
}
writeFileSync(join(outputDir, "dossier.json"), dossier);
console.log(`The Ninth Bell handed in: game/, screenshots/ and dossier.json (${dossier.length} bytes) in ${outputDir}`);
