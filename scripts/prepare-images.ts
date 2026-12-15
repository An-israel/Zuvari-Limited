/**
 * Prepare product photos: auto-orient, square the main image on white, max 2048px, compress,
 * and rename to sku-1.jpg style. Processes in small batches.
 *   npm run products:images -- --dir photos/raw --out photos/ready
 * Name each raw photo with the SKU, then a space or underscore, then anything:
 * "BOX-001 front.jpg", "BOX-001 in use.jpg", "BOX-001_scale.jpg". Photos are numbered in alphabetical order.
 */
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';
import sharp from 'sharp';
import { parseArgs } from './lib/config.js';
import { createLogger } from './lib/logger.js';
import { BATCH_SIZE, MAX_EDGE, chunk, draftAlt, imageFileName } from './lib/images.js';

const log = createLogger('prepare-images');
const { values } = parseArgs();
const inDir = values.dir ?? 'photos/raw';
const outDir = values.out ?? 'photos/ready';
mkdirSync(outDir, { recursive: true });

const files = readdirSync(inDir).filter((f) => /\.(jpe?g|png|webp|heic)$/i.test(f)).sort();
const bySku = new Map<string, string[]>();
for (const f of files) {
  const base = f.slice(0, f.length - extname(f).length);
  const sku = base.split(/[\s_]+/)[0]; // SKU is everything before the first space or underscore
  bySku.set(sku, [...(bySku.get(sku) ?? []), f]);
}

const altRows: string[] = ['file,draft_alt_text,needs_review'];
let done = 0;
let failed = 0;

for (const batch of chunk([...bySku.entries()], BATCH_SIZE)) {
  await Promise.all(batch.map(async ([sku, list]) => {
    for (const [i, f] of list.entries()) {
      const position = i + 1;
      const name = imageFileName(sku, position);
      try {
        let img = sharp(join(inDir, f)).rotate(); // auto-orient from EXIF
        const meta = await img.metadata();
        if (position === 1) {
          // Square main image on white so cards line up
          const edge = Math.min(MAX_EDGE, Math.max(meta.width ?? MAX_EDGE, meta.height ?? MAX_EDGE));
          img = img.resize(edge, edge, { fit: 'contain', background: '#ffffff' });
        } else {
          img = img.resize(MAX_EDGE, MAX_EDGE, { fit: 'inside', withoutEnlargement: true });
        }
        await img.flatten({ background: '#ffffff' }).jpeg({ quality: 82, mozjpeg: true }).toFile(join(outDir, name));
        altRows.push(`${name},"${draftAlt(sku.toUpperCase(), position)}",YES`);
        done++;
      } catch (err) {
        failed++;
        log.error(`Could not process ${f}: ${(err as Error).message}`);
      }
    }
  }));
  log.info(`Processed ${done} image(s) so far.`);
}
writeFileSync(join(outDir, 'alt-text-to-review.csv'), altRows.join('\n') + '\n');
log.info(`Finished. ${done} image(s) written to ${outDir}, ${failed} failed. Replace the draft alt text with a real description of each photo before importing.`);
process.exit(failed ? 1 : 0);
