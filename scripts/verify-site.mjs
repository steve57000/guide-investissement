import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const root = process.cwd();
const errors = [];
const warnings = [];

const fromRoot = (...parts) => path.join(root, ...parts);
const rel = (file) => path.relative(root, file).replaceAll(path.sep, '/');
const fail = (message) => errors.push(message);
const warn = (message) => warnings.push(message);

function read(file) {
  return fs.readFileSync(fromRoot(file), 'utf8');
}

function loadTs(file, names) {
  const filename = fromRoot(file);
  const source = fs.readFileSync(filename, 'utf8');
  const js = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
    fileName: filename,
  }).outputText;
  const sandbox = { exports: {}, module: { exports: {} }, require };
  vm.runInNewContext(js, sandbox, { filename });
  const exported = { ...sandbox.module.exports, ...sandbox.exports };
  return Object.fromEntries(names.map((name) => [name, exported[name]]));
}

function duplicates(items) {
  const seen = new Set();
  const dupes = new Set();
  for (const item of items) {
    if (seen.has(item)) dupes.add(item);
    seen.add(item);
  }
  return [...dupes];
}

function assertNonEmpty(value, message) {
  if (typeof value !== 'string' || value.trim() === '') fail(message);
}

const { mainNav, understandSections, footerLinks } = loadTs('src/data/navigation.ts', ['mainNav', 'understandSections', 'footerLinks']);
const { sitePages } = loadTs('src/data/sitePages.ts', ['sitePages']);
const { sources } = loadTs('src/data/sources.ts', ['sources']);
const glossaryDataPath = fromRoot('src/data/glossary.ts');
const glossaryTerms = fs.existsSync(glossaryDataPath) ? loadTs('src/data/glossary.ts', ['glossaryTerms']).glossaryTerms : null;
const { claims } = loadTs('src/data/claims.ts', ['claims']);
const { allocations } = loadTs('src/data/allocations.ts', ['allocations']);
const { calculateCompoundProjection, annualRateToMonthlyRate } = loadTs('src/utils/compound.ts', ['calculateCompoundProjection', 'annualRateToMonthlyRate']);
const { platforms } = loadTs('src/data/platforms.ts', ['platforms']);
const etfDataPath = fromRoot('src/data/etfs.ts');
const etfs = fs.existsSync(etfDataPath) ? loadTs('src/data/etfs.ts', ['etfs']).etfs : null;
const analyticsEventsPath = fromRoot('src/data/analyticsEvents.ts');
const analyticsEvents = fs.existsSync(analyticsEventsPath) ? loadTs('src/data/analyticsEvents.ts', ['analyticsEvents']).analyticsEvents : null;

const pageHrefs = new Set(sitePages.map((page) => page.href));

function verifyNavigation() {
  const navLinks = [...mainNav, ...understandSections.flatMap((section) => section.links), ...footerLinks];
  for (const [href, label] of navLinks) {
    if (!pageHrefs.has(href)) fail(`Navigation: le lien "${href}" n'existe pas dans src/data/sitePages.ts.`);
    assertNonEmpty(label, `Navigation: le lien "${href}" a un label vide.`);
  }

  for (const href of duplicates(mainNav.map(([href]) => href))) fail(`Navigation: href dupliqué dans mainNav: "${href}".`);
  for (const href of duplicates(understandSections.flatMap((section) => section.links.map(([href]) => href)))) fail(`Navigation: href dupliqué dans understandSections: "${href}".`);
  for (const href of duplicates(footerLinks.map(([href]) => href))) fail(`Navigation: href dupliqué dans footerLinks: "${href}".`);
  for (const [href] of footerLinks) {
    if (!pageHrefs.has(href)) fail(`Footer: le lien "${href}" n'existe pas dans src/data/sitePages.ts.`);
  }
  if (mainNav.length > 10) fail(`Navigation: mainNav contient ${mainNav.length} liens, limite raisonnable fixée à 10.`);
}

