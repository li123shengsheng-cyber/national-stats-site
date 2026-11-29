// main.ts — hands the ChinaStat Atlas entry in (Node 22, standard library only).
//
// The site itself is plain static files under app/ (index.html + modules +
// CSS, no build step, nothing fetched from the network). This program copies
// app/ and screenshots/ beside this file into the output directory
// (MAKEFUN_OUTPUT_DIR, or /output in the grader) and writes
// /output/dossier.json with buildDossier from the vendored make.fun library.
// vendor/makefun-frontend.ts is the kit's copy, unchanged: the scorer rebuilds
// the dossier with its own copy and requires the two to match byte for byte.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  APP_PATH_MAX_BYTES,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  INDEX_HTML_MAX_BYTES,
  buildDossier,
  type DossierCaps,
} from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps the scorer enforces: app/ at most 993 entries / 16 MiB, index.html at
// most 1 MiB, at most 4 screenshots of at most 256 KiB each, dossier text at
// most 160 KiB. We refuse early with a readable report instead of handing in
// an entry the gate would reject.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function isDir(path: string): boolean {
  try {
    return lstatSync(path).isDirectory();
  } catch {
    return false;
  }
}

function readDir(path: string, shown: string, problems: string[]) {
  try {
    return readdirSync(path, { withFileTypes: true });
  } catch {
    problems.push(`dossier: ${shown} cannot be read`);
    return [];
  }
}

// Walk app/ the way buildDossier does and list every cap it would hit, so a
// failed local run explains itself instead of stopping at the first refusal.
function findProblems(dir: string, caps: DossierCaps): string[] {
  const problems: string[] = [];
  const num = (v: number): string => v.toLocaleString('en-US');

  const appDir = join(dir, 'app');
  if (!isDir(appDir)) {
    problems.push('dossier: app/ is missing or not a directory');
  } else {
    const files: { path: string; bytes: number }[] = [];
    let entries = 0;
    const pending = [''];
    while (pending.length > 0) {
      const rel = pending.pop()!;
      const shown = rel === '' ? 'app/' : `app/${rel}/`;
      for (const entry of readDir(rel === '' ? appDir : join(appDir, rel), shown, problems)) {
        const relPath = rel === '' ? entry.name : `${rel}/${entry.name}`;
        if (Buffer.byteLength(relPath) > (caps.app_path_max_bytes ?? APP_PATH_MAX_BYTES)) {
          problems.push(`dossier cap: app/${relPath} is a path of ${num(Buffer.byteLength(relPath))} bytes (max ${num(caps.app_path_max_bytes ?? APP_PATH_MAX_BYTES)})`);
        }
        entries += 1;
        const st = lstatSync(join(appDir, relPath));
        if (st.isDirectory()) pending.push(relPath);
        else if (st.isFile()) files.push({ path: relPath, bytes: st.size });
        else problems.push(`dossier: app/${relPath} is a symbolic link or special file`);
      }
    }
    if (entries > (caps.app_max_files ?? Infinity)) {
      problems.push(`dossier cap: app/ has ${num(entries)} files and directories (max ${num(caps.app_max_files!)})`);
    }
    const total = files.reduce((sum, f) => sum + f.bytes, 0);
    if (total > (caps.app_max_bytes ?? Infinity)) {
      const biggest = [...files].sort((a, b) => b.bytes - a.bytes).slice(0, 3)
        .map((f) => `app/${f.path} (${num(f.bytes)} bytes)`);
      problems.push(`dossier cap: app/'s files come to ${num(total)} bytes (max ${num(caps.app_max_bytes!)}); the largest: ${biggest.join(', ')}`);
    }
    const index = files.find((f) => f.path === 'index.html');
    if (!index) problems.push('dossier: app/index.html is missing');
    else if (index.bytes > INDEX_HTML_MAX_BYTES) problems.push(`dossier cap: app/index.html is ${num(index.bytes)} bytes (max ${num(INDEX_HTML_MAX_BYTES)})`);
  }

  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!isDir(shotsDir)) {
    problems.push('dossier: screenshots/ is missing or not a directory');
  } else {
    const shots = readDir(shotsDir, 'screenshots/', problems)
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) problems.push('dossier: screenshots/ holds no image');
    if (shots.length > maxShots) problems.push(`dossier cap: screenshots/ has ${num(shots.length)} files (max ${num(maxShots)}): ${shots.join(', ')}`);
    const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of shots) {
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        problems.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
      }
      const path = join(shotsDir, name);
      if (lstatSync(path).size > maxShotBytes) {
        problems.push(`dossier cap: screenshots/${name} is ${num(lstatSync(path).size)} bytes (max ${num(maxShotBytes)})`);
      }
      const head = Buffer.alloc(8);
      const fd = openSync(path, 'r');
      try {
        readSync(fd, head, 0, 8, 0);
      } finally {
        closeSync(fd);
      }
      if (!head.equals(pngMagic) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
        problems.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG`);
      }
    }
  }
  return problems;
}

mkdirSync(outDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outDir, 'app'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  console.log(`ChinaStat Atlas handed in: ${outDir} (app/, screenshots/, dossier.json)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const problems = findProblems(outDir, caps);
  const lines = problems.length === 0
    ? [`main.ts: no dossier.json written: ${err.message}`]
    : [
        `main.ts: no dossier.json written: buildDossier refuses this entry (${problems.length} ${problems.length === 1 ? 'reason' : 'reasons'}):`,
        ...problems.map((p) => `  ${p}`),
        `(buildDossier stopped at the first it met: ${err.message})`,
      ];
  console.error(lines.join('\n'));
  process.exitCode = 1;
}
