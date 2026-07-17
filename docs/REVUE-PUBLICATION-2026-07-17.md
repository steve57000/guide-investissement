# Revue de publication — 17 juillet 2026

## Résultat

Le guide est prêt pour une revue finale puis une publication sur GitHub Pages. Les contrôles automatisés couvrent les données éditoriales, les parcours de l'assistant, le build Astro et le HTML statique livré.

## Corrections intégrées

- Centralisation de la conversion des rendements annuels en taux mensuels équivalents pour éliminer les écarts entre tableaux et simulateur.
- Suppression des tableaux de simulation saisis manuellement dans le guide « Commencer avec 50 € ».
- Harmonisation des allocations autour d'un cœur ETF Monde et d'une poche crypto facultative plafonnée à 10 %.
- Actualisation des informations vérifiables sur N26, Revolut, Trade Republic et XTB, avec dates de contrôle et sources officielles.
- Mise à jour du rappel fiscal 2026 et renforcement des renvois vers l'administration française.
- Clarification du caractère éditorial des scores de plateformes.
- Allègement de la page d'accueil, ajout de la date de revue et amélioration de l'accessibilité au clavier et pour les animations réduites.
- Renforcement du workflow GitHub Pages : tests avant build, contrôle de `dist/` et installation reproductible avec `npm ci`.

## Validation avant fusion

```bash
npm ci
npm run check
```

La commande `npm run check` doit réussir sans erreur. La pull request peut ensuite être fusionnée dans `main`, ce qui déclenche le déploiement GitHub Pages.

## Améliorations conseillées après publication

1. Ajouter des tests navigateur sur les principaux parcours interactifs : assistant, simulateur, journal et import/export du tableau de bord.
2. Programmer une revue trimestrielle des plateformes et une revue annuelle de la fiscalité.
3. Mesurer uniquement des événements agrégés et sans données financières personnelles avant de prioriser de nouvelles fonctionnalités.
4. Tester le guide avec quelques investisseurs débutants afin d'identifier les termes ou étapes qui restent difficiles à comprendre.

## Limites assumées

- Les rendements sont des scénarios pédagogiques, jamais des prévisions.
- Les scores de plateformes sont des repères éditoriaux et non des classements officiels.
- Le guide ne remplace ni un conseil financier personnalisé ni la vérification des conditions, tarifs et règles fiscales applicables au moment d'agir.
