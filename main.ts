// EMBERLEX — hand-in program (Node 22, standard library only).
//
// The game itself is the static site in game/ (open game/index.html in a desktop browser,
// offline; ES modules, no dependencies, no network). This program hands it in: it copies
// game/ and screenshots/ into the output directory and writes dossier.json there with the
// vendored make.fun library, so the judge reads exactly the files in this repository.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The output directory is a mounted volume on the grader: it is created if missing and its
// contents are cleared, but the directory itself is never deleted.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Create the output directory, then clear only what is inside it (never the directory
// itself), so a re-run cannot leave stale files behind to change the dossier.
mkdirSync(out, { recursive: true });
for (const entry of readdirSync(out)) {
  rmSync(join(out, entry), { recursive: true, force: true });
}

cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The caps the scorer enforces (the kit's reference/gate.json): the dossier's source text,
// at most 4 screenshots of at most 256 KiB each, and the game tree's file count and bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; say plainly what it refused and exit nonzero.
  // A local run is where this is read — the grader keeps a run's output from the entrant.
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
