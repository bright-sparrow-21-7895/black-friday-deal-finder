// Doorbreaker — Black Friday deal finder: the hand-in program (Node 22, standard library only).
//
// The site itself is this directory's app/ folder: plain static files (index.html, style.css,
// finder.js and the checked deals in deals.js) that a browser opens with no build step and no
// network request — every price it shows was read at its store or in a named deals source on
// 27 November 2026 and is data in its own files. This program copies app/ and screenshots/ to
// /output and writes /output/dossier.json with buildDossier from vendor/makefun-frontend.ts,
// the summary the judge reads (the screenshots, the first load's files and bytes, the source).
// vendor/makefun-frontend.ts is the kit's copy, unchanged: the scorer rebuilds the dossier with
// its own copy and compares the two byte for byte.
//
// Serve the site locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's caps, mirrored so a local run refuses what the scorer would refuse: at most 4
// screenshots of at most 256 KiB each, at most 993 files and directories and 16 MiB in app/.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
