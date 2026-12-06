import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Award,
  CheckCircle2,
  Plus,
  Sparkles,
  Target,
  Trash2,
  Trophy,
} from 'lucide-react';
import { useOlar } from '../../context/OlarContext';
import { PARTNER_AVATARS, TabId } from '../../types';
import {
  calculatePartnerScore,
  formatCurrencyBRL,
  getTodayISO,
  isMissionActiveToday,
} from '../../utils/gamification';
import { soundEngine } from '../../utils/sound';
import { KeyCap } from '../KeyCap';
import { RevealBlock } from '../RevealBlock';

interface OverviewViewProps {
  onNavigateTab: (tab: TabId) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({ onNavigateTab }) => {
  const {
    workspace,
    missions,
    transactions,
    awards,
    activePartner,
    setActivePartner,
    toggleMissionComplete,
    addAward,
    deleteAward,
    seedStarterPack,
  } = useOlar();

  const [showAwardForm, setShowAwardForm] = useState(false);
  const [awardTitle, setAwardTitle] = useState('');
  const [awardDesc, setAwardDesc] = useState('');
  const [awardWinner, setAwardWinner] = useState<'partnerA' | 'partnerB' | 'empate'>('partnerA');
  const [awardPoints, setAwardPoints] = useState(50);
  const [awardCategory, setAwardCategory] = useState('Casa');
  const [seeding, setSeeding] = useState(false);
  const awardTitleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onShortcut = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = document.activeElement?.tagName.toLowerCase();
      const typing = tag === 'input' || tag === 'textarea' || tag === 'select';

      if (e.key === 'Escape' && showAwardForm) {
        e.preventDefault();
        soundEngine.playSelect();
        setShowAwardForm(false);
        return;
      }

      if (typing) return;

      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        soundEngine.playSelect();
        setShowAwardForm((prev) => {
          const next = !prev;
          if (next) setTimeout(() => awardTitleInputRef.current?.focus(), 40);
          return next;
        });
      } else if (e.key === '1') {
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
  }, [setActivePartner, showAwardForm]);

  const today = getTodayISO();
  const currentMonth = today.slice(0, 7);

  const monthlyIncome = transactions
    .filter((t) => t.type === 'ganho' && t.date.startsWith(currentMonth))
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyExpense = transactions
    .filter((t) => t.type === 'gasto' && t.date.startsWith(currentMonth))
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyBalance = monthlyIncome - monthlyExpense;

  const activeMissions = missions.filter((m) => isMissionActiveToday(m, today));
  const completedMissionsCount = activeMissions.filter((m) => m.completed).length;
  const pendingToday = activeMissions.filter((m) => !m.completed).slice(0, 4);

  const scoreA = calculatePartnerScore(missions, awards, 'partnerA');
  const scoreB = calculatePartnerScore(missions, awards, 'partnerB');
  const totalScore = Math.max(1, scoreA + scoreB);
  const percentA = Math.round((scoreA / totalScore) * 100);
  const percentB = 100 - percentA;

  const partnerAName = workspace?.partnerAName || 'Parceira';
  const partnerBName = workspace?.partnerBName || 'Parceiro';
  const leaderName =
    scoreA === scoreB ? 'Empate técnico' : scoreA > scoreB ? partnerAName : partnerBName;

  const handleCreateAward = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!awardTitle.trim()) return;
    await addAward({
      title: awardTitle.trim(),
      description: awardDesc.trim(),
      winner: awardWinner,
      pointsBonus: awardPoints,
      category: awardCategory,
      awardedAt: today,
    });
    setAwardTitle('');
    setAwardDesc('');
    setShowAwardForm(false);
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedStarterPack();
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header strip */}
      <RevealBlock order={0}>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/15 pb-6">
        <div>
          <p className="text-xs font-medium text-[#9fa7de]">
            {workspace?.coupleName || 'Nosso Lar'} · Resumo de {currentMonth}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-1">
            Visão Geral
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center bg-[#15183e]/80 backdrop-blur-sm border border-white/15 p-1 gap-1">
            <button
              type="button"
              data-nav-item="true"
              onClick={() => {
                soundEngine.playSelect();
                setActivePartner('partnerA');
              }}
              className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activePartner === 'partnerA'
                  ? 'bg-[#2c3473] text-white'
                  : 'text-[#8991c9] hover:text-white'
              }`}
            >
              <KeyCap label="1" listenKey="1" size="xs" />
              <span>Jogando: {partnerAName}</span>
            </button>
            <button
              type="button"
              data-nav-item="true"
              onClick={() => {
                soundEngine.playSelect();
                setActivePartner('partnerB');
              }}
              className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activePartner === 'partnerB'
                  ? 'bg-[#2c3473] text-white'
                  : 'text-[#8991c9] hover:text-white'
              }`}
            >
              <KeyCap label="2" listenKey="2" size="xs" />
              <span>{partnerBName}</span>
            </button>
          </div>

          {missions.length === 0 && transactions.length === 0 && (
            <button
              type="button"
              data-nav-item="true"
              disabled={seeding}
              onClick={handleSeed}
              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {seeding ? 'Gerando...' : 'Gerar Exemplos Iniciais'}
            </button>
          )}
        </div>
      </div>
      </RevealBlock>

      {/* 4 Key KPI Blocks */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <RevealBlock order={1}>
        <button
          type="button"
          data-nav-item="true"
          onClick={() => {
            soundEngine.playSelect();
            onNavigateTab('dinheiro');
          }}
          className="w-full h-full text-left bg-[#14173c]/75 backdrop-blur-sm hover:bg-[#1c2052]/85 border border-white/15 p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-[#9fa7de]">
            <span>Ganhos do mês</span>
            <ArrowUpRight className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="mt-2.5 text-2xl font-bold text-emerald-300 tabular-nums font-mono">
            {formatCurrencyBRL(monthlyIncome)}
          </p>
        </button>
        </RevealBlock>

        <RevealBlock order={2}>
        <button
          type="button"
          data-nav-item="true"
          onClick={() => {
            soundEngine.playSelect();
            onNavigateTab('dinheiro');
          }}
          className="w-full h-full text-left bg-[#14173c]/75 backdrop-blur-sm hover:bg-[#1c2052]/85 border border-white/15 p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-[#9fa7de]">
            <span>Gastos do mês</span>
            <ArrowDownRight className="w-4 h-4 text-rose-400" />
          </div>
          <p className="mt-2.5 text-2xl font-bold text-rose-300 tabular-nums font-mono">
            {formatCurrencyBRL(monthlyExpense)}
          </p>
        </button>
        </RevealBlock>

        <RevealBlock order={3}>
        <div className="h-full bg-[#14173c]/75 backdrop-blur-sm border border-white/15 p-5">
          <div className="flex items-center justify-between text-xs text-[#9fa7de]">
            <span>Saldo líquido</span>
            <span className="font-mono text-[11px]">
              Meta {formatCurrencyBRL(workspace?.monthlyBudgetLimit || 5000)}
            </span>
          </div>
          <p
            className={`mt-2.5 text-2xl font-bold tabular-nums font-mono ${
              monthlyBalance >= 0 ? 'text-white' : 'text-amber-300'
            }`}
          >
            {formatCurrencyBRL(monthlyBalance)}
          </p>
        </div>
        </RevealBlock>

        <RevealBlock order={4}>
        <button
          type="button"
          data-nav-item="true"
          onClick={() => {
            soundEngine.playSelect();
            onNavigateTab('missoes');
          }}
          className="w-full h-full text-left bg-[#14173c]/75 backdrop-blur-sm hover:bg-[#1c2052]/85 border border-white/15 p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs text-[#9fa7de]">
            <span>Missões ativas</span>
            <Target className="w-4 h-4 text-violet-300" />
          </div>
          <p className="mt-2.5 text-2xl font-bold text-white tabular-nums font-mono">
            {completedMissionsCount}/{activeMissions.length}
          </p>
        </button>
        </RevealBlock>
      </div>

      {/* Main Split: Jogo da Awards + Missões de Hoje */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Jogo da Awards */}
        <RevealBlock order={5} className="lg:col-span-7 flex">
        <section className="w-full bg-[#14173c]/75 backdrop-blur-sm border border-white/15 p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-500/15 border border-amber-400/30 flex items-center justify-center">
                  <Trophy className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">
                    {workspace?.awardsTitle || 'Copa da Casa'}
                  </h2>
                  <p className="text-xs text-[#8e96ce]">
                    Disputa saudável · Liderança atual: <strong className="text-amber-200">{leaderName}</strong>
                  </p>
                </div>
              </div>

              <button
                type="button"
                data-nav-item="true"
                onClick={() => {
                  soundEngine.playSelect();
                  setShowAwardForm((v) => {
                    const next = !v;
                    if (next) setTimeout(() => awardTitleInputRef.current?.focus(), 40);
                    return next;
                  });
                }}
                className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#252c63] hover:bg-[#313b82] border border-[#3f4996] text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Conceder Award</span>
                <KeyCap label="+" listenKey="+" size="xs" />
              </button>
            </div>

            {showAwardForm && (
              <form
                onSubmit={handleCreateAward}
                className="bg-[#121638] border border-[#303875] p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#c5ccf7]">Novo Troféu</span>
                  <button
                    type="button"
                    data-nav-item="true"
                    onClick={() => {
                      soundEngine.playSelect();
                      setShowAwardForm(false);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs text-[#9fa7de] hover:text-white cursor-pointer"
                  >
                    <span>Fechar</span>
                    <KeyCap label="ESC" size="xs" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    ref={awardTitleInputRef}
                    data-nav-item="true"
                    type="text"
                    required
                    value={awardTitle}
                    onChange={(e) => setAwardTitle(e.target.value)}
                    placeholder="Título do prêmio (ex: Chef da Semana)"
                    className="px-3 py-2 bg-[#1a1f4a] border border-[#2f3770] text-sm text-white placeholder:text-[#5c649c] focus:outline-none focus:border-indigo-400"
                  />
                  <select
                    data-nav-item="true"
                    value={awardWinner}
                    onChange={(e) =>
                      setAwardWinner(e.target.value as 'partnerA' | 'partnerB' | 'empate')
                    }
                    className="px-3 py-2 bg-[#1a1f4a] border border-[#2f3770] text-sm text-white focus:outline-none focus:border-indigo-400"
                  >
                    <option value="partnerA">Vencedor: {partnerAName}</option>
                    <option value="partnerB">Vencedor: {partnerBName}</option>
                    <option value="empate">Empate (Divide pontos)</option>
                  </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    data-nav-item="true"
                    type="text"
                    value={awardCategory}
                    onChange={(e) => setAwardCategory(e.target.value)}
                    placeholder="Categoria (ex: Casa)"
                    className="px-3 py-2 bg-[#1a1f4a] border border-[#2f3770] text-sm text-white placeholder:text-[#5c649c] focus:outline-none"
                  />
                  <input
                    data-nav-item="true"
                    type="number"
                    min={0}
                    max={5000}
                    value={awardPoints}
                    onChange={(e) => setAwardPoints(Number(e.target.value))}
                    placeholder="Pontos bônus"
                    className="px-3 py-2 bg-[#1a1f4a] border border-[#2f3770] text-sm text-white font-mono focus:outline-none"
                  />
                  <button
                    type="submit"
                    data-nav-item="true"
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-[#121535] text-xs font-bold transition-colors cursor-pointer"
                  >
                    Registrar Prêmio
                  </button>
                </div>
                <input
                  data-nav-item="true"
                  type="text"
                  value={awardDesc}
                  onChange={(e) => setAwardDesc(e.target.value)}
                  placeholder="Motivo ou conquista (opcional)"
                  className="w-full px-3 py-2 bg-[#1a1f4a] border border-[#2f3770] text-xs text-slate-200 placeholder:text-[#5c649c] focus:outline-none"
                />
              </form>
            )}

            {/* Scoreboard comparison */}
            <div className="bg-[#13173a] border border-[#262d5e] p-5 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={PARTNER_AVATARS.partnerA}
                    alt={partnerAName}
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 object-cover border border-rose-400/50 bg-[#1a1f4a]"
                  />
                  <div>
                    <p className="text-sm font-semibold text-white">{partnerAName}</p>
                    <p className="text-lg font-bold text-rose-300 font-mono tabular-nums">
                      {scoreA} pts
                    </p>
                  </div>
                </div>

                <span className="text-xs font-mono text-[#6971ab]">VS</span>

                <div className="flex items-center gap-3 text-right">
                  <div>
                    <p className="text-sm font-semibold text-white">{partnerBName}</p>
                    <p className="text-lg font-bold text-cyan-300 font-mono tabular-nums">
                      {scoreB} pts
                    </p>
                  </div>
                  <img
                    src={PARTNER_AVATARS.partnerB}
                    alt={partnerBName}
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 object-cover border border-cyan-400/50 bg-[#1a1f4a]"
                  />
                </div>
              </div>

              <div className="h-3 w-full bg-[#0d102b] overflow-hidden flex border border-[#272f61]">
                <div
                  className="h-full bg-gradient-to-r from-rose-500 to-pink-400 transition-all duration-300"
                  style={{ width: `${percentA}%` }}
                />
                <div
                  className="h-full bg-gradient-to-r from-indigo-400 to-cyan-400 transition-all duration-300"
                  style={{ width: `${percentB}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] font-mono text-[#838bc4]">
                <span>{percentA}% da temporada</span>
                <span>{percentB}% da temporada</span>
              </div>
            </div>

            {/* Recent Awards list */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold text-[#9aa2d9]">Troféus recentes</h3>
              {awards.length === 0 ? (
                <p className="text-xs text-[#6f77ad] py-4 border border-dashed border-[#2a3166] text-center">
                  Nenhum troféu concedido ainda. Conclua missões ou registre uma Award acima.
                </p>
              ) : (
                <div className="divide-y divide-[#252b5c] border border-[#252b5c] bg-[#13173a]">
                  {awards.slice(0, 4).map((award) => {
                    const winnerLabel =
                      award.winner === 'partnerA'
                        ? partnerAName
                        : award.winner === 'partnerB'
                          ? partnerBName
                          : 'Empate';
                    return (
                      <div
                        key={award.id}
                        className="px-4 py-3 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Award className="w-4 h-4 text-amber-300 shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-white truncate">
                              {award.title}
                            </p>
                            <p className="text-xs text-[#8088bf] truncate">
                              {winnerLabel} · {award.category} · +{award.pointsBonus} pts · {award.awardedAt}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          data-nav-item="true"
                          aria-label="Remover troféu"
                          onClick={() => deleteAward(award.id)}
                          className="p-1.5 text-[#6f77ad] hover:text-rose-300 transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
        </RevealBlock>

        {/* Right: Quick Missions Snapshot */}
        <RevealBlock order={6} className="lg:col-span-5 flex">
        <section className="w-full bg-[#14173c]/75 backdrop-blur-sm border border-white/15 p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-white">Missões pendentes</h2>
                <p className="text-xs text-[#8e96ce]">
                  Complete tarefas para ganhar pontos na Copa
                </p>
              </div>
              <button
                type="button"
                data-nav-item="true"
                onClick={() => {
                  soundEngine.playSelect();
                  onNavigateTab('missoes');
                }}
                className="text-xs font-medium text-indigo-300 hover:text-white underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                Ver todas
              </button>
            </div>

            {pendingToday.length === 0 ? (
              <div className="border border-dashed border-[#2b336b] p-6 text-center space-y-3">
                <CheckCircle2 className="w-7 h-7 text-emerald-400 mx-auto" />
                <p className="text-sm text-[#c4caf2]">
                  {activeMissions.length === 0
                    ? 'Nenhuma missão ativa cadastrada para hoje.'
                    : 'Todas as missões ativas de hoje foram concluídas!'}
                </p>
                <button
                  type="button"
                  data-nav-item="true"
                  onClick={() => {
                    soundEngine.playSelect();
                    onNavigateTab('missoes');
                  }}
                  className="px-4 py-2 bg-[#252d66] hover:bg-[#313b82] text-xs font-semibold text-white cursor-pointer"
                >
                  Abrir Missões
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {pendingToday.map((mission) => (
                  <button
                    key={mission.id}
                    type="button"
                    data-nav-item="true"
                    onClick={() => toggleMissionComplete(mission)}
                    className="w-full text-left bg-[#13173a] hover:bg-[#1a1f4d] border border-[#283066] p-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {mission.title}
                      </p>
                      <p className="text-xs text-[#848cc4] mt-0.5">
                        {mission.category.toUpperCase()} · {mission.subCategory} · +{mission.points} pts
                      </p>
                    </div>
                    <span className="shrink-0 w-5 h-5 border border-[#4c569e] flex items-center justify-center text-transparent hover:border-emerald-400">
                      ✓
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-[#252b5c] flex items-center justify-between text-xs text-[#848cc4]">
            <span className="inline-flex items-center gap-1.5">
              <span>Abas:</span>
              <KeyCap label="Q" size="xs" />
              <KeyCap label="E" size="xs" />
              <span className="ml-2">Perfil:</span>
              <KeyCap label="1" size="xs" />
              <KeyCap label="2" size="xs" />
            </span>
            <span className="font-mono text-[#a3ace6]">
              {activePartner === 'partnerA' ? partnerAName : partnerBName}
            </span>
          </div>
        </section>
        </RevealBlock>
      </div>
    </div>
  );
};
