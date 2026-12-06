import {
  AwardItem,
  DEFAULT_STATUS_LABELS,
  Mission,
  MissionCategory,
  PartnerKey,
  WorkspaceConfig,
} from '../types';

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getStatusLabel(percentage: number, workspace?: WorkspaceConfig | null): string {
  const labels = [
    workspace?.statusLabel1 || DEFAULT_STATUS_LABELS[0],
    workspace?.statusLabel2 || DEFAULT_STATUS_LABELS[1],
    workspace?.statusLabel3 || DEFAULT_STATUS_LABELS[2],
    workspace?.statusLabel4 || DEFAULT_STATUS_LABELS[3],
    workspace?.statusLabel5 || DEFAULT_STATUS_LABELS[4],
  ];

  if (percentage < 20) return labels[0];
  if (percentage < 45) return labels[1];
  if (percentage < 70) return labels[2];
  if (percentage < 90) return labels[3];
  return labels[4];
}

export function isMissionActiveToday(mission: Mission, today = getTodayISO()): boolean {
  if (mission.activeStartDate && today < mission.activeStartDate) return false;
  if (mission.activeEndDate && today > mission.activeEndDate) return false;
  return true;
}

export function isMissionOverdue(mission: Mission, today = getTodayISO()): boolean {
  return !mission.completed && Boolean(mission.activeEndDate) && mission.activeEndDate < today;
}

/**
 * Calculates 1 to 4 stars for a partner in a specific category.
 * Starts at 4 stars when performing well; loses stars from overdue missions or manual misses.
 */
export function calculateCategoryStars(
  missions: Mission[],
  workspace: WorkspaceConfig | null,
  partner: PartnerKey,
  category: Exclude<MissionCategory, 'outros'>
): { stars: number; completed: number; total: number; overdue: number; manualMisses: number } {
  const today = getTodayISO();
  const relevant = missions.filter(
    (m) => m.category === category && (m.assignedTo === partner || m.assignedTo === 'ambos')
  );
  const completed = relevant.filter(
    (m) => m.completed && (m.completedBy === partner || m.assignedTo === partner || m.completedBy === '')
  ).length;
  const overdue = relevant.filter((m) => isMissionOverdue(m, today)).length;

  let manualMisses = 0;
  if (workspace) {
    if (partner === 'partnerA') {
      if (category === 'casa') manualMisses = workspace.partnerAMissesCasa || 0;
      if (category === 'trabalho') manualMisses = workspace.partnerAMissesTrabalho || 0;
      if (category === 'estudo') manualMisses = workspace.partnerAMissesEstudo || 0;
      if (category === 'fisico') manualMisses = workspace.partnerAMissesFisico || 0;
    } else {
      if (category === 'casa') manualMisses = workspace.partnerBMissesCasa || 0;
      if (category === 'trabalho') manualMisses = workspace.partnerBMissesTrabalho || 0;
      if (category === 'estudo') manualMisses = workspace.partnerBMissesEstudo || 0;
      if (category === 'fisico') manualMisses = workspace.partnerBMissesFisico || 0;
    }
  }

  const totalPenalties = overdue + manualMisses;
  let stars = 4;

  // Penalize by missed activities and low completion rate
  if (totalPenalties >= 3) stars = 1;
  else if (totalPenalties === 2) stars = 2;
  else if (totalPenalties === 1) stars = 3;
  else if (relevant.length > 0) {
    const ratio = completed / relevant.length;
    if (ratio < 0.25) stars = 2;
    else if (ratio < 0.55) stars = 3;
    else stars = 4;
  }

  return {
    stars: Math.max(1, Math.min(4, stars)),
    completed,
    total: relevant.length,
    overdue,
    manualMisses,
  };
}

export function calculatePartnerScore(
  missions: Mission[],
  awards: AwardItem[],
  partner: PartnerKey
): number {
  const missionPoints = missions
    .filter((m) => m.completed && m.completedBy === partner)
    .reduce((acc, m) => acc + (m.points || 0), 0);

  const awardPoints = awards
    .filter((a) => a.winner === partner || a.winner === 'empate')
    .reduce((acc, a) => acc + (a.winner === 'empate' ? Math.round(a.pointsBonus / 2) : a.pointsBonus), 0);

  return missionPoints + awardPoints;
}

export function formatCurrencyBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}
