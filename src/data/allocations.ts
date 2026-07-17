export type Allocation = {
  total: number;
  etfMonde: number;
  bitcoin: number;
  ethereum: number;
  etfPercentage: number;
  bitcoinPercentage: number;
  ethereumPercentage: number;
  riskLevel: string;
  objective: string;
  recommendedHorizon: string;
};

const horizon = '10 ans minimum, idéalement 15–30 ans';

const rawAllocations = [
  { total: 50, etfMonde: 45, bitcoin: 5, ethereum: 0, riskLevel: 'Dynamique', objective: "Installer l'habitude avec un cœur ETF à 90 % et une crypto strictement optionnelle." },
  { total: 75, etfMonde: 70, bitcoin: 5, ethereum: 0, riskLevel: 'Dynamique', objective: 'Consolider la régularité avec une poche crypto inférieure à 10 %.' },
  { total: 100, etfMonde: 90, bitcoin: 7, ethereum: 3, riskLevel: 'Dynamique', objective: 'Construire un socle ETF à 90 %, avec 0 % crypto toujours possible.' },
  { total: 150, etfMonde: 135, bitcoin: 10, ethereum: 5, riskLevel: 'Dynamique', objective: 'Accélérer progressivement sans dépasser 10 % de crypto.' },
  { total: 200, etfMonde: 180, bitcoin: 14, ethereum: 6, riskLevel: 'Dynamique', objective: 'Renforcer le cœur ETF tout en plafonnant la poche spéculative.' },
  { total: 300, etfMonde: 270, bitcoin: 20, ethereum: 10, riskLevel: 'Dynamique', objective: 'Renforcer le PEA avec une crypto optionnelle plafonnée à 10 %.' },
  { total: 500, etfMonde: 450, bitcoin: 35, ethereum: 15, riskLevel: 'Dynamique', objective: 'Construire un patrimoine structuré autour d’un cœur ETF majoritaire.' },
  { total: 1000, etfMonde: 900, bitcoin: 70, ethereum: 30, riskLevel: 'Dynamique avec pilotage', objective: 'Piloter une stratégie documentée avec une poche crypto plafonnée.' },
] as const;

const percent = (part: number, total: number) => Math.round((part / total) * 1000) / 10;

export const allocations: Allocation[] = rawAllocations.map((allocation) => ({
  ...allocation,
  etfPercentage: percent(allocation.etfMonde, allocation.total),
  bitcoinPercentage: percent(allocation.bitcoin, allocation.total),
  ethereumPercentage: percent(allocation.ethereum, allocation.total),
  recommendedHorizon: horizon,
}));

export const featuredAllocations = allocations.filter(({ total }) => [50, 100, 200].includes(total));
export const typePortfolioAllocations = allocations.filter(({ total }) => [50, 100, 200, 300].includes(total));
