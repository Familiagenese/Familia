import React, { useState } from 'react';
import {
  Award,
  Briefcase,
  BookOpen,
  Dumbbell,
  Flame,
  Home,
  Minus,
  Plus,
  ShieldCheck,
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

const CATEGORIES: {
  id: Exclude<MissionCategory, 'outros'>;
  label: string;
  icon: React.FC<{ className?: string }>;
  accent: string;
}[] = [
  { id: 'casa', label: 'Casa', icon: Home, accent: 'text-rose-300' },
  { id: 'trabalho', label: 'Trabalho', icon: Briefcase, accent: 'text-sky-300' },
  { id: 'estudo', label: 'Estudo', icon: BookOpen, accent: 'text-violet-300' },
  { id: 'fisico', label: 'Físico', icon: Dumbbell, accent: 'text-emerald-300' },
];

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

  // Dynamic unlocked couple insignias
  const insignias = [
    {
      id: 'home_team',
      title: 'Dupla em Sintonia',
      desc: '5+ missões concluídas em conjunto',
      unlocked: completedTotal >= 5,
      icon: Flame,
    },
    {
      id: 'green_ledger',
      title: 'Cofre Equilibrado',
      desc: 'Ganhos maiores que gastos registrados',
      unlocked: totalIncome > 0 && totalIncome >= totalExpense,
      icon: ShieldCheck,
    },
    {
      id: 'trophy_hunters',
      title: 'Colecionadores de Awards',
      desc: 'Pelo menos 1 prêmio na Copa da Casa',
      unlocked: awards.length >= 1,
      icon: Award,
    },
  ];

  const renderPartnerCard = (
    partnerKey: PartnerKey,
    name: string,
    avatarUrl: string,
    score: number,
    borderAccent: string
  ) => {
    const isCurrent = activePartner === partnerKey;
    const catResults = CATEGORIES.map((c) => ({
      ...c,
      stats: calculateCategoryStars(missions, workspace, partnerKey, c.id),
    }));

    const avgPct =
      catResults.reduce((acc, c) => acc + (c.stats.stars / 4) * 100, 0) / catResults.length;
    const overallStatus = getStatusLabel(avgPct, workspace);

    return (
      <section className={`bg-[#171b42] border ${borderAccent} p-6 space-y-6`}>
        {/* Partner header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {!imgErrors[partnerKey] ? (
              <img
                src={avatarUrl}
                alt={name}
                referrerPolicy="no-referrer"
                onError={() => setImgErrors((prev) => ({ ...prev, [partnerKey]: true }))}
                className="w-16 h-16 object-cover border border-[#3a4385] bg-[#121535]"
              />
            ) : (
              <div className="w-16 h-16 bg-[#232961] border border-[#3a4385] flex items-center justify-center text-xl font-bold text-white">
                {name.slice(0, 1).toUpperCase()}
              </div>
            )}

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-white">{name}</h2>
                {isCurrent && (
                  <span className="text-[11px] font-mono text-emerald-300">· Ativo agora</span>
                )}
              </div>
              <p className="text-xs text-[#8f97cf] mt-0.5">
                Ritmo atual: <strong className="text-white">{overallStatus}</strong> ·{' '}
                <span className="font-mono">{score} pts</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            data-nav-item="true"
            onClick={() => {
              soundEngine.playSelect();
              setActivePartner(partnerKey);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              isCurrent
                ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                : 'bg-[#21275c] hover:bg-[#2c3475] border-[#39428c] text-white'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            {isCurrent ? 'Sessão Ativa' : 'Selecionar Perfil'}
          </button>
        </div>

        {/* 1 to 4 Star Levels per Category */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-[#8c94cc]">
            <span>Níveis por categoria (1 a 4 estrelas)</span>
            <span>Faltas reduzem estrelas</span>
          </div>

          <div className="divide-y divide-[#252b5c] border border-[#252b5c] bg-[#13173a]">
            {catResults.map((cat) => {
              const Icon = cat.icon;
              const { stars, completed, total, overdue, manualMisses } = cat.stats;
              const catPct = total > 0 ? Math.round((completed / total) * 100) : stars * 25;
              const catStatus = getStatusLabel(catPct, workspace);

              return (
                <div
                  key={cat.id}
                  className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${cat.accent} shrink-0`} />
                    <div>
                      <p className="text-sm font-medium text-white">
                        {cat.label}{' '}
                        <span className="text-xs font-normal text-[#8088bf]">· {catStatus}</span>
                      </p>
                      <p className="text-[11px] text-[#6d75ab] font-mono tabular-nums">
                        {completed}/{total} concluídas · {overdue} atrasadas · {manualMisses} faltas
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3">
                    {/* 4 Stars */}
                    <div className="flex items-center gap-1" aria-label={`${stars} de 4 estrelas`}>
                      {[1, 2, 3, 4].map((n) => (
                        <Star
                          key={n}
                          className={`w-4 h-4 ${
                            n <= stars
                              ? 'text-amber-300 fill-amber-300'
                              : 'text-[#31386b]'
                          }`}
                        />
                      ))}
                    </div>

                    {/* Penalty / Recovery controls */}
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        data-nav-item="true"
                        title="Registrar falta na categoria (perde estrela)"
                        onClick={() => registerMiss(partnerKey, cat.id, 1)}
                        className="px-2 py-1 bg-[#1e2454] hover:bg-rose-900/50 border border-[#323a75] text-[11px] text-rose-200 flex items-center gap-0.5 cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                        Falta
                      </button>
                      <button
                        type="button"
                        data-nav-item="true"
                        title="Recuperar falta"
                        disabled={manualMisses <= 0}
                        onClick={() => registerMiss(partnerKey, cat.id, -1)}
                        className="px-2 py-1 bg-[#1e2454] hover:bg-emerald-900/50 border border-[#323a75] text-[11px] text-emerald-200 disabled:opacity-35 flex items-center gap-0.5 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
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
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Couple Banner & Insignias */}
      <div className="bg-[#171b42] border border-[#2b3268] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          {!imgErrors.crest ? (
            <img
              src={PARTNER_AVATARS.crest}
              alt="Brasão do Casal"
              referrerPolicy="no-referrer"
              onError={() => setImgErrors((prev) => ({ ...prev, crest: true }))}
              className="w-20 h-20 object-cover border border-amber-400/35 bg-[#121535] shrink-0"
            />
          ) : (
            <div className="w-20 h-20 bg-[#22285c] border border-amber-400/35 flex items-center justify-center shrink-0">
              <Award className="w-8 h-8 text-amber-300" />
            </div>
          )}

          <div>
            <p className="text-xs font-medium text-[#8f97cf]">Perfil do Casal</p>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {workspace?.coupleName || 'Nosso Lar'}
            </h1>
            <p className="text-xs text-[#8c94cc] mt-1 font-mono tabular-nums">
              {completedTotal} missões realizadas juntos · {awards.length} troféus conquistados
            </p>
          </div>
        </div>

        {/* Insignias row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {insignias.map((ins) => {
            const Icon = ins.icon;
            return (
              <div
                key={ins.id}
                className={`p-3.5 border transition-colors ${
                  ins.unlocked
                    ? 'bg-[#1d2254] border-amber-400/40'
                    : 'bg-[#13173a] border-[#242a59] opacity-55'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Icon
                    className={`w-4 h-4 ${
                      ins.unlocked ? 'text-amber-300' : 'text-[#666ea3]'
                    }`}
                  />
                  <span className="text-xs font-semibold text-white">{ins.title}</span>
                </div>
                <p className="text-[11px] text-[#8f97cf] mt-1">{ins.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Both Partners Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {renderPartnerCard(
          'partnerA',
          partnerAName,
          PARTNER_AVATARS.partnerA,
          scoreA,
          'border-rose-400/30'
        )}
        {renderPartnerCard(
          'partnerB',
          partnerBName,
          PARTNER_AVATARS.partnerB,
          scoreB,
          'border-cyan-400/30'
        )}
      </div>
    </div>
  );
};
