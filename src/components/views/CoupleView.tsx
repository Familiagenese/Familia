import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Briefcase,
  Dumbbell,
  Home,
  Minus,
  Plus,
  Sparkles,
  Star,
  UserCheck,
} from 'lucide-react';
import { useOlar } from '../../context/OlarContext';
import { MissionCategory, PARTNER_AVATARS, PartnerKey } from '../../types';
import {
  calculateCategoryStars,
  calculatePartnerScore,
  getStatusLabel,
} from '../../utils/gamification';
import { soundEngine } from '../../utils/sound';
import { KeyCap } from '../KeyCap';
import { RevealBlock } from '../RevealBlock';

const CATEGORIES: {
  id: Exclude<MissionCategory, 'outros'>;
  label: string;
  icon: React.FC<{ className?: string }>;
  accentText: string;
  barBg: string;
  medallionBg: string;
  borderLeft: string;
}[] = [
  {
    id: 'casa',
    label: 'Casa',
    icon: Home,
    accentText: 'text-rose-300',
    barBg: 'bg-rose-400',
    medallionBg: 'bg-rose-500/15 border-rose-400/35',
    borderLeft: 'border-l-rose-400',
  },
  {
    id: 'trabalho',
    label: 'Trabalho',
    icon: Briefcase,
    accentText: 'text-sky-300',
    barBg: 'bg-sky-400',
    medallionBg: 'bg-sky-500/15 border-sky-400/35',
    borderLeft: 'border-l-sky-400',
  },
  {
    id: 'estudo',
    label: 'Estudo',
    icon: BookOpen,
    accentText: 'text-violet-300',
    barBg: 'bg-violet-400',
    medallionBg: 'bg-violet-500/15 border-violet-400/35',
    borderLeft: 'border-l-violet-400',
  },
  {
    id: 'fisico',
    label: 'Físico',
    icon: Dumbbell,
    accentText: 'text-emerald-300',
    barBg: 'bg-emerald-400',
    medallionBg: 'bg-emerald-500/15 border-emerald-400/35',
    borderLeft: 'border-l-emerald-400',
  },
];

/** Layered SVG Metallic Insignia Emblem */
const InsigniaMedalSvg: React.FC<{
  kind: 'sync' | 'vault' | 'trophy';
  unlocked: boolean;
}> = ({ kind, unlocked }) => {
  const palette =
    kind === 'sync'
      ? { rim: unlocked ? '#fb7185' : '#4a5180', core: unlocked ? '#be185d' : '#232852', glow: '#fda4af' }
      : kind === 'vault'
        ? { rim: unlocked ? '#34d399' : '#4a5180', core: unlocked ? '#047857' : '#232852', glow: '#6ee7b7' }
        : { rim: unlocked ? '#fbbf24' : '#4a5180', core: unlocked ? '#b45309' : '#232852', glow: '#fde68a' };

  return (
    <svg viewBox="0 0 64 64" className="w-12 h-12 shrink-0" aria-hidden="true">
      {/* Ribbon tails */}
      <path
        d="M22 44 L16 60 L26 55 L32 60 L38 55 L48 60 L42 44 Z"
        fill={palette.core}
        opacity={unlocked ? 0.9 : 0.4}
      />
      {/* Octagonal shield */}
      <polygon
        points="32,4 50,12 56,28 48,44 32,52 16,44 8,28 14,12"
        fill="#101330"
        stroke={palette.rim}
        strokeWidth="2.5"
      />
      <polygon
        points="32,10 45,16 50,28 44,40 32,46 20,40 14,28 19,16"
        fill={palette.core}
        opacity={unlocked ? 0.85 : 0.35}
      />
      {/* Inner emblem */}
      {kind === 'sync' && (
        <path
          d="M32 37 C32 37 22 30.5 22 23.8 C22 20.5 24.7 18 27.8 18 C29.7 18 31.2 19 32 20.4 C32.8 19 34.3 18 36.2 18 C39.3 18 42 20.5 42 23.8 C42 30.5 32 37 32 37 Z"
          fill={unlocked ? palette.glow : '#676fa3'}
        />
      )}
      {kind === 'vault' && (
        <path
          d="M32 17 L41 21 V29 C41 34.8 37.1 39.2 32 41 C26.9 39.2 23 34.8 23 29 V21 L32 17 Z M30.5 32.8 L36.8 26.5 L35.1 24.8 L30.5 29.4 L28.4 27.3 L26.7 29 L30.5 32.8 Z"
          fill={unlocked ? palette.glow : '#676fa3'}
        />
      )}
      {kind === 'trophy' && (
        <path
          d="M25 20 H39 V27 C39 30.9 35.9 34 32 34 C28.1 34 25 30.9 25 27 V20 Z M29 34 H35 V38 H38 V40 H26 V38 H29 V34 Z M22 21 H25 V26 C23.2 26 22 24.8 22 23 V21 Z M39 21 H42 V23 C42 24.8 40.8 26 39 26 V21 Z"
          fill={unlocked ? palette.glow : '#676fa3'}
        />
      )}
    </svg>
  );
};