function verifySitePages() {
  for (const href of duplicates(sitePages.map((page) => page.href))) fail(`Pages: href dupliqué dans sitePages: "${href}".`);

  const ignoredAstroPages = new Set(['index', '[slug]', 'portefeuille-steve']);
  const directAstroPages = fs
    .readdirSync(fromRoot('src/pages'), { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.astro'))
    .map((entry) => entry.name.replace(/\.astro$/, ''))
    .filter((slug) => !ignoredAstroPages.has(slug));

  for (const slug of directAstroPages) {
    if (!pageHrefs.has(slug)) {
      fail(`Pages: fichier orphelin src/pages/${slug}.astro absent de src/data/sitePages.ts.`);
    }
  }

  const ignoredContentPages = new Set([]);
  const contentPages = walk(fromRoot('src/content/pages'))
    .filter((file) => file.endsWith('.md'))
    .map((file) => path.basename(file, '.md'))
    .filter((slug) => !ignoredContentPages.has(slug));

  for (const slug of contentPages) {
    if (!pageHrefs.has(slug)) {
      fail(`Pages: fichier orphelin src/content/pages/${slug}.md absent de src/data/sitePages.ts.`);
    }
  }

  if (!pageHrefs.has('enveloppes')) {
    fail('Pages: la page enveloppes doit être référencée dans src/data/sitePages.ts.');
  }
  if (!pageHrefs.has('profil-allocation')) {
    fail('Pages: la page profil-allocation doit être référencée dans src/data/sitePages.ts.');
  }
  if (!pageHrefs.has('glossaire')) {
    fail('Pages: la page glossaire doit être référencée dans src/data/sitePages.ts.');
  }

  for (const page of sitePages) {
    assertNonEmpty(page.title, `Pages: titre vide pour href "${page.href}".`);
    assertNonEmpty(page.description, `Pages: description vide pour "${page.href}".`);
    if (!Array.isArray(page.keywords) || page.keywords.length === 0 || page.keywords.some((keyword) => typeof keyword !== 'string' || keyword.trim() === '')) {
      fail(`Pages: keywords absents ou invalides pour "${page.href}".`);
    }

    const astroPage = page.href === '' ? fromRoot('src/pages/index.astro') : fromRoot('src/pages', `${page.href}.astro`);
    const mdPage = page.href === '' ? null : fromRoot('src/content/pages', `${page.href}.md`);
    if (!fs.existsSync(astroPage) && !(mdPage && fs.existsSync(mdPage))) {
      fail(`Pages: "${page.href || 'index'}" ne correspond à aucun fichier src/pages/*.astro ou src/content/pages/*.md.`);
    }
  }
}


function verifySeoMetadata() {
  const descriptions = new Map();
  for (const page of sitePages) {
    const label = page.href || 'index';
    if ((page.title ?? '').trim().length < 4) fail(`SEO: title trop court pour "${label}".`);
    if ((page.description ?? '').trim().length < 45) fail(`SEO: description trop courte pour "${label}".`);
    if ((page.description ?? '').trim().length > 180) warn(`SEO: description longue pour "${label}" (${page.description.length} caractères).`);
    const normalized = page.description.trim().toLowerCase();
    if (!descriptions.has(normalized)) descriptions.set(normalized, []);
    descriptions.get(normalized).push(label);
  }
  for (const [description, hrefs] of descriptions) {
    if (hrefs.length > 1) fail(`SEO: description dupliquée pour ${hrefs.join(', ')}: "${description}".`);
  }
  if (!pageHrefs.has('glossaire')) fail('SEO: glossaire absent de sitePages.');
}

function verifyDiscoverabilityFiles() {
  const robotsPath = fromRoot('public/robots.txt');
  if (!fs.existsSync(robotsPath)) fail('SEO: public/robots.txt est absent.');
  else {
    const robots = fs.readFileSync(robotsPath, 'utf8');
    if (!/User-agent:\s*\*/i.test(robots)) fail('SEO: robots.txt doit viser tous les robots.');
    if (!/Allow:\s*\//i.test(robots)) fail('SEO: robots.txt doit autoriser l’indexation.');
    if (!robots.includes('https://steve57000.github.io/guide-investissement/sitemap.xml')) fail('SEO: robots.txt doit pointer vers le sitemap GitHub Pages.');
  }

  const sitemapPath = fromRoot('public/sitemap.xml');
  const generatorPath = fromRoot('scripts/generate-sitemap.mjs');
  if (!fs.existsSync(sitemapPath) && !fs.existsSync(generatorPath)) fail('SEO: sitemap absent et aucun script de génération documenté.');
  if (fs.existsSync(sitemapPath)) {
    const sitemap = fs.readFileSync(sitemapPath, 'utf8');
    for (const page of sitePages) {
      const expected = `https://steve57000.github.io/guide-investissement/${page.href}`.replace(/\/$/, '/');
      if (!sitemap.includes(expected)) fail(`SEO: sitemap ne contient pas "${page.href || 'index'}".`);
    }
  }
}

function verifyRelatedPages() {
  const componentPath = fromRoot('src/components/RelatedPages.astro');
  if (!fs.existsSync(componentPath)) return;
  const content = fs.readFileSync(componentPath, 'utf8');
  for (const match of content.matchAll(/['"]([a-z0-9-]+)['"]/g)) {
    const href = match[1];
    if (['epargne-securite','enveloppes','profil-allocation','commencer-50','plateformes','fiscalite','glossaire','etf','frais','crypto','declaration-documents','choisir-plateforme','sources','fiabilite','simulations','objectifs','faq'].includes(href) && !pageHrefs.has(href)) {
      fail(`RelatedPages: href inconnu "${href}".`);
    }
  }
}

function verifySources() {
  const required = ['id', 'title', 'organization', 'url', 'category', 'checkedAt', 'reliabilityLevel', 'usedFor', 'refreshFrequency'];
  const allowedReliability = new Set(['officielle', 'plateforme', 'émetteur', 'pédagogique']);
  for (const id of duplicates(sources.map((source) => source.id))) fail(`Sources: id dupliqué: "${id}".`);

  for (const source of sources) {
    for (const field of required) assertNonEmpty(source[field], `Sources: champ "${field}" manquant ou vide pour "${source.id || source.title || 'source inconnue'}".`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(source.checkedAt ?? '')) fail(`Sources: checkedAt invalide pour "${source.id}": "${source.checkedAt}".`);
    if (!allowedReliability.has(source.reliabilityLevel)) fail(`Sources: reliabilityLevel invalide pour "${source.id}": "${source.reliabilityLevel}".`);
  }
}


function verifyGlossary() {
  if (!fs.existsSync(fromRoot('src/data/glossary.ts'))) fail('Glossaire: src/data/glossary.ts est absent.');
  if (!Array.isArray(glossaryTerms) || glossaryTerms.length === 0) {
    fail('Glossaire: glossaryTerms est absent, vide ou invalide.');
    return;
  }

  const sourceById = new Map(sources.map((source) => [source.id, source]));
  for (const id of duplicates(glossaryTerms.map((term) => term?.id))) fail(`Glossaire: id dupliqué: "${id}".`);

  for (const term of glossaryTerms) {
    const label = term?.id || term?.term || 'terme inconnu';
    for (const field of ['id', 'term', 'shortDefinition', 'fullDefinition', 'category']) {
      assertNonEmpty(term?.[field], `Glossaire: champ "${field}" manquant ou vide pour "${label}".`);
    }
    if (!Array.isArray(term?.relatedPages) || term.relatedPages.length === 0) fail(`Glossaire: relatedPages absent ou vide pour "${label}".`);
    for (const href of term?.relatedPages ?? []) {
      if (!pageHrefs.has(href)) fail(`Glossaire: relatedPages pointe vers une page inconnue "${href}" pour "${label}".`);
    }
    if (term?.sourceIds !== undefined) {
      if (!Array.isArray(term.sourceIds)) fail(`Glossaire: sourceIds invalide pour "${label}".`);
      for (const sourceId of term.sourceIds ?? []) {
        if (!sourceById.has(sourceId)) fail(`Glossaire: sourceId inconnu "${sourceId}" pour "${label}".`);
      }
    }
  }
}

function verifyClaims() {
  if (!fs.existsSync(fromRoot('src/data/claims.ts'))) fail('Claims: src/data/claims.ts est absent.');
  const required = ['id', 'page', 'claim', 'category', 'reliability', 'checkedAt', 'reviewFrequency'];
  const allowedReliability = new Set(['officiel', 'source plateforme', 'hypothèse pédagogique', 'simulation', 'à vérifier']);
  const sourceById = new Map(sources.map((source) => [source.id, source]));
  const sensitivePages = ['epargne-securite', 'enveloppes', 'profil-allocation', 'etf', 'crypto', 'plateformes', 'choisir-plateforme', 'fiscalite', 'declaration-documents', 'frais', 'simulations', 'portefeuille-type'];

  if (!Array.isArray(claims) || claims.length === 0) fail('Claims: le registre est vide ou invalide.');
  for (const id of duplicates((claims ?? []).map((claim) => claim.id))) fail(`Claims: id dupliqué: "${id}".`);

  for (const claim of claims ?? []) {
    const label = claim?.id || claim?.claim || 'claim inconnue';
    for (const field of required) assertNonEmpty(claim?.[field], `Claims: champ "${field}" manquant ou vide pour "${label}".`);
    if (!Array.isArray(claim?.sourceIds) || claim.sourceIds.length === 0) fail(`Claims: sourceIds absent ou vide pour "${label}".`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(claim?.checkedAt ?? '')) fail(`Claims: checkedAt invalide pour "${label}": "${claim?.checkedAt}".`);
    if (!allowedReliability.has(claim?.reliability)) fail(`Claims: reliability invalide pour "${label}": "${claim?.reliability}".`);
    if (!pageHrefs.has(claim?.page)) fail(`Claims: page inconnue "${claim?.page}" pour "${label}".`);
    for (const sourceId of claim?.sourceIds ?? []) {
      if (!sourceById.has(sourceId)) fail(`Claims: sourceId inconnu "${sourceId}" pour "${label}".`);
    }
    const claimSources = (claim?.sourceIds ?? []).map((id) => sourceById.get(id)).filter(Boolean);
    if (claim?.reliability === 'officiel' && !claimSources.some((source) => source.reliabilityLevel === 'officielle')) fail(`Claims: "${label}" officiel sans source officielle.`);
    if (claim?.reliability === 'source plateforme' && !claimSources.some((source) => source.reliabilityLevel === 'plateforme')) fail(`Claims: "${label}" plateforme sans source plateforme.`);
  }

  for (const page of sensitivePages) {
    if (!(claims ?? []).some((claim) => claim.page === page)) fail(`Claims: page sensible sans claim: "${page}".`);
  }
}

function verifyStrongForbiddenPhrases() {
  const phrases = ['rendement garanti', 'sans risque', 'meilleur placement', 'crypto obligatoire', 'performance certaine', 'aucun risque de perte'];
  const negation = /(pas|ne\s+[^.]{0,80}|jamais|aucune promesse|ne garantit|non garanti|non garanties|faux|interdit|bloquer|bloquée|éviter|sans garantie|pas de)/i;
  const files = ['src/pages', 'src/content/pages', 'src/components', 'src/data']
    .flatMap((dir) => walk(fromRoot(dir)))
    .filter((file) => /\.(astro|md|ts|tsx|js|jsx)$/.test(file));
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    for (const phrase of phrases) {
      let index = content.toLowerCase().indexOf(phrase);
      while (index !== -1) {
        const context = content.slice(Math.max(0, index - 120), Math.min(content.length, index + phrase.length + 120));
        if (!negation.test(context)) fail(`Formulation trop forte: "${phrase}" dans ${rel(file)}:${lineNumber(content, index)}.`);
        index = content.toLowerCase().indexOf(phrase, index + phrase.length);
      }
    }
  }
}

function verifyAllocations() {
  const officialTotals = [50, 75, 100, 150, 200, 300, 500, 1000];
  const totals = new Set(allocations.map((allocation) => allocation.total));
  for (const total of officialTotals) {
    if (!totals.has(total)) fail(`Allocations: montant officiel manquant: ${total}.`);
  }

  for (const allocation of allocations) {
    const values = ['total', 'etfMonde', 'bitcoin', 'ethereum', 'etfPercentage', 'bitcoinPercentage', 'ethereumPercentage'];
    for (const key of values) {
      if (typeof allocation[key] !== 'number' || Number.isNaN(allocation[key])) fail(`Allocations: valeur numérique invalide "${key}" pour total ${allocation.total}.`);
      if (allocation[key] < 0) fail(`Allocations: montant négatif "${key}" pour total ${allocation.total}.`);
    }
    const sum = allocation.etfMonde + allocation.bitcoin + allocation.ethereum;
    if (sum !== allocation.total) fail(`Allocations: total ${allocation.total} incohérent, somme=${sum}.`);
    const percentSum = allocation.etfPercentage + allocation.bitcoinPercentage + allocation.ethereumPercentage;
    if (Math.abs(percentSum - 100) > 0.2) fail(`Allocations: pourcentages incohérents pour total ${allocation.total}, somme=${percentSum}%.`);
    const cryptoPercentage = allocation.bitcoinPercentage + allocation.ethereumPercentage;
    if (cryptoPercentage > 10.1) fail(`Allocations: la poche crypto dépasse le plafond pédagogique de 10 % pour total ${allocation.total} (${cryptoPercentage}%).`);
  }
}

function verifyCalculations() {
  const monthlyRate = annualRateToMonthlyRate(0.06);
  const reconstructedAnnualRate = Math.pow(1 + monthlyRate, 12) - 1;
  if (Math.abs(reconstructedAnnualRate - 0.06) > 1e-10) fail('Calculs: la conversion du taux annuel effectif en taux mensuel est incohérente.');

  const referenceCases = [
    { monthly: 50, years: 30, annualRate: 0.04, expected: 34300 },
    { monthly: 50, years: 30, annualRate: 0.06, expected: 48700 },
    { monthly: 50, years: 30, annualRate: 0.08, expected: 70400 },
  ];
  for (const reference of referenceCases) {
    const actual = calculateCompoundProjection(reference).nominalCapital;
    if (Math.abs(actual - reference.expected) > 100) {
      fail(`Calculs: projection 50 €/mois sur 30 ans à ${reference.annualRate * 100} % incohérente (${Math.round(actual)} € au lieu d’environ ${reference.expected} €).`);
    }
  }

  const starterContent = read('src/content/pages/commencer-50.md');
  if (starterContent.includes('data-simulator') || /\|\s*5 ans\s*\|/.test(starterContent)) {
    fail('Calculs: commencer-50.md ne doit pas dupliquer manuellement le simulateur ou les tableaux générés.');
  }
}

function verifyPlatforms() {
  if (!Array.isArray(platforms) || platforms.length === 0) {
    fail('Plateformes: src/data/platforms.ts est vide ou invalide.');
    return;
  }
  for (const platform of platforms) {
    assertNonEmpty(platform?.name, 'Plateformes: plateforme sans nom.');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(platform?.verifiedAt ?? '')) fail(`Plateformes: verifiedAt invalide pour "${platform?.name}".`);
    if (!Array.isArray(platform?.officialSources) || platform.officialSources.length === 0) fail(`Plateformes: aucune source officielle pour "${platform?.name}".`);
    for (const score of ['beginnerScore', 'longTermScore', 'frenchTaxScore', 'simplicityScore']) {
      if (!Number.isInteger(platform?.[score]) || platform[score] < 1 || platform[score] > 5) fail(`Plateformes: score "${score}" invalide pour "${platform?.name}".`);
    }
  }
  const n26 = platforms.find((platform) => platform.name === 'N26');
  if (n26?.pea !== 'oui') fail('Plateformes: le PEA N26 officiellement disponible en France doit être marqué "oui".');
}

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

function lineNumber(content, index) {
  return content.slice(0, index).split('\n').length;
}

const recognizedTableWrapperPattern = /class=["'][^"']*(?:table-wrap|platform-table-wrap|etf-table-wrap|crypto-risk-table__wrap|simulator-table-wrap|journal-table-wrap|objectifs-table-wrap)[^"']*["']/;

function isTableWrapped(content, index) {
  const before = content.slice(0, index).toLowerCase();
  const lastDiv = before.lastIndexOf('<div');
  const lastCloseDiv = before.lastIndexOf('</div>');
  if (lastDiv === -1 || lastCloseDiv > lastDiv) return false;
  const openingTagEnd = before.indexOf('>', lastDiv);
  if (openingTagEnd === -1) return false;
  const openingTag = before.slice(lastDiv, openingTagEnd + 1);
  return recognizedTableWrapperPattern.test(openingTag);
}

function verifyTableWrappers() {
  const files = ['src/pages', 'src/content/pages']
    .flatMap((dir) => walk(fromRoot(dir)))
    .filter((file) => /\.(astro|md)$/.test(file));

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    for (const match of content.matchAll(/<table\b/gi)) {
      if (!isTableWrapped(content, match.index ?? 0)) {
        fail(`Tableaux responsive: <table> sans wrapper reconnu (.table-wrap ou variante dédiée) proche dans ${rel(file)}:${lineNumber(content, match.index ?? 0)}.`);
      }
    }
  }
}

function verifyInternalLinks() {
  const files = ['src/pages', 'src/content/pages', 'src/components'].flatMap((dir) => walk(fromRoot(dir))).filter((file) => /\.(astro|md|ts|tsx|js|jsx)$/.test(file));
  const patterns = [
    { name: 'HTML href root-relative', regex: /href=["']\/(?!\/|#)([^"']*)["']/g },
    { name: 'Markdown link root-relative', regex: /\]\(\/(?!\/|#)([^)]+)\)/g },
  ];
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    for (const { name, regex } of patterns) {
      for (const match of content.matchAll(regex)) fail(`Liens internes: ${name} dangereux dans ${rel(file)}: /${match[1]}`);
    }
  }
}

function verifyPersonalizedPublicContent() {
  const forbidden = ['Portefeuille Steve', 'Situation de Steve', 'méthode de Steve'];
  const files = ['src/pages', 'src/content/pages', 'src/components', 'src/data']
    .flatMap((dir) => walk(fromRoot(dir)))
    .filter((file) => /\.(astro|md|ts|tsx|js|jsx)$/.test(file));

  for (const file of files) {
    const relative = rel(file);
    const content = fs.readFileSync(file, 'utf8');
    for (const phrase of forbidden) {
      if (content.includes(phrase)) fail(`Contenu personnalisé: phrase interdite "${phrase}" dans ${relative}.`);
    }
  }
}


function verifyCryptoOptionalLanguage() {
  const forbiddenPatterns = [
    /crypto\s+est\s+obligatoire/i,
    /bitcoin\s*\/\s*ethereum\s+doivent\s+être\s+inclus/i,
    /bitcoin\s+et\s+ethereum\s+doivent\s+être\s+inclus/i,
  ];
  const files = ['src/pages', 'src/content/pages', 'src/components', 'src/data']
    .flatMap((dir) => walk(fromRoot(dir)))
    .filter((file) => /\.(astro|md|ts|tsx|js|jsx)$/.test(file));

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    for (const pattern of forbiddenPatterns) {
      if (pattern.test(content)) fail(`Crypto optionnelle: formulation interdite ${pattern} dans ${rel(file)}.`);
    }
  }
}

function verifyEtfs() {
  if (!etfs) return;
  if (!Array.isArray(etfs) || etfs.length === 0) fail('ETF: src/data/etfs.ts existe mais ne contient aucun ETF.');

  for (const etf of etfs ?? []) {
    const label = etf?.id || etf?.name || 'ETF inconnu';
    for (const field of ['name', 'issuer', 'checkedAt']) assertNonEmpty(etf?.[field], `ETF: champ "${field}" manquant ou vide pour "${label}".`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(etf?.checkedAt ?? '')) fail(`ETF: checkedAt invalide pour "${label}": "${etf?.checkedAt}".`);
    const hasOfficialSource = typeof etf?.officialPageUrl === 'string' && /^https?:\/\//.test(etf.officialPageUrl) || typeof etf?.kidUrl === 'string' && /^https?:\/\//.test(etf.kidUrl);
    const hasVerifyStatus = Object.values(etf ?? {}).some((value) => typeof value === 'string' && value.toLowerCase().includes('à vérifier'));
    if (!hasOfficialSource && !hasVerifyStatus) fail(`ETF: "${label}" doit avoir au moins une source officielle ou un statut "à vérifier".`);
  }
}

function verifyEtfPageLinks() {
  const file = 'src/content/pages/etf.md';
  if (!fs.existsSync(fromRoot(file))) return;
  const content = read(file);
  for (const match of content.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
    const href = match[1];
    if (/^\/(?!\/|#)/.test(href)) fail(`ETF: lien root-relative incompatible GitHub Pages dans ${file}: ${href}`);
  }
}

function verifyPrivacyAndAnalytics() {
  if (!fs.existsSync(fromRoot('src/pages/confidentialite.astro'))) fail('Confidentialité: src/pages/confidentialite.astro est absent.');
  if (!pageHrefs.has('confidentialite')) fail('Confidentialité: la page doit être référencée dans src/data/sitePages.ts.');
  if (!footerLinks.some(([href]) => href === 'confidentialite')) fail('Confidentialité: la page doit être présente dans footerLinks.');

  const analyticsPath = fromRoot('src/utils/analytics.ts');
  if (!fs.existsSync(analyticsPath)) fail('Analytics: src/utils/analytics.ts est absent.');
  else {
    const content = fs.readFileSync(analyticsPath, 'utf8');
    const externalUrlPattern = /https?:\/\//i;
    if (externalUrlPattern.test(content)) fail('Analytics: src/utils/analytics.ts ne doit pas envoyer directement vers une URL externe codée en dur.');
  }

  if (!Array.isArray(analyticsEvents) || analyticsEvents.length === 0) {
    fail('Analytics: src/data/analyticsEvents.ts est absent, vide ou invalide.');
    return;
  }

  const forbidden = /^(amount|montant|email|name|nom|phone|telephone|wallet|adresse)$/i;
  for (const event of analyticsEvents) {
    assertNonEmpty(event?.id, 'Analytics: événement sans id.');
    assertNonEmpty(event?.description, `Analytics: description absente pour "${event?.id || 'événement inconnu'}".`);
    assertNonEmpty(event?.sensitiveDataPolicy, `Analytics: sensitiveDataPolicy absente pour "${event?.id || 'événement inconnu'}".`);
    if (!Array.isArray(event?.allowedProperties)) fail(`Analytics: allowedProperties invalide pour "${event?.id || 'événement inconnu'}".`);
    for (const property of event?.allowedProperties ?? []) {
      if (forbidden.test(property)) fail(`Analytics: propriété sensible interdite "${property}" dans l'événement "${event.id}".`);
    }
  }
}

function verifyWorkflow() {
  const workflow = read('.github/workflows/deploy.yml');
  if (workflow.includes('enablement: true')) fail('Workflow: .github/workflows/deploy.yml contient encore "enablement: true".');
  if (!workflow.includes('npm run build')) fail('Workflow: npm run build est absent de deploy.yml.');
  if (!workflow.includes('npm run test')) fail('Workflow: npm run test est absent de deploy.yml.');
  if (workflow.indexOf('npm run test') > workflow.indexOf('npm run build')) fail('Workflow: les tests doivent être exécutés avant le build de publication.');
}

verifyNavigation();
verifySitePages();
verifySeoMetadata();
verifyDiscoverabilityFiles();
verifyRelatedPages();
verifySources();
verifyGlossary();
verifyClaims();
verifyAllocations();
verifyCalculations();
verifyPlatforms();
verifyInternalLinks();
verifyTableWrappers();
verifyPersonalizedPublicContent();
verifyCryptoOptionalLanguage();
verifyStrongForbiddenPhrases();
verifyEtfs();
verifyEtfPageLinks();
verifyPrivacyAndAnalytics();
verifyWorkflow();

for (const warning of warnings) console.warn(`⚠️  ${warning}`);
if (errors.length > 0) {
  console.error(`❌ Contrôle qualité du site échoué (${errors.length} erreur${errors.length > 1 ? 's' : ''}) :`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log('✅ Contrôle qualité du site réussi.');
