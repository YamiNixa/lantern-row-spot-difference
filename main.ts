// Lantern Row hand-in program (Node 22, standard library only).
// Copies this repo's game/ and screenshots/ beside the output dossier.
// Source paths resolve from this file's own folder, never the working
// directory, so the grader may launch it from anywhere. The output folder
// is left in place (never wiped) and the copied tree is made readable:
// directories 0755, files 0644, so a read-only source tree still hands in
// cleanly and repeat runs produce identical bytes.
import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function makeReadable(target) {
  const info = statSync(target);
  if (info.isDirectory()) {
    chmodSync(target, 0o755);
    for (const name of readdirSync(target)) makeReadable(join(target, name));
  } else if (info.isFile()) {
    chmodSync(target, 0o644);
  }
}

mkdirSync(outputDir, { recursive: true });
for (const part of ['game', 'screenshots']) {
  const from = join(repoRoot, part);
  if (!existsSync(from)) continue;
  const to = join(outputDir, part);
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
  makeReadable(to);
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
chmodSync(join(outputDir, 'dossier.json'), 0o644);
console.log('dossier.json written to ' + outputDir);
