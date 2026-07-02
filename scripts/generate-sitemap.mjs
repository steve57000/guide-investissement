import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const root = process.cwd();
const site = 'https://steve57000.github.io';
const base = '/guide-investissement/';
const source = fs.readFileSync(path.join(root, 'src/data/sitePages.ts'), 'utf8');
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
const sandbox = { exports: {}, module: { exports: {} }, require };
vm.runInNewContext(js, sandbox, { filename: 'src/data/sitePages.ts' });
const { sitePages } = { ...sandbox.module.exports, ...sandbox.exports };
const urls = sitePages.map((page) => new URL(`${base}${page.href}`.replace(/([^:])\/+/g, '$1/'), site).toString().replace(/(?<!:)\/$/, '/') );
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((loc) => `  <url><loc>${loc}</loc></url>`).join('\n')}\n</urlset>\n`;
fs.writeFileSync(path.join(root, 'public/sitemap.xml'), xml);
console.log(`Sitemap généré: ${urls.length} URLs`);
