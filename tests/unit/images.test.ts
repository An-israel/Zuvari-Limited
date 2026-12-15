import { describe, expect, it } from 'vitest';
import { chunk, draftAlt, fitWithin, imageFileName, parseImageName, BATCH_SIZE } from '../../scripts/lib/images';

describe('image helpers', () => {
  it('names files sku-position.jpg', () => {
    expect(imageFileName('BOX 001', 2)).toBe('box-001-2.jpg');
    expect(imageFileName(' EX/BOX_1 ', 1)).toBe('ex-box-1-1.jpg');
  });
  it('refuses an empty SKU', () => expect(() => imageFileName('  ', 1)).toThrow());
  it('parses names back', () => {
    expect(parseImageName('box-001-2.jpg')).toEqual({ sku: 'box-001', position: 2 });
    expect(parseImageName('photo.jpg')).toBeNull();
  });
  it('fits within 2048px without enlarging', () => {
    expect(fitWithin(4096, 2048)).toEqual({ width: 2048, height: 1024 });
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 });
  });
  it('drafts alt text', () => expect(draftAlt('Box', 1)).toBe('Box, main view'));
  it('chunks into limited batches', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(BATCH_SIZE).toBeGreaterThan(0);
  });
});
