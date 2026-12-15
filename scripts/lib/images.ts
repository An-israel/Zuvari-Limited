/** Pure helpers for the image pipeline, kept separate so they can be unit tested. */
export function imageFileName(sku: string, position: number, ext = 'jpg'): string {
  const safe = sku.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  if (!safe) throw new Error('SKU is empty, cannot name image.');
  return `${safe}-${position}.${ext}`;
}

/** Parse "SKU-1.jpg" style names (as written by imageFileName or supplied by the owner). */
export function parseImageName(file: string): { sku: string; position: number } | null {
  const m = file.toLowerCase().match(/^(.+)-(\d+)\.(jpe?g|png|webp)$/);
  return m ? { sku: m[1], position: Number(m[2]) } : null;
}

/** Drafted alt text. Always flagged for a human to review. */
export function draftAlt(title: string, position: number): string {
  const view = position === 1 ? 'main view' : `view ${position}`;
  return `${title}, ${view}`;
}

export const MAX_EDGE = 2048;
export const BATCH_SIZE = 4; // item 44: backpressure, never process every image at once

export function fitWithin(width: number, height: number, max = MAX_EDGE): { width: number; height: number } {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

export function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}
