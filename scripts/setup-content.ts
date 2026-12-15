/**
 * Create the pages in content/pages and the starter blog posts in content/blog.
 * Existing pages are never overwritten unless you pass --overwrite, so edits made in the admin are safe.
 *   npm run setup:content -- --apply [--overwrite] [--unpublished]
 */
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { getConfig, parseArgs } from './lib/config.js';
import { createLogger } from './lib/logger.js';
import { ShopifyClient } from './lib/shopify.js';
import { pageIdByHandle } from './lib/setup.js';
import { parseContent } from './lib/content.js';

const log = createLogger('setup-content');
const { flags } = parseArgs();
const apply = flags.has('apply');
const overwrite = flags.has('overwrite');
const published = !flags.has('unpublished');
const client = new ShopifyClient(getConfig(), log);

for (const f of readdirSync('content/pages').filter((x) => x.endsWith('.html')).sort()) {
  const { meta, body } = parseContent(join('content/pages', f));
  const id = await pageIdByHandle(client, meta.handle);
  if (id && !overwrite) { log.info(`Page ${meta.handle} exists. Skipping (use --overwrite to replace).`); continue; }
  if (!apply) { log.info(`[dry run] would ${id ? 'update' : 'create'} page ${meta.handle}`); continue; }
  const page = { title: meta.title, handle: meta.handle, body, isPublished: published, templateSuffix: meta.template_suffix || null };
  const res = id
    ? await client.graphql<any>(`mutation($id: ID!, $page: PageUpdateInput!) { pageUpdate(id: $id, page: $page) { userErrors { field message } } }`, { id, page })
    : await client.graphql<any>(`mutation($page: PageCreateInput!) { pageCreate(page: $page) { userErrors { field message } } }`, { page });
  ShopifyClient.assertNoUserErrors(`page ${meta.handle}`, (res.pageCreate ?? res.pageUpdate).userErrors);
  log.info(`${id ? 'Updated' : 'Created'} page ${meta.handle}`);
}

// Blog "news" and 3 starter articles (always created as unpublished drafts: they are [FOR APPROVAL])
const blogs = await client.graphql<{ blogs: { nodes: { id: string; handle: string }[] } }>(`{ blogs(first: 20) { nodes { id handle } } }`);
let blogId = blogs.blogs.nodes.find((b) => b.handle === 'news')?.id;
if (!blogId && apply) {
  const r = await client.graphql<any>(`mutation($blog: BlogCreateInput!) { blogCreate(blog: $blog) { blog { id } userErrors { field message } } }`, { blog: { title: 'News', handle: 'news' } });
  ShopifyClient.assertNoUserErrors('blog', r.blogCreate.userErrors);
  blogId = r.blogCreate.blog.id;
  log.info('Created blog "News".');
}
for (const f of readdirSync('content/blog').filter((x) => x.endsWith('.html')).sort()) {
  const { meta, body } = parseContent(join('content/blog', f));
  if (!blogId) { log.info(`[dry run] would create draft article ${meta.handle}`); continue; }
  const exists = await client.graphql<{ articles: { nodes: { handle: string }[] } }>(`query($q: String!) { articles(first: 5, query: $q) { nodes { handle } } }`, { q: `handle:${meta.handle}` });
  if (exists.articles.nodes.some((a) => a.handle === meta.handle)) { log.info(`Article ${meta.handle} exists. Skipping.`); continue; }
  if (!apply) { log.info(`[dry run] would create draft article ${meta.handle}`); continue; }
  const r = await client.graphql<any>(`mutation($article: ArticleCreateInput!) { articleCreate(article: $article) { userErrors { field message } } }`,
    { article: { blogId, title: meta.title, handle: meta.handle, body, summary: meta.summary, author: { name: meta.author ?? 'ZUVGO' }, isPublished: false } });
  ShopifyClient.assertNoUserErrors(`article ${meta.handle}`, r.articleCreate.userErrors);
  log.info(`Created draft article ${meta.handle} (publish it in the admin after approving).`);
}
log.info(apply ? 'Done.' : 'Dry run only. Re-run with --apply to make changes.');
