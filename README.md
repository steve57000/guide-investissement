# Guide Investissement 2026–2055

Site Astro/TypeScript éducatif pour construire progressivement un patrimoine à partir de 50 € par mois.

## Commandes locales

Installer exactement les dépendances verrouillées :

```bash
npm ci
```

Lancer le serveur de développement :

```bash
npm run dev
```

Générer le site statique dans `dist/` :

```bash
npm run build
```

Prévisualiser le build localement :

```bash
npm run preview
```

Le build Astro génère le site statique dans `dist/`. Il ne faut pas créer manuellement de `index.html` à la racine du dépôt.

## État de publication

Revue éditoriale et technique effectuée le **17 juillet 2026** : fiscalité 2026, principales plateformes, allocations, calculs de simulation, métadonnées, liens internes et build GitHub Pages.

- Les allocations proposées donnent la priorité aux ETF Monde et plafonnent la poche crypto facultative à 10 %.
- Toutes les projections convertissent le taux annuel en taux mensuel équivalent avec la même fonction centralisée.
- Les comparatifs de plateformes distinguent données officielles et appréciations pédagogiques.
- Le contenu fiscal renvoie vers les sources administratives et rappelle qu'il doit être vérifié avant toute décision.
- Le contrôle complet de publication se lance avec `npm run check`.


## Données locales et confidentialité

Le site est statique : les outils interactifs ne transmettent aucune donnée à un serveur. Les données personnelles restent dans le navigateur de l’utilisateur via `localStorage`.

Clés utilisées :

- `guide-investissement-portfolio-journal` : lignes du journal d’investissement, exportables en CSV ou JSON et importables depuis un fichier JSON validé côté navigateur.
- `guide-investissement-personal-dashboard` : paramètres du tableau de bord personnel, exportables/importables en JSON validé côté navigateur.

Les imports JSON sont normalisés avant sauvegarde pour éviter les formats inattendus, les champs trop longs et les valeurs numériques invalides.

## Données d’allocation centralisées

Les allocations mensuelles pédagogiques sont centralisées dans `src/data/allocations.ts`. Les pages et composants doivent réutiliser ces données dès que possible afin d’éviter les incohérences entre l’accueil, le plan d’action, l’assistant, les simulations, la FAQ et le portefeuille type.


## Mesure d’audience et vie privée

La base de mesure d’audience est privacy-first et désactivée par défaut : `src/utils/analytics.ts` ne fait rien tant qu’aucun outil compatible n’est exposé côté navigateur. Aucun cookie n’est posé par défaut et aucune donnée personnelle n’est nécessaire pour utiliser le guide.

Le registre `src/data/analyticsEvents.ts` documente les événements autorisés, leurs propriétés filtrées et la règle de non-collecte associée. Les montants saisis, noms de plateformes personnelles, réponses détaillées de l’assistant, adresses, contacts et données de portefeuille ne doivent pas être envoyés.

Pour brancher plus tard Plausible ou Umami sur GitHub Pages, il faudra ajouter leur script statique dans le layout et exposer seulement une fonction compatible (`window.plausible` ou un adaptateur équivalent) sans changer le principe : événements agrégés, propriétés minimales, pas de cookies par défaut et aucune donnée sensible. Mesurer l’usage avant toute monétisation permet d’identifier les pages et outils réellement utiles, au lieu de créer des fonctionnalités payantes sans preuve d’intérêt.

## Stratégie gratuite / premium

Le guide principal doit rester gratuit. Une éventuelle monétisation future ne doit pas créer de paywall sur le contenu éducatif : elle peut seulement concerner des outils avancés, exports, tableaux de bord enrichis, alertes, scénarios personnalisés ou améliorations de confort d’utilisation. Aucun paywall n’est créé maintenant.

## Déploiement GitHub Pages

Le site est configuré pour GitHub Pages avec :

- `site: "https://steve57000.github.io"`
- `base: "/guide-investissement"`

GitHub Pages doit être activé manuellement une seule fois dans `Settings > Pages > Source: GitHub Actions`. Le workflow `.github/workflows/deploy.yml` se déclenche ensuite à chaque push sur `main`, installe Node.js 24, exécute `npm ci`, les contrôles, le build, puis une vérification du site statique généré avant de publier `dist` sur GitHub Pages. Le workflow déploie le site, mais n’active pas GitHub Pages à la place des réglages du dépôt.

URL finale attendue : https://steve57000.github.io/guide-investissement/

> Le contenu est éducatif et ne constitue pas un conseil financier personnalisé. Les informations variables doivent être revérifiées dans les sources officielles avant toute décision.

## SEO et découvrabilité

Le site vise une indexation propre comme guide éducatif gratuit et fiable, sans promesse de rendement ni statut professionnel inventé.

