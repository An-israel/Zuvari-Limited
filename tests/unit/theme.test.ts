import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const read = (p: string): string => readFileSync(p, 'utf8');
const json = (p: string): any => JSON.parse(read(p));
const list = (d: string, ext: string): string[] => readdirSync(d).filter((f) => f.endsWith(ext));

describe('theme structure (no store needed)', () => {
  it('every template references sections that exist', () => {
    for (const f of list('templates', '.json')) {
      for (const [id, s] of Object.entries<any>(json(`templates/${f}`).sections)) {
        expect(existsSync(`sections/${s.type}.liquid`), `${f}: section "${id}" type "${s.type}"`).toBe(true);
      }
    }
  });
  it('section groups reference sections that exist', () => {
    for (const f of ['header-group', 'footer-group']) {
      for (const s of Object.values<any>(json(`sections/${f}.json`).sections)) expect(existsSync(`sections/${s.type}.liquid`)).toBe(true);
    }
  });
  it('every rendered snippet exists', () => {
    for (const dir of ['sections', 'snippets', 'layout']) {
      for (const f of list(dir, '.liquid')) {
        for (const m of read(`${dir}/${f}`).matchAll(/\{%-?\s*render\s+'([\w-]+)'/g)) expect(existsSync(`snippets/${m[1]}.liquid`), `${dir}/${f} renders ${m[1]}`).toBe(true);
      }
    }
  });
  it('every asset referenced by asset_url exists', () => {
    for (const dir of ['sections', 'snippets', 'layout']) {
      for (const f of list(dir, '.liquid')) {
        for (const m of read(`${dir}/${f}`).matchAll(/'([\w.-]+\.(?:css|js|woff2|svg|png|jpg))'\s*\|\s*asset_url/g)) expect(existsSync(`assets/${m[1]}`), `${dir}/${f} uses ${m[1]}`).toBe(true);
      }
    }
  });
  it('settings schema is valid and every settings.* used in Liquid is defined', () => {
    const schema = json('config/settings_schema.json') as any[];
    const ids = new Set<string>();
    for (const g of schema) for (const s of g.settings ?? []) if (s.id) ids.add(s.id);
    for (const dir of ['sections', 'snippets', 'layout']) {
      for (const f of list(dir, '.liquid')) {
        for (const m of read(`${dir}/${f}`).matchAll(/(?<![.\w])settings\.([a-z_0-9]+)/g)) expect(ids.has(m[1]), `${dir}/${f} uses undefined setting ${m[1]}`).toBe(true);
      }
    }
  });
  it('honesty switches default to off', () => {
    const schema = json('config/settings_schema.json') as any[];
    const all = schema.flatMap((g) => g.settings ?? []);
    for (const id of ['reviews_enabled', 'announcement_enabled', 'trust_delivery_on', 'trust_returns_on', 'trust_secure_on', 'trust_support_on', 'trust_quality_on']) {
      const s = all.find((x) => x.id === id);
      expect(s, id).toBeDefined();
      expect(s.default, id).toBe(false);
    }
  });
  it('no analytics or tracking scripts are hard-coded in the theme', () => {
    for (const dir of ['sections', 'snippets', 'layout']) {
      for (const f of list(dir, '.liquid')) {
        expect(read(`${dir}/${f}`), f).not.toMatch(/googletagmanager|google-analytics|connect\.facebook|fbq\(|gtag\(/i);
      }
    }
  });
  it('all dynamic text output in sections is escaped (spot check of user-entered settings)', () => {
    for (const f of list('sections', '.liquid')) {
      const src = read(`sections/${f}`);
      for (const m of src.matchAll(/\{\{\s*(section|block)\.settings\.(?!.*(image|url|link|collection|blog|richtext|answer|menu))([a-z_0-9]+)\s*\}\}/g)) {
        throw new Error(`${f}: unescaped ${m[0]}`);
      }
    }
  });
});
