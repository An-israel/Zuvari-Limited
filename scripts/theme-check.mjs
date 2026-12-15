// Runs Shopify Theme Check over the theme files and fails on any ERROR. Used locally and in CI.
import { themeCheckRun } from '@shopify/theme-check-node';
const root = process.cwd();
const { offenses } = await themeCheckRun(root, undefined, () => {});
const names = ['ERROR', 'WARNING', 'INFO'];
for (const o of offenses) console.log(`${names[o.severity]} ${o.check} ${o.uri.replace(`file://${root}/`, '')}:${o.start.line + 1} ${o.message}`);
const errors = offenses.filter((o) => o.severity === 0).length;
console.log(`Theme Check: ${errors} error(s), ${offenses.length - errors} other offense(s).`);
process.exit(errors ? 1 : 0);
