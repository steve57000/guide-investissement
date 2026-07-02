export type AnalyticsEventId =
  | 'page_view_manual'
  | 'assistant_start'
  | 'assistant_complete'
  | 'simulation_used'
  | 'export_pdf_click'
  | 'glossary_search'
  | 'table_drag_scroll'
  | 'back_to_top_click'
  | 'source_click'
  | 'evidence_source_click'
  | 'dashboard_export'
  | 'dashboard_import'
  | 'journal_export'
  | 'premium_interest_click';

export type AnalyticsEventDefinition = {
  id: AnalyticsEventId;
  description: string;
  allowedProperties: string[];
  sensitiveDataPolicy: string;
};

export const analyticsEvents: AnalyticsEventDefinition[] = [
  { id: 'page_view_manual', description: 'Vue de page manuelle si un outil externe ne fournit pas sa propre mesure agrégée.', allowedProperties: ['page'], sensitiveDataPolicy: 'Ne transmettre que le chemin public de la page, jamais de paramètres personnels.' },
  { id: 'assistant_start', description: 'Démarrage du questionnaire pédagogique.', allowedProperties: ['page'], sensitiveDataPolicy: 'Ne pas transmettre les réponses de l’utilisateur.' },
  { id: 'assistant_complete', description: 'Fin du questionnaire pédagogique.', allowedProperties: ['page', 'resultType'], sensitiveDataPolicy: 'Limiter le résultat à une catégorie générique non personnelle.' },
  { id: 'simulation_used', description: 'Utilisation du simulateur d’intérêts composés.', allowedProperties: ['page', 'fieldType'], sensitiveDataPolicy: 'Ne jamais transmettre les montants, rendements, durées ou hypothèses saisis.' },
  { id: 'export_pdf_click', description: 'Clic sur un bouton d’impression ou d’export PDF.', allowedProperties: ['page', 'label'], sensitiveDataPolicy: 'Ne transmettre que le contexte public du bouton.' },
  { id: 'glossary_search', description: 'Recherche ou filtrage dans le glossaire.', allowedProperties: ['page', 'interaction'], sensitiveDataPolicy: 'Ne pas transmettre la requête saisie ; seulement le type d’interaction.' },
  { id: 'table_drag_scroll', description: 'Première utilisation du glisser-déplacer horizontal sur un tableau.', allowedProperties: ['page', 'tableType'], sensitiveDataPolicy: 'Ne transmettre que le type public du tableau.' },
  { id: 'back_to_top_click', description: 'Clic sur le bouton retour en haut de page.', allowedProperties: ['page'], sensitiveDataPolicy: 'Ne transmettre que le chemin public de la page.' },
  { id: 'source_click', description: 'Clic vers une source officielle ou documentaire externe.', allowedProperties: ['page', 'sourceType'], sensitiveDataPolicy: 'Ne transmettre que la catégorie publique de source.' },
  { id: 'evidence_source_click', description: 'Clic vers une source depuis un bloc de preuves.', allowedProperties: ['page', 'sourceType'], sensitiveDataPolicy: 'Ne transmettre que le contexte public du bloc de preuve.' },
  { id: 'dashboard_export', description: 'Export local des paramètres du tableau de bord.', allowedProperties: ['page', 'format'], sensitiveDataPolicy: 'Ne jamais transmettre les paramètres exportés ni les données de portefeuille.' },
  { id: 'dashboard_import', description: 'Import local des paramètres du tableau de bord.', allowedProperties: ['page', 'format', 'status'], sensitiveDataPolicy: 'Ne jamais transmettre le contenu du fichier importé.' },
  { id: 'journal_export', description: 'Export local du journal d’investissement.', allowedProperties: ['page', 'format'], sensitiveDataPolicy: 'Ne jamais transmettre les lignes, supports, plateformes, commentaires ou montants du journal.' },
  { id: 'premium_interest_click', description: 'Clic futur éventuel sur un lien d’intérêt pour des outils premium.', allowedProperties: ['page', 'feature'], sensitiveDataPolicy: 'Mesurer uniquement une intention agrégée, sans identifiant ni donnée financière.' },
];

export const analyticsEventIds = analyticsEvents.map((event) => event.id);
