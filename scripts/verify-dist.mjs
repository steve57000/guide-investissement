import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dist = path.join(root, 'dist');
const basePath = '/guide-investissement/';
const failures = [];

const walk = (directory) => fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
  const fullPath = path.join(directory, entry.name);
  return entry.isDirectory() ? walk(fullPath) : [fullPath];
});

const fail = (message) => failures.push(message);

if (!fs.existsSync(dist)) {
  console.error('❌ Build absent : exécuter npm run build avant verify:dist.');
  process.exit(1);
}

const files = walk(dist);
const htmlFiles = files.filter((file) => file.endsWith('.html'));
const redirects = new Set(['portefeuille-steve/index.html']);

for (const file of htmlFiles) {
  const relative = path.relative(dist, file).replaceAll(path.sep, '/');
  const html = fs.readFileSync(file, 'utf8');

  if (redirects.has(relative)) {
    if (!/http-equiv="refresh"/.test(html) || !/name="robots" content="noindex"/.test(html)) {
      fail(`Redirection statique incomplète : ${relative}.`);
    }
    continue;
  }

  const h1Count = (html.match(/<h1\b/g) ?? []).length;
  if (h1Count !== 1) fail(`HTML: ${relative} contient ${h1Count} h1 au lieu d’un.`);
  if (!/<html lang="fr">/.test(html)) fail(`HTML: langue française absente dans ${relative}.`);
  if (!/<meta name="description" content="[^"]+"/.test(html)) fail(`SEO: description absente dans ${relative}.`);
  if (!/<link rel="canonical" href="https:\/\/steve57000\.github\.io\/guide-investissement\/[^"]*"/.test(html)) fail(`SEO: canonical invalide dans ${relative}.`);
  if (!/class="skip-link" href="#main-content"/.test(html) || !/<main[^>]+id="main-content"/.test(html)) fail(`Accessibilité: lien d’évitement incomplet dans ${relative}.`);

  for (const match of html.matchAll(/(?:href|src)="(\/guide-investissement\/[^"#?]*)/g)) {
    const publicPath = match[1];
    const relativeTarget = publicPath.slice(basePath.length);
    if (!relativeTarget) continue;
    const directTarget = path.join(dist, relativeTarget);
    const pageTarget = path.join(directTarget, 'index.html');
    if (!fs.existsSync(directTarget) && !fs.existsSync(pageTarget)) {
      fail(`Lien interne cassé dans ${relative} : ${publicPath}.`);
    }
  }
}

const sitemapPath = path.join(dist, 'sitemap.xml');
if (!fs.existsSync(sitemapPath)) fail('SEO: sitemap.xml absent du build.');
else {
  const sitemap = fs.readFileSync(sitemapPath, 'utf8');
  const urlCount = (sitemap.match(/<url>/g) ?? []).length;
  if (urlCount !== 34) fail(`SEO: le sitemap contient ${urlCount} URL au lieu de 34.`);
}

if (failures.length > 0) {
  console.error(`❌ Vérification du build échouée (${failures.length}) :`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(`✅ Build vérifié : ${htmlFiles.length - redirects.size} pages publiques, ${redirects.size} redirection et aucun lien interne cassé.`);
