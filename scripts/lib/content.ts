import { readFileSync } from 'node:fs';

export interface Meta { title: string; handle: string; template_suffix?: string; seo_description?: string; summary?: string; author?: string }
export function parseContent(file: string): { meta: Meta; body: string } {
  const text = readFileSync(file, 'utf8');
  const m = text.match(/^<!--meta (\{.*\}) -->\n([\s\S]*)$/);
  if (!m) throw new Error(`${file} is missing its <!--meta {...} --> first line.`);
  return { meta: JSON.parse(m[1]) as Meta, body: m[2].trim() };
}

