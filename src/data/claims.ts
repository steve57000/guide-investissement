export type ClaimReliability =
  | 'officiel'
  | 'source plateforme'
  | 'hypothèse pédagogique'
  | 'simulation'
  | 'à vérifier';

export type GuideClaim = {
  id: string;
  page: string;
  claim: string;
  category: string;
  reliability: ClaimReliability;
  sourceIds: string[];
  checkedAt: string;
  reviewFrequency: string;
  notes?: string;
};

export const claims: GuideClaim[] = [
  { id: 'epargne-livrets-officiels', page: 'epargne-securite', claim: 'Les livrets réglementés cités comme supports de réserve doivent être vérifiés sur les pages officielles avant toute mention de taux, plafond ou condition.', category: 'Épargne réglementée', reliability: 'officiel', sourceIds: ['service-public-livret-a', 'service-public-ldds', 'service-public-lep'], checkedAt: '2026-07-02', reviewFrequency: 'Avant toute mise à jour de taux ou plafond', notes: 'Le guide évite de figer un taux sans contrôle officiel récent.' },
  { id: 'enveloppes-pea-reglemente', page: 'enveloppes', claim: 'Le PEA est une enveloppe réglementée dont le fonctionnement et la fiscalité doivent être vérifiés sur Service-Public.fr.', category: 'Enveloppes', reliability: 'officiel', sourceIds: ['service-public-pea', 'service-public-pea-imposition'], checkedAt: '2026-07-02', reviewFrequency: 'Annuelle et à chaque loi de finances' },
  { id: 'profil-allocation-pedagogique', page: 'profil-allocation', claim: 'Les profils prudent, équilibré et dynamique sont des repères pédagogiques pour structurer une réflexion, pas un conseil personnalisé.', category: 'Allocation', reliability: 'hypothèse pédagogique', sourceIds: ['amf', 'banque-france-mqa'], checkedAt: '2026-07-02', reviewFrequency: 'Annuelle', notes: 'L’utilisateur doit adapter l’allocation à sa situation, son horizon et sa tolérance aux pertes.' },
  { id: 'etf-risque-perte', page: 'etf', claim: 'Les ETF comportent un risque de perte en capital et leurs risques, frais et scénarios doivent être lus dans le DIC/KID.', category: 'ETF', reliability: 'officiel', sourceIds: ['amf', 'dic-kid-etf'], checkedAt: '2026-07-02', reviewFrequency: 'Avant chaque achat ou ajout d’ETF' },
  { id: 'crypto-optionnelle-volatile', page: 'crypto', claim: 'La crypto est optionnelle, très volatile et ne doit pas être présentée comme une poche obligatoire du portefeuille.', category: 'Crypto-actifs', reliability: 'officiel', sourceIds: ['amf-crypto-actifs', 'amf-crypto-precautions'], checkedAt: '2026-07-02', reviewFrequency: 'Annuelle et avant modification de la page crypto' },
  { id: 'plateformes-informations-variables', page: 'plateformes', claim: 'Les offres et documents des plateformes changent souvent : frais, services, documents fiscaux et conditions doivent être contrôlés chez chaque acteur.', category: 'Plateformes', reliability: 'source plateforme', sourceIds: ['n26-invest', 'n26-pea', 'n26-plans', 'revolut-etf', 'revolut-plans', 'trade-republic-pea', 'boursobank-help', 'fortuneo-bourse', 'bourse-direct-formulaires', 'xtb-pea', 'ibkr-pea'], checkedAt: '2026-07-17', reviewFrequency: 'Trimestrielle à semestrielle', notes: 'Les plateformes citées servent d’exemples comparatifs, pas de recommandation universelle.' },
  { id: 'choisir-plateforme-exemples', page: 'choisir-plateforme', claim: 'N26, Revolut, Trade Republic et les courtiers cités sont des exemples de plateformes à vérifier, pas une recommandation centrale individualisée.', category: 'Choix plateforme', reliability: 'source plateforme', sourceIds: ['n26-invest', 'n26-pea', 'revolut-etf', 'revolut-plans', 'trade-republic-pea', 'boursobank-help'], checkedAt: '2026-07-17', reviewFrequency: 'Trimestrielle', notes: 'Le choix dépend notamment de l’enveloppe, des frais, de l’IFU, de l’univers ETF et de la résidence fiscale.' },
  { id: 'fiscalite-sources-officielles', page: 'fiscalite', claim: 'Depuis le 1er janvier 2026, les plus-values mobilières soumises au PFU relèvent d’un taux global de 31,4 %, sauf option globale pour le barème progressif.', category: 'Fiscalité', reliability: 'officiel', sourceIds: ['service-public-plus-values-mobilieres', 'impots-revenus-mobiliers-plus-values', 'service-public-pea-imposition', 'impots-crypto'], checkedAt: '2026-07-17', reviewFrequency: 'Annuelle pendant la campagne déclarative et à chaque loi de finances', notes: 'Le taux ne s’applique pas mécaniquement aux gains conservés dans une enveloppe comme le PEA ; vérifier la situation et l’année concernées.' },
  { id: 'declaration-documents-ifu', page: 'declaration-documents', claim: 'Les documents fiscaux comme l’IFU et les justificatifs doivent être rapprochés des informations officielles et des relevés de plateforme.', category: 'Déclaration', reliability: 'officiel', sourceIds: ['impots-ifu-2561', 'impots-actifs-numeriques-2086'], checkedAt: '2026-07-02', reviewFrequency: 'Annuelle pendant la campagne déclarative' },
  { id: 'frais-brochures-officielles', page: 'frais', claim: 'Les frais exacts doivent être vérifiés dans les brochures tarifaires, DIC/KID et documents officiels fournis par l’émetteur ou la plateforme.', category: 'Frais', reliability: 'à vérifier', sourceIds: ['dic-kid-etf', 'amf', 'boursobank-help', 'fortuneo-bourse'], checkedAt: '2026-07-02', reviewFrequency: 'Avant chaque choix de support ou plateforme' },
  { id: 'simulations-non-garanties', page: 'simulations', claim: 'Les simulations ne garantissent aucun rendement et servent uniquement à comparer des hypothèses pédagogiques.', category: 'Simulations', reliability: 'simulation', sourceIds: ['amf', 'banque-france-mqa'], checkedAt: '2026-07-02', reviewFrequency: 'À chaque modification des hypothèses' },
  { id: 'portefeuille-type-pedagogique', page: 'portefeuille-type', claim: 'Le portefeuille type est une synthèse pédagogique issue des hypothèses du guide, pas une recommandation d’achat individualisée.', category: 'Portefeuille type', reliability: 'hypothèse pédagogique', sourceIds: ['amf', 'banque-france-mqa'], checkedAt: '2026-07-02', reviewFrequency: 'Annuelle et à chaque changement de méthode' },
];
