import { appendFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

export interface Logger {
  info(msg: string): void;
  warn(msg: string): void;
  error(msg: string): void;
  file: string;
}

/** Every script writes a timestamped log file under logs/ (infrastructure item 59). */
export function createLogger(script: string, dir = 'logs'): Logger {
  mkdirSync(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const file = join(dir, `${script}-${stamp}.log`);
  const write = (level: string, msg: string): void => {
    const line = `${new Date().toISOString()} ${level.padEnd(5)} ${msg}`;
    appendFileSync(file, line + '\n');
    (level === 'ERROR' ? console.error : console.log)(line);
  };
  return { info: (m) => write('INFO', m), warn: (m) => write('WARN', m), error: (m) => write('ERROR', m), file };
}
