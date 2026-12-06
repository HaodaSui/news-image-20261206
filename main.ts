// news-image-20261206: one broadsheet front page summing up Sunday 6 December 2026.
//
// The picture lives in this repository as entry.png (1024x1024, under 1 MiB) and
// this program copies it, unchanged, to the output directory. It draws nothing and
// fetches nothing: the same input bytes always produce the same output bytes.
//
// The page is "THE WORLD TODAY", dated Sunday 6 December 2026, with twelve stories
// from the day's first reports, grouped under six headings:
//   - Lead: the Fort Hood shooter executed by firing squad, the first U.S. military
//     firing-squad execution since 1945.
//   - China: a truck fire in a Fujian expressway tunnel kills 26.
//   - Security: eight killed in the attack on the Reko Diq mine in Pakistan; the
//     Houthis threaten Riyadh and the Saudi-led coalition responds; a UK spy chief
//     puts Russian troops killed in Ukraine above 600,000.
//   - America: Trump names Mike Waltz press secretary; Nvidia's Huang says
//     "I do not recall" more than 250 times in closed-door testimony; severe
//     storms threaten Mississippi and Tennessee.
//   - Space: a Falcon 9 carries 32 Eutelsat satellites up from California.
//   - World: the Doha Forum opens; Reuters reports a Chinese satellite-based
//     missile interception test; Gukesh draws Game 8 of the World Chess Championship.
//
// Run it locally with:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const SOURCE = new URL('./entry.png', import.meta.url);
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const TARGET = join(OUT_DIR, 'entry.png');

// The picture must be a whole PNG no bigger than 1 MiB and 1024 by 1024 pixels.
// Check the file we ship before copying it, so a local run fails loudly instead
// of silently handing the gate a picture it would refuse.
const bytes = statSync(SOURCE).size;
if (bytes > 1048576) throw new Error(`entry.png is ${bytes} bytes, over the 1 MiB cap`);
const head = readFileSync(SOURCE).subarray(0, 24);
const pngMark = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
if (!pngMark.every((v, i) => head[i] === v)) throw new Error('entry.png is not a PNG');
const width = head.readUInt32BE(16);
const height = head.readUInt32BE(20);
if (width > 1024 || height > 1024) throw new Error(`entry.png is ${width}x${height}, over 1024x1024`);

if (!existsSync(OUT_DIR)) throw new Error(`output directory ${OUT_DIR} does not exist`);
copyFileSync(SOURCE, TARGET);

// Verify the copy: the output must be byte-identical to the source, so a run that
// silently truncated or altered the picture fails here instead of reaching the gate.
const copied = readFileSync(TARGET);
const original = readFileSync(SOURCE);
if (!copied.equals(original)) throw new Error('copied entry.png differs from the source');
console.log(`copied entry.png (${bytes} bytes, ${width}x${height}) to ${TARGET}`);
