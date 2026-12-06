export type TabId = 'casal' | 'dinheiro' | 'visao_geral' | 'missoes' | 'configuracoes';

export type PartnerKey = 'partnerA' | 'partnerB';

export type MissionCategory = 'casa' | 'trabalho' | 'estudo' | 'fisico' | 'outros';

export type MissionFrequency = 'unica' | 'diaria' | 'semanal' | 'mensal' | 'anual';

export interface WorkspaceConfig {
  ownerId: string;
  coupleName: string;
  partnerAName: string;
  partnerBName: string;
  partnerAUsername: string;
  partnerBUsername: string;
  partnerAPin?: string;
  partnerBPin?: string;
  soundEnabled: boolean;
  keyboardHintsEnabled: boolean;
  monthlyBudgetLimit: number;
  awardsTitle?: string;
  statusLabel1?: string;
  statusLabel2?: string;
  statusLabel3?: string;
  statusLabel4?: string;
  statusLabel5?: string;
  partnerAMissesCasa?: number;
  partnerAMissesTrabalho?: number;
  partnerAMissesEstudo?: number;
  partnerAMissesFisico?: number;
  partnerBMissesCasa?: number;
  partnerBMissesTrabalho?: number;
  partnerBMissesEstudo?: number;
  partnerBMissesFisico?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Mission {
  id: string;
  ownerId: string;
  title: string;
  description?: string;
  category: MissionCategory;
  subCategory: string;
  frequency: MissionFrequency;
  activeStartDate: string;
  activeEndDate: string;
  assignedTo: 'partnerA' | 'partnerB' | 'ambos';
  completed: boolean;
  completedBy: 'partnerA' | 'partnerB' | '';
  points: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FinanceTransaction {
  id: string;
  ownerId: string;
  type: 'ganho' | 'gasto';
  title: string;
  category: string;
  amount: number;
  date: string;
  paymentDate: string;
  isPaid: boolean;
  paidBy: 'partnerA' | 'partnerB' | 'casal';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AwardItem {
  id: string;
  ownerId: string;
  title: string;
  description?: string;
  winner: 'partnerA' | 'partnerB' | 'empate';
  pointsBonus: number;
  category: string;
  awardedAt: string;
  createdAt?: unknown;
}

export const PARTNER_AVATARS = {
  partnerA: '/src/assets/images/avatar_partner_one_1796554369894.jpg',
  partnerB: '/src/assets/images/avatar_partner_two_1796554370842.jpg',
  crest: '/src/assets/images/badge_couple_crest_1796554371110.jpg',
};

export const TABS_ORDER: { id: TabId; label: string }[] = [
  { id: 'casal', label: 'Casal' },
  { id: 'dinheiro', label: 'Dinheiro' },
  { id: 'visao_geral', label: 'Visão Geral' },
  { id: 'missoes', label: 'Missões' },
  { id: 'configuracoes', label: 'Configurações' },
];

export const DEFAULT_STATUS_LABELS = [
  'Fulerando',
  'Tá mal',
  'Normal',
  'Tá bem',
  'Arrasando',
];

export const MISSION_SUBCATEGORIES: Record<MissionCategory, string[]> = {
  casa: ['Limpeza', 'Cozinha', 'Compras', 'Organização', 'Manutenção'],
  trabalho: ['Entregas', 'Reuniões', 'Planejamento', 'Carreira'],
  estudo: ['Leitura', 'Cursos', 'Idiomas', 'Prática'],
  fisico: ['Treino', 'Corrida', 'Alongamento', 'Alimentação'],
  outros: ['Lazer', 'Família', 'Viagem', 'Projetos'],
};

export const FINANCE_CATEGORIES = {
  ganho: ['Salário', 'Freelance', 'Investimentos', 'Reembolso', 'Bônus', 'Outros'],
  gasto: ['Moradia', 'Mercado', 'Contas Fixas', 'Lazer', 'Transporte', 'Saúde', 'Casa', 'Outros'],
};
