// REEF RIDER — the hand-in for best-arcade-game-20261201-2000.
// What this file does, in order: find game/ and screenshots/ next to itself
// (never by relative path — the grader runs this from cwd /), copy both trees
// into the output directory, then ask the vendored make.fun library to build
// the dossier the judge reads. The dossier bytes go straight to disk with
// writeFileSync (buildDossier returns a Uint8Array; stringifying it would
// corrupt it), and the file is chmodded 0644 afterwards because the mode
// flag on writeFileSync is still masked by the process umask.
//
// Run locally the way the grader runs it:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, cpSync, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

// Where this file lives — the anchor for every other path.
const here = fileURLToPath(new URL('.', import.meta.url));
const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps, copied from the kit's reference gate: text is capped,
// and the rest refuse entries the scorer would refuse anyway.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
if (!existsSync(gameDir)) fail('game/ is missing next to main.ts');
cpSync(gameDir, join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(shotsDir)) cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });

let dossier: Uint8Array;
try {
  dossier = buildDossier(outDir, caps);
} catch (err) {
  fail(`no dossier.json written: ${err instanceof Error ? err.message : String(err)}`);
}

const dossierPath = join(outDir, 'dossier.json');
writeFileSync(dossierPath, dossier);
chmodSync(dossierPath, 0o644);
console.log(`dossier.json: ${dossier.length} bytes, mode ${statSync(dossierPath).mode.toString(8).slice(-3)}`);
