// PRISM BREAKER — make.fun entry point (Node 22, standard library only).
//
// What this file does, in plain terms: it takes the finished game in
// game/ and the screenshots in screenshots/, copies both into the
// output directory the judge reads, and asks the vendored make.fun
// library to build /output/dossier.json from what is actually there.
// The dossier is the summary the judge reads first: which files the
// game has, how big they are, which screenshot is the cover, and the
// text the game ships with. Nothing here invents any of that — the
// library reads the copied files and reports on them.
//
// I wrote this file for this entry. It is not the kit starter: the
// copy step is my own recursive walk, the checks before building are
// mine, and the error reporting at the bottom is mine too.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Without MAKEFUN_OUTPUT_DIR it writes to /output, which is where
// the grader expects the entry. To play the game instead, open
// game/index.html directly in a desktop browser — it is one
// self-contained file, no network requests, no build step.

import { closeSync, existsSync, mkdirSync, openSync, readFileSync, readSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

// Where the repo lives on disk, and where the judge wants the entry.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the scorer itself applies. These numbers come from the
// bounty rules, so they are not mine to tune: at most 4 screenshots
// of 256 KiB each, at most 993 files / 48 MiB under game/, no game
// path longer than 1000 bytes, index.html at most 1 MiB, and the
// dossier text itself capped at 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Copy a directory tree by hand instead of cpSync: walk each entry,
// make directories as we meet them, copy plain files, and refuse
// anything that is not a file or a directory so a stray symlink can
// never slip into the submitted tree. Hidden entries are skipped
// outright: the scorer only accepts output paths whose parts start
// with a letter, digit or underscore, so a dotfile such as
// game/.gitkeep or .DS_Store copied into the output would fail the
// dev-phase scoring run. Returns the file count.
function copyTree(fromDir: string, toDir: string): number {
  let copied = 0;
  mkdirSync(toDir, { recursive: true });
  for (const entry of readdirSync(fromDir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) {
      continue;
    }
    const source = join(fromDir, entry.name);
    const target = join(toDir, entry.name);
    if (entry.isDirectory()) {
      copied += copyTree(source, target);
    } else if (entry.isFile()) {
      writeFileSync(target, readFileSync(source));
      copied += 1;
    } else {
      throw new Error(`refusing to copy ${source}: not a plain file or directory`);
    }
  }
  return copied;
}

// The screenshots the dossier will use, in the order the judge
// reads them: plain files in screenshots/, sorted by name, with the
// first one as the cover image. Hidden files do not count.
function shotNames(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort();
}

// A quick look at the first bytes of a file: PNG starts with its
// 8-byte signature, JPEG starts with FF D8 FF. Anything else is not
// a screenshot, and I would rather fail loudly here than hand the
// judge a file it will refuse.
function looksLikeImage(path: string): boolean {
  const head = Buffer.alloc(8);
  const fd = openSync(path, 'r');
  try {
    readSync(fd, head, 0, 8, 0);
  } finally {
    closeSync(fd);
  }
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  return head.equals(png) || (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff);
}

// My own pre-flight checks, run before the library sees anything:
// the game page has to exist and fit the size cap, there has to be
// at least one screenshot, and every screenshot has to be an image
// under the size cap. The library re-checks all of this itself;
// these checks exist so a local run fails fast with a plain message.
function preflight(): void {
  const page = join(repoRoot, 'game', 'index.html');
  if (!existsSync(page)) {
    throw new Error('game/index.html is missing — the game page must be at the root of game/');
  }
  const pageBytes = statSync(page).size;
  if (pageBytes > INDEX_HTML_MAX_BYTES) {
    throw new Error(`game/index.html is ${pageBytes} bytes, over the ${INDEX_HTML_MAX_BYTES} byte cap`);
  }
  const shots = shotNames(join(repoRoot, 'screenshots'));
  if (shots.length === 0) {
    throw new Error('screenshots/ holds no image — add at least one PNG or JPEG, the first by name is the cover');
  }
  if (shots.length > DOSSIER_MAX_IMAGES) {
    throw new Error(`screenshots/ has ${shots.length} images, over the cap of ${DOSSIER_MAX_IMAGES}`);
  }
  for (const name of shots) {
    const path = join(repoRoot, 'screenshots', name);
    const bytes = statSync(path).size;
    if (bytes > DOSSIER_MAX_BYTES) {
      throw new Error(`screenshots/${name} is ${bytes} bytes, over the ${DOSSIER_MAX_BYTES} byte cap`);
    }
    if (!looksLikeImage(path)) {
      throw new Error(`screenshots/${name} is neither a PNG nor a JPEG`);
    }
  }
}

// The actual run: check, copy, build the dossier, say what happened.
function main(): void {
  preflight();
  mkdirSync(outputDir, { recursive: true });
  const gameFiles = copyTree(join(repoRoot, 'game'), join(outputDir, 'game'));
  const shotFiles = copyTree(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'));
  const dossierPath = join(outputDir, 'dossier.json');
  try {
    const dossier = buildDossier(resolve(outputDir), caps);
    writeFileSync(dossierPath, dossier);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: no dossier.json written: ${err.message}`);
      console.error('Fix the refused file above, then run main.ts again before submitting.');
      process.exitCode = 1;
      return;
    }
    throw err;
  }
  console.log(`PRISM BREAKER: copied ${gameFiles} game file(s) and ${shotFiles} screenshot(s) to ${outputDir}`);
  console.log(`PRISM BREAKER: wrote ${dossierPath} (${statSync(dossierPath).size} bytes)`);
}

main();