- Les métadonnées globales, Open Graph, Twitter/X Card et JSON-LD `WebSite`, `WebPage`, `BreadcrumbList` et `CreativeWork` sont centralisées dans `src/layouts/BaseLayout.astro`.
- Les pages spécialisées peuvent ajouter leur JSON-LD : la FAQ expose `FAQPage` et le glossaire expose `DefinedTermSet` avec les termes visibles.
- `public/robots.txt` autorise l’indexation et pointe vers le sitemap public GitHub Pages.
- `scripts/generate-sitemap.mjs` génère `public/sitemap.xml` à partir de `src/data/sitePages.ts`, afin que les pages référencées restent synchronisées.
- Les titres et descriptions SEO sont différenciés dans les pages et dans `src/data/sitePages.ts` pour rester clairs, utiles et prudents.
- Le maillage interne est renforcé avec `src/components/RelatedPages.astro`, qui ajoute une section discrète “À lire ensuite” sur les pages importantes.
- `npm run verify:site` contrôle aussi les titres/descriptions, les doublons de descriptions, la présence du glossaire, `robots.txt`, le sitemap ou son script, et les liens du composant de maillage interne.

## Contrôles qualité

Le projet contient des scripts de vérification pour limiter les incohérences lorsque le guide s’enrichit :

```bash
npm run verify:wizard
```

Vérifie la cohérence de l’assistant guidé et de ses données.

```bash
npm run verify:site
```

Vérifie globalement le site : navigation, pages référencées, sources, allocations, liens internes incompatibles avec le `base` GitHub Pages et workflow de déploiement.

```bash
npm run test
```

Lance les contrôles qualité automatisés (`verify:wizard` puis `verify:site`).

```bash
npm run build
```

Génère le site statique Astro et permet de valider que les pages se compilent correctement avant déploiement.

```bash
npm run verify:dist
```

Contrôle le HTML produit : titres principaux, langue, descriptions, URL canoniques, lien d'évitement, liens internes, ressources et sitemap.

```bash
npm run check
```

Enchaîne les tests, le build et la vérification de `dist/`. C'est la commande à exécuter avant chaque publication.

## Images et métadonnées

Les images du site restent dans `public/` afin qu’Astro les copie telles quelles dans le build statique et que les chemins GitHub Pages restent prévisibles avec `base: "/guide-investissement"`.

- `public/favicon.ico` : favicon générique utilisé par les navigateurs historiques.
- `public/favicon-16x16.png` : favicon PNG compact pour les onglets et petits contextes.
- `public/favicon-32x32.png` : favicon PNG standard pour les navigateurs modernes.
- `public/apple-touch-icon.png` : icône d’ajout à l’écran d’accueil iOS.
- `public/android-chrome-192x192.png` : icône Android/PWA 192 × 192 déclarée dans le manifeste.
- `public/android-chrome-512x512.png` : icône Android/PWA 512 × 512 déclarée dans le manifeste.
- `public/og-image.png` : image principale Open Graph et Twitter/X Card, exposée en URL absolue pour les partages sociaux.
- `public/social-square.png` : image sociale carrée déclarée comme image Open Graph complémentaire lorsque les plateformes préfèrent un format carré.
- `public/splash-screen.png` : visuel de splash screen conservé dans `public/` pour un usage mobile ou PWA ultérieur.
- `public/site.webmanifest` : manifeste web app avec le nom du guide, les couleurs mobiles, le périmètre GitHub Pages et les icônes Android.

Les balises globales de favicon, manifeste, couleur de thème, Open Graph et Twitter/X Card sont centralisées dans `src/layouts/BaseLayout.astro` pour s’appliquer à toutes les pages.

## Fiabilité, sources et preuves

Le guide ajoute une couche de traçabilité pour distinguer les faits officiels, les hypothèses pédagogiques, les exemples, les simulations et les points à vérifier avant d’agir.

- `src/data/sources.ts` centralise les sources utilisées : organisme, URL, niveau de fiabilité, date `checkedAt`, fréquence `refreshFrequency` et usage prévu.
- `src/data/claims.ts` référence les affirmations importantes par page, avec leur niveau de fiabilité, les sources associées et la fréquence de revue.
- `src/data/glossary.ts` centralise les définitions pédagogiques du glossaire, leurs pages liées, sources associées et avertissements de compréhension.
- `src/components/EvidenceList.astro` affiche les preuves liées à une page sensible : claim, badge de fiabilité, sources, date de contrôle, fréquence de revue et notes.
- `src/components/DataWarning.astro` signale les pages où les données sont variables ou doivent être relues avant action.
- `npm run verify:site` contrôle la cohérence des pages, sources, claims, glossaire, liens, formulations sensibles et données structurées.
- `npm run test` lance les contrôles automatisés du projet.
- `npm run build` vérifie que le site Astro compile correctement.
- Les tableaux horizontaux sont utilisables à la barre de scroll, au clavier, en tactile natif et par clic-glisser à la souris.
- Tout tableau horizontal doit rester dans un wrapper reconnu (`.table-wrap` ou variante dédiée) afin de préserver le responsive, le drag-scroll et les contrôles qualité.