export const CoupleView: React.FC = () => {
  const {
    workspace,
    missions,
    transactions,
    awards,
    activePartner,
    setActivePartner,
    registerMiss,
  } = useOlar();

  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const onShortcut = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = document.activeElement?.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === '1') {
        e.preventDefault();
        soundEngine.playSelect();
        setActivePartner('partnerA');
      } else if (e.key === '2') {
        e.preventDefault();
        soundEngine.playSelect();
        setActivePartner('partnerB');
      }
    };
    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  }, [setActivePartner]);

  const partnerAName = workspace?.partnerAName || 'Parceira';
  const partnerBName = workspace?.partnerBName || 'Parceiro';

  const scoreA = calculatePartnerScore(missions, awards, 'partnerA');
  const scoreB = calculatePartnerScore(missions, awards, 'partnerB');
  const completedTotal = missions.filter((m) => m.completed).length;

  const totalIncome = transactions
    .filter((t) => t.type === 'ganho')
    .reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = transactions
    .filter((t) => t.type === 'gasto')
    .reduce((acc, t) => acc + t.amount, 0);

  const statsA = CATEGORIES.map((c) => ({
    ...c,
    stats: calculateCategoryStars(missions, workspace, 'partnerA', c.id),
  }));
  const statsB = CATEGORIES.map((c) => ({
    ...c,
    stats: calculateCategoryStars(missions, workspace, 'partnerB', c.id),
  }));

  const totalStarsA = statsA.reduce((acc, s) => acc + s.stats.stars, 0);
  const totalStarsB = statsB.reduce((acc, s) => acc + s.stats.stars, 0);
  const synergyPct = Math.round(((totalStarsA + totalStarsB) / 32) * 100);
  const synergyRank =
    synergyPct >= 88
      ? 'Dupla Lendária'
      : synergyPct >= 70
        ? 'Em Alta Sintonia'
        : synergyPct >= 50
          ? 'Ritmo Constante'
          : 'Em Evolução';

  const ringRadius = 42;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc - (synergyPct / 100) * ringCirc;

  // 4-Axis Radar Chart Coordinates (cx=120, cy=110, maxR=70)
  const radarCenter = { x: 120, y: 110 };
  const maxR = 68;
  const axisVectors = [
    { dx: 0, dy: -1, label: 'Casa', lx: 120, ly: 24, anchor: 'middle' as const },
    { dx: 1, dy: 0, label: 'Trabalho', lx: 204, ly: 114, anchor: 'start' as const },
    { dx: 0, dy: 1, label: 'Estudo', lx: 120, ly: 198, anchor: 'middle' as const },
    { dx: -1, dy: 0, label: 'Físico', lx: 36, ly: 114, anchor: 'end' as const },
  ];

  const getPolygonPoints = (starList: number[]) =>
    starList
      .map((stars, idx) => {
        const r = (stars / 4) * maxR;
        const x = radarCenter.x + axisVectors[idx].dx * r;
        const y = radarCenter.y + axisVectors[idx].dy * r;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');

  const polyA = getPolygonPoints(statsA.map((s) => s.stats.stars));
  const polyB = getPolygonPoints(statsB.map((s) => s.stats.stars));

  const syncProgress = Math.min(100, Math.round((completedTotal / 5) * 100));
  const vaultProgress =
    totalIncome <= 0
      ? 0
      : totalIncome >= totalExpense
        ? 100
        : Math.min(95, Math.round((totalIncome / Math.max(1, totalExpense)) * 100));
  const awardsProgress = Math.min(100, awards.length >= 1 ? 100 : 0);

  const insignias = [
    {
      id: 'home_team',
      kind: 'sync' as const,
      title: 'Dupla em Sintonia',
      desc: '5+ missões concluídas em conjunto',
      unlocked: completedTotal >= 5,
      progress: syncProgress,
      progressLabel: `${Math.min(completedTotal, 5)}/5 missões`,
    },
    {
      id: 'green_ledger',
      kind: 'vault' as const,
      title: 'Cofre Equilibrado',
      desc: 'Ganhos maiores que gastos registrados',
      unlocked: totalIncome > 0 && totalIncome >= totalExpense,
      progress: vaultProgress,
      progressLabel: totalIncome > 0 ? `${vaultProgress}% cobertura` : 'Sem ganhos ainda',
    },
    {
      id: 'trophy_hunters',
      kind: 'trophy' as const,
      title: 'Colecionadores de Awards',
      desc: 'Pelo menos 1 prêmio na Copa da Casa',
      unlocked: awards.length >= 1,
      progress: awardsProgress,
      progressLabel: `${awards.length} troféu(s)`,
    },
  ];

  const renderPartnerCard = (
    partnerKey: PartnerKey,
    shortcutNum: '1' | '2',
    name: string,
    avatarUrl: string,
    score: number,
    catResults: typeof statsA,
    theme: {
      border: string;
      bannerGrad: string;
      avatarRing: string;
      textAccent: string;
      xpBar: string;
    }
  ) => {
    const isCurrent = activePartner === partnerKey;
    const totalStars = catResults.reduce((acc, c) => acc + c.stats.stars, 0);
    const avgPct =
      catResults.reduce((acc, c) => acc + (c.stats.stars / 4) * 100, 0) / catResults.length;
    const overallStatus = getStatusLabel(avgPct, workspace);

    const level = Math.floor(score / 100) + 1;
    const xpInLevel = score % 100;
    const totalDoneByPartner = catResults.reduce((acc, c) => acc + c.stats.completed, 0);

    return (
      <section
        className={`h-full bg-[#13163b]/80 backdrop-blur-sm border ${theme.border} overflow-hidden flex flex-col`}
      >
        {/* Visual Portrait Gradient Banner */}
        <div className={`relative p-6 border-b border-white/10 ${theme.bannerGrad}`}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                {!imgErrors[partnerKey] ? (
                  <img
                    src={avatarUrl}
                    alt={name}
                    referrerPolicy="no-referrer"
                    onError={() => setImgErrors((prev) => ({ ...prev, [partnerKey]: true }))}
                    className={`w-20 h-20 object-cover border-2 ${theme.avatarRing} bg-[#121535] shadow-[0_8px_24px_rgba(0,0,0,0.45)]`}
                  />
                ) : (
                  <div
                    className={`w-20 h-20 bg-[#232961] border-2 ${theme.avatarRing} flex items-center justify-center text-2xl font-bold text-white`}
                  >
                    {name.slice(0, 1).toUpperCase()}
                  </div>
                )}
                <span className="absolute -bottom-2 -right-2 px-1.5 py-0.5 bg-[#0b0d24] border border-amber-400/50 text-[10px] font-mono font-bold text-amber-300 shadow">
                  NV.{level}
                </span>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold text-white tracking-tight">{name}</h2>
                  {isCurrent && (
                    <span className="text-[11px] font-mono text-emerald-300">· Jogando</span>
                  )}
                </div>
                <p className="text-xs text-[#c7cefa] mt-0.5">
                  Ritmo: <strong className={theme.textAccent}>{overallStatus}</strong>
                </p>

                {/* XP progress bar to next level */}
                <div className="mt-2.5 w-44 sm:w-52 space-y-1">
                  <div className="flex justify-between text-[10px] font-mono text-[#a6aee6] tabular-nums">
                    <span>{score} XP</span>
                    <span>Próx. nível {xpInLevel}/100</span>
                  </div>
                  <div className="h-1.5 w-full bg-[#0b0d24]/90 overflow-hidden">
                    <div
                      className={`h-full ${theme.xpBar} transition-all duration-500`}
                      style={{ width: `${Math.max(6, xpInLevel)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              data-nav-item="true"
              onClick={() => {
                soundEngine.playSelect();
                setActivePartner(partnerKey);
              }}
              className={`inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                isCurrent
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                  : 'bg-[#1c2254]/90 hover:bg-[#2a3275] border-white/20 text-white'
              }`}
            >
              <KeyCap label={shortcutNum} listenKey={shortcutNum} size="xs" />
              <UserCheck className="w-3.5 h-3.5" />
              <span>{isCurrent ? 'Ativo' : 'Selecionar'}</span>
            </button>
          </div>

          {/* 3 Visual Snapshot Blocks */}
          <div className="grid grid-cols-3 gap-2.5 mt-5">
            <div className="bg-[#0e112e]/75 border border-white/10 px-3 py-2">
              <p className="text-[10px] text-[#98a0d6]">Estrelas</p>
              <p className="text-sm font-bold text-amber-300 font-mono tabular-nums mt-0.5">
                {totalStars}/16 ★
              </p>
            </div>
            <div className="bg-[#0e112e]/75 border border-white/10 px-3 py-2">
              <p className="text-[10px] text-[#98a0d6]">Concluídas</p>
              <p className="text-sm font-bold text-white font-mono tabular-nums mt-0.5">
                {totalDoneByPartner} tasks
              </p>
            </div>
            <div className="bg-[#0e112e]/75 border border-white/10 px-3 py-2">
              <p className="text-[10px] text-[#98a0d6]">Pontuação</p>
              <p className={`text-sm font-bold font-mono tabular-nums mt-0.5 ${theme.textAccent}`}>
                {score} pts
              </p>
            </div>
          </div>
        </div>

        {/* 2x2 Visual Category Attribute Grid */}
        <div className="p-5 space-y-3 flex-1">
          <div className="flex items-center justify-between text-xs text-[#9fa7de]">
            <span>Atributos por Categoria (1 a 4 estrelas)</span>
            <span className="font-mono text-[11px] text-[#7f88c2]">Faltas reduzem ★</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {catResults.map((cat) => {
              const Icon = cat.icon;
              const { stars, completed, total, overdue, manualMisses } = cat.stats;
              const catPct = total > 0 ? Math.round((completed / total) * 100) : stars * 25;
              const catStatus = getStatusLabel(catPct, workspace);

              return (
                <div
                  key={cat.id}
                  className={`bg-[#101334]/85 border border-white/10 border-l-2 ${cat.borderLeft} p-3.5 flex flex-col justify-between gap-3`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-8 h-8 border ${cat.medallionBg} flex items-center justify-center shrink-0`}
                      >
                        <Icon className={`w-4 h-4 ${cat.accentText}`} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-white truncate">{cat.label}</p>
                        <p className={`text-[11px] font-medium truncate ${cat.accentText}`}>
                          {catStatus}
                        </p>
                      </div>
                    </div>

                    {/* 4 Glowing Stars */}
                    <div
                      className="flex items-center gap-0.5 shrink-0 pt-0.5"
                      aria-label={`${stars} de 4 estrelas`}
                    >
                      {[1, 2, 3, 4].map((n) => (
                        <Star
                          key={n}
                          className={`w-3.5 h-3.5 ${
                            n <= stars
                              ? 'text-amber-300 fill-amber-300 drop-shadow-[0_0_4px_rgba(252,211,77,0.45)]'
                              : 'text-[#2e3566]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Completion Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="h-1.5 w-full bg-[#090b1f] overflow-hidden">
                      <div
                        className={`h-full ${cat.barBg} transition-all duration-500`}
                        style={{ width: `${Math.max(4, (stars / 4) * 100)}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-mono text-[#8991c9] tabular-nums">
                      <span>
                        {completed}/{total} feitas
                      </span>
                      <span className={overdue + manualMisses > 0 ? 'text-rose-300' : ''}>
                        {overdue} atr · {manualMisses} faltas
                      </span>
                    </div>
                  </div>

                  {/* Skeuomorphic Penalty / Recovery Mini Buttons */}
                  <div className="flex items-center justify-end gap-1.5 pt-1 border-t border-white/5">
                    <button
                      type="button"
                      data-nav-item="true"
                      title="Registrar falta na categoria (perde estrela)"
                      onClick={() => registerMiss(partnerKey, cat.id, 1)}
                      className="px-2.5 py-1 bg-[#1b204d] hover:bg-rose-950/70 border border-white/15 hover:border-rose-400/50 text-[11px] font-medium text-rose-200 inline-flex items-center gap-1 shadow-[0_2px_0_#090b1d] active:translate-y-[1px] transition-all cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                      <span>Falta</span>
                    </button>
                    <button
                      type="button"
                      data-nav-item="true"
                      title="Recuperar falta"
                      disabled={manualMisses <= 0}
                      onClick={() => registerMiss(partnerKey, cat.id, -1)}
                      className="px-2 py-1 bg-[#1b204d] hover:bg-emerald-950/70 border border-white/15 hover:border-emerald-400/50 text-[11px] font-medium text-emerald-200 disabled:opacity-35 inline-flex items-center gap-1 shadow-[0_2px_0_#090b1d] active:translate-y-[1px] transition-all cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Top Visual Sanctuary: Couple Crest + Synergy Gauge + Comparative Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <RevealBlock order={0} className="lg:col-span-7 flex">
          <div className="w-full bg-[#13163b]/80 backdrop-blur-sm border border-white/15 p-6 flex flex-col sm:flex-row items-center justify-between gap-6 relative overflow-hidden">
            {/* Subtle radial accent */}
            <div className="flex items-center gap-5 min-w-0">
              <div className="relative shrink-0">
                <div className="absolute -inset-2 bg-amber-400/15 blur-xl pointer-events-none" />
                {!imgErrors.crest ? (
                  <img
                    src={PARTNER_AVATARS.crest}
                    alt="Brasão do Casal"
                    referrerPolicy="no-referrer"
                    onError={() => setImgErrors((prev) => ({ ...prev, crest: true }))}
                    className="relative w-24 h-24 object-cover border-2 border-amber-400/45 bg-[#121535] shadow-[0_10px_28px_rgba(0,0,0,0.5)]"
                  />
                ) : (
                  <div className="relative w-24 h-24 bg-[#22285c] border-2 border-amber-400/45 flex items-center justify-center">
                    <Award className="w-10 h-10 text-amber-300" />
                  </div>
                )}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-medium text-amber-200/90">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Santuário do Casal</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-0.5 truncate">
                  {workspace?.coupleName || 'Nosso Lar'}
                </h1>
                <p className="text-xs text-[#a5ade0] mt-1 font-mono tabular-nums">
                  {completedTotal} missões realizadas · {awards.length} troféus na Copa
                </p>

                {/* Combined Duo Star Comparison */}
                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-mono text-rose-300 tabular-nums">
                    <span className="w-2.5 h-2.5 bg-rose-400 inline-block" />
                    {partnerAName}: {totalStarsA}/16 ★
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-cyan-300 tabular-nums">
                    <span className="w-2.5 h-2.5 bg-cyan-400 inline-block" />
                    {partnerBName}: {totalStarsB}/16 ★
                  </span>
                </div>
              </div>
            </div>

            {/* Radial Synergy Ring */}
            <div className="flex flex-col items-center shrink-0 bg-[#0e112e]/75 border border-white/10 px-5 py-4">
              <div className="relative w-24 h-24 flex items-center justify-center">
                <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                  <defs>
                    <linearGradient id="synergyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#fb7185" />
                      <stop offset="50%" stopColor="#c084fc" />
                      <stop offset="100%" stopColor="#22d3ee" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="50"
                    cy="50"
                    r={ringRadius}
                    fill="none"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="6"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r={ringRadius}
                    fill="none"
                    stroke="url(#synergyGrad)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={ringCirc}
                    strokeDashoffset={ringOffset}
                    className="transition-all duration-700"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-lg font-bold font-mono text-white tabular-nums">
                    {synergyPct}%
                  </span>
                  <span className="text-[9px] uppercase tracking-wider text-[#9fa7de]">
                    Sintonia
                  </span>
                </div>
              </div>
              <span className="mt-1.5 text-[11px] font-semibold text-amber-200">
                {synergyRank}
              </span>
            </div>
          </div>
        </RevealBlock>

        {/* Comparative 4-Axis SVG Radar Chart */}
        <RevealBlock order={1} className="lg:col-span-5 flex">
          <div className="w-full bg-[#13163b]/80 backdrop-blur-sm border border-white/15 p-5 flex items-center justify-between gap-4">
            <div className="space-y-2 shrink-0">
              <p className="text-xs font-semibold text-[#9fa7de]">Equilíbrio Visual</p>
              <h2 className="text-base font-bold text-white leading-tight">
                Mapa de Atributos
              </h2>
              <p className="text-[11px] text-[#8d95cc] max-w-[135px]">
                Comparativo em tempo real das 4 áreas da rotina.
              </p>
              <div className="pt-2 space-y-1.5 text-xs">
                <div className="flex items-center gap-2 text-rose-200">
                  <span className="w-3 h-3 bg-rose-400/70 border border-rose-300 inline-block" />
                  <span className="truncate max-w-[110px]">{partnerAName}</span>
                </div>
                <div className="flex items-center gap-2 text-cyan-200">
                  <span className="w-3 h-3 bg-cyan-400/70 border border-cyan-300 inline-block" />
                  <span className="truncate max-w-[110px]">{partnerBName}</span>
                </div>
              </div>
            </div>

            <svg viewBox="0 0 250 220" className="w-full max-w-[235px] h-auto shrink-0">
              {/* 4 Concentric Diamond Rings (1★ to 4★) */}
              {[1, 2, 3, 4].map((ring) => {
                const pts = getPolygonPoints([ring, ring, ring, ring]);
                return (
                  <polygon
                    key={ring}
                    points={pts}
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="1"
                  />
                );
              })}

              {/* Cross Axes */}
              <line
                x1={radarCenter.x}
                y1={radarCenter.y - maxR}
                x2={radarCenter.x}
                y2={radarCenter.y + maxR}
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="1"
              />
              <line
                x1={radarCenter.x - maxR}
                y1={radarCenter.y}
                x2={radarCenter.x + maxR}
                y2={radarCenter.y}
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="1"
              />

              {/* Partner B Polygon */}
              <polygon
                points={polyB}
                fill="rgba(34, 211, 238, 0.24)"
                stroke="#22d3ee"
                strokeWidth="2"
              />
              {/* Partner A Polygon */}
              <polygon
                points={polyA}
                fill="rgba(251, 113, 133, 0.24)"
                stroke="#fb7185"
                strokeWidth="2"
              />

              {/* Vertex dots */}
              {statsB.map((s, idx) => {
                const r = (s.stats.stars / 4) * maxR;
                return (
                  <circle
                    key={`b-${s.id}`}
                    cx={radarCenter.x + axisVectors[idx].dx * r}
                    cy={radarCenter.y + axisVectors[idx].dy * r}
                    r="3"
                    fill="#22d3ee"
                  />
                );
              })}
              {statsA.map((s, idx) => {
                const r = (s.stats.stars / 4) * maxR;
                return (
                  <circle
                    key={`a-${s.id}`}
                    cx={radarCenter.x + axisVectors[idx].dx * r}
                    cy={radarCenter.y + axisVectors[idx].dy * r}
                    r="3"
                    fill="#fb7185"
                  />
                );
              })}

              {/* Axis Labels */}
              {axisVectors.map((ax) => (
                <text
                  key={ax.label}
                  x={ax.lx}
                  y={ax.ly}
                  textAnchor={ax.anchor}
                  fill="#cbd2ff"
                  fontSize="11"
                  fontWeight="600"
                >
                  {ax.label}
                </text>
              ))}
            </svg>
          </div>
        </RevealBlock>
      </div>

      {/* Visual Metallic Insignias Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {insignias.map((ins, idx) => (
          <RevealBlock key={ins.id} order={idx + 2}>
            <div
              className={`h-full p-4 border flex items-center gap-4 transition-colors ${
                ins.unlocked
                  ? 'bg-[#171b4a]/85 border-amber-400/40 shadow-[0_8px_24px_rgba(0,0,0,0.28)]'
                  : 'bg-[#121538]/75 border-white/10 opacity-75'
              }`}
            >
              <InsigniaMedalSvg kind={ins.kind} unlocked={ins.unlocked} />
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-white truncate">{ins.title}</span>
                  <span
                    className={`text-[10px] font-mono uppercase shrink-0 ${
                      ins.unlocked ? 'text-amber-300' : 'text-[#7f87bd]'
                    }`}
                  >
                    {ins.unlocked ? 'Conquistada' : 'Bloqueada'}
                  </span>
                </div>
                <p className="text-xs text-[#9fa7de] line-clamp-1">{ins.desc}</p>
                <div className="space-y-1">
                  <div className="h-1.5 w-full bg-[#0a0c22] overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ${
                        ins.unlocked ? 'bg-amber-400' : 'bg-indigo-400/50'
                      }`}
                      style={{ width: `${Math.max(4, ins.progress)}%` }}
                    />
                  </div>
                  <p className="text-[10px] font-mono text-[#828ac2] tabular-nums">
                    {ins.progressLabel}
                  </p>
                </div>
              </div>
            </div>
          </RevealBlock>
        ))}
      </div>

      {/* Both Visual Partner Profile Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <RevealBlock order={5}>
          {renderPartnerCard(
            'partnerA',
            '1',
            partnerAName,
            PARTNER_AVATARS.partnerA,
            scoreA,
            statsA,
            {
              border: 'border-rose-400/35',
              bannerGrad: 'bg-gradient-to-br from-rose-500/20 via-[#1a1645]/80 to-[#13163b]/90',
              avatarRing: 'border-rose-400/70',
              textAccent: 'text-rose-300',
              xpBar: 'bg-gradient-to-r from-rose-500 to-pink-400',
            }
          )}
        </RevealBlock>
        <RevealBlock order={6}>
          {renderPartnerCard(
            'partnerB',
            '2',
            partnerBName,
            PARTNER_AVATARS.partnerB,
            scoreB,
            statsB,
            {
              border: 'border-cyan-400/35',
              bannerGrad: 'bg-gradient-to-br from-cyan-500/20 via-[#161c4a]/80 to-[#13163b]/90',
              avatarRing: 'border-cyan-400/70',
              textAccent: 'text-cyan-300',
              xpBar: 'bg-gradient-to-r from-indigo-400 to-cyan-400',
            }
          )}
        </RevealBlock>
      </div>
    </div>
  );
};
