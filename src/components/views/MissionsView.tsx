import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  Briefcase,
  CalendarRange,
  Check,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Home,
  Layers,
  Plus,
  Repeat,
  Trash2,
} from 'lucide-react';
import { useOlar } from '../../context/OlarContext';
import {
  MISSION_SUBCATEGORIES,
  MissionCategory,
  MissionFrequency,
} from '../../types';
import {
  getStatusLabel,
  getTodayISO,
  isMissionActiveToday,
  isMissionOverdue,
} from '../../utils/gamification';
import { soundEngine } from '../../utils/sound';
import { KeyCap } from '../KeyCap';
import { RevealBlock } from '../RevealBlock';

const TOP_CATEGORIES: {
  id: Exclude<MissionCategory, 'outros'>;
  label: string;
  strokeColor: string;
  trackColor: string;
  iconColor: string;
}[] = [
  {
    id: 'casa',
    label: 'Casa',
    strokeColor: '#f472b6',
    trackColor: 'rgba(244,114,182,0.16)',
    iconColor: '#f9a8d4',
  },
  {
    id: 'trabalho',
    label: 'Trabalho',
    strokeColor: '#38bdf8',
    trackColor: 'rgba(56,189,248,0.16)',
    iconColor: '#7dd3fc',
  },
  {
    id: 'estudo',
    label: 'Estudo',
    strokeColor: '#c084fc',
    trackColor: 'rgba(192,132,252,0.16)',
    iconColor: '#d8b4fe',
  },
  {
    id: 'fisico',
    label: 'Físico',
    strokeColor: '#34d399',
    trackColor: 'rgba(52,211,153,0.16)',
    iconColor: '#6ee7b7',
  },
];

const MENU_CATEGORIES: {
  id: MissionCategory;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'casa', label: 'Casa', icon: Home },
  { id: 'trabalho', label: 'Trabalho', icon: Briefcase },
  { id: 'estudo', label: 'Estudo', icon: BookOpen },
  { id: 'fisico', label: 'Físico', icon: Dumbbell },
  { id: 'outros', label: 'Outros', icon: Layers },
];

const FREQUENCY_LABELS: Record<MissionFrequency, string> = {
  unica: 'Única',
  diaria: 'Diária',
  semanal: 'Semanal',
  mensal: 'Mensal',
  anual: 'Anual',
};

/** Solid custom vector glyphs rendered cleanly inside the thin donut chart */
const SolidCategoryGlyph: React.FC<{
  category: Exclude<MissionCategory, 'outros'>;
  color: string;
}> = ({ category, color }) => {
  if (category === 'casa') {
    return (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill={color} aria-hidden="true">
        <path d="M12 3.2 2.8 10.7a.8.8 0 0 0 .5 1.4H5v7.9c0 .55.45 1 1 1h4.2v-5.5h3.6V21H18c.55 0 1-.45 1-1v-7.9h1.7a.8.8 0 0 0 .5-1.4L12 3.2Z" />
      </svg>
    );
  }
  if (category === 'trabalho') {
    return (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill={color} aria-hidden="true">
        <path d="M9 3.5C7.9 3.5 7 4.4 7 5.5V7H4.5C3.4 7 2.5 7.9 2.5 9v3.2c0 .4.3.7.7.8l8.8 1.5 8.8-1.5c.4-.1.7-.4.7-.8V9c0-1.1-.9-2-2-2H17V5.5c0-1.1-.9-2-2-2H9Zm0 2h6V7H9V5.5Zm-6.5 9.1V19c0 1.1.9 2 2 2h15c1.1 0 2-.9 2-2v-4.4l-9.1 1.5a2 2 0 0 1-.8 0l-9.1-1.5Z" />
      </svg>
    );
  }
  if (category === 'estudo') {
    return (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill={color} aria-hidden="true">
        <path d="M11.2 5.4A5.5 5.5 0 0 0 3 4.8a1 1 0 0 0-.5.87v12.8a1 1 0 0 0 1.2.98 6.5 6.5 0 0 1 7.5 1.9V5.4Zm1.6 0v15.95a6.5 6.5 0 0 1 7.5-1.9 1 1 0 0 0 1.2-.98V5.67a1 1 0 0 0-.5-.87 5.5 5.5 0 0 0-8.2.6Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill={color} aria-hidden="true">
      <path d="M5.5 7A1.5 1.5 0 0 0 4 8.5v2H2.5a1 1 0 0 0 0 2H4v2a1.5 1.5 0 0 0 3 0v-2h10v2a1.5 1.5 0 0 0 3 0v-2h1.5a1 1 0 1 0 0-2H20v-2a1.5 1.5 0 0 0-3 0v2H7v-2A1.5 1.5 0 0 0 5.5 7Z" />
    </svg>
  );
};

export const MissionsView: React.FC = () => {
  const { workspace, missions, addMission, toggleMissionComplete, deleteMission } = useOlar();

  const [activeCategory, setActiveCategory] = useState<MissionCategory>('casa');
  const [menuLevel, setMenuLevel] = useState<'main' | 'sub'>('main');
  const [activeSubFilter, setActiveSubFilter] = useState<string>('Todas');
  const [mainIdx, setMainIdx] = useState(0);
  const [subIdx, setSubIdx] = useState(0);
  const [onlyActiveWindow, setOnlyActiveWindow] = useState(false);

  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [formCategory, setFormCategory] = useState<MissionCategory>('casa');
  const [formSubCategory, setFormSubCategory] = useState(MISSION_SUBCATEGORIES.casa[0]);
  const [frequency, setFrequency] = useState<MissionFrequency>('diaria');
  const [activeStartDate, setActiveStartDate] = useState(getTodayISO());
  const [activeEndDate, setActiveEndDate] = useState(getTodayISO().slice(0, 7) + '-28');
  const [assignedTo, setAssignedTo] = useState<'partnerA' | 'partnerB' | 'ambos'>('ambos');
  const [points, setPoints] = useState(25);

  const menuZoneRef = useRef<HTMLDivElement>(null);
  const rightPanelRef = useRef<HTMLDivElement>(null);
  const pendingMenuFocusRef = useRef<'main' | 'sub' | null>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const subMenuOptions = [
    'Todas',
    'Pendentes',
    'Concluídas',
    'Recorrentes',
    ...MISSION_SUBCATEGORIES[activeCategory],
  ];

  useEffect(() => {
    setFormSubCategory(MISSION_SUBCATEGORIES[formCategory][0]);
  }, [formCategory]);

  const focusMenuButton = (level: 'main' | 'sub', index: number) => {
    const selector =
      level === 'main' ? `[data-menu-main-idx="${index}"]` : `[data-menu-sub-idx="${index}"]`;
    const target = menuZoneRef.current?.querySelector<HTMLButtonElement>(selector);
    if (target) {
      target.focus({ preventScroll: true });
    }
  };

  const flushPendingMenuFocus = () => {
    const pending = pendingMenuFocusRef.current;
    if (!pending) return;
    pendingMenuFocusRef.current = null;
    requestAnimationFrame(() => {
      focusMenuButton(pending, pending === 'sub' ? subIdx : mainIdx);
    });
  };

  const navigateVerticalMenu = (dir: 'up' | 'down' | 'left' | 'right') => {
    if (menuLevel === 'main') {
      if (dir === 'up') {
        const next = (mainIdx - 1 + MENU_CATEGORIES.length) % MENU_CATEGORIES.length;
        setMainIdx(next);
        setActiveCategory(MENU_CATEGORIES[next].id);
        setActiveSubFilter('Todas');
        soundEngine.playSelect();
        requestAnimationFrame(() => focusMenuButton('main', next));
      } else if (dir === 'down') {
        const next = (mainIdx + 1) % MENU_CATEGORIES.length;
        setMainIdx(next);
        setActiveCategory(MENU_CATEGORIES[next].id);
        setActiveSubFilter('Todas');
        soundEngine.playSelect();
        requestAnimationFrame(() => focusMenuButton('main', next));
      } else if (dir === 'right') {
        pendingMenuFocusRef.current = 'sub';
        menuZoneRef.current?.focus({ preventScroll: true });
        setMenuLevel('sub');
        setSubIdx(0);
        setActiveSubFilter('Todas');
        soundEngine.playSubmenuSlide(true);
      }
    } else {
      if (dir === 'up') {
        const next = (subIdx - 1 + subMenuOptions.length) % subMenuOptions.length;
        setSubIdx(next);
        setActiveSubFilter(subMenuOptions[next]);
        soundEngine.playSelect();
        requestAnimationFrame(() => focusMenuButton('sub', next));
      } else if (dir === 'down') {
        const next = (subIdx + 1) % subMenuOptions.length;
        setSubIdx(next);
        setActiveSubFilter(subMenuOptions[next]);
        soundEngine.playSelect();
        requestAnimationFrame(() => focusMenuButton('sub', next));
      } else if (dir === 'right') {
        const firstTaskBtn = rightPanelRef.current?.querySelector<HTMLElement>(
          '[data-nav-item="true"]:not([disabled])'
        );
        if (firstTaskBtn) {
          firstTaskBtn.focus({ preventScroll: true });
          soundEngine.playSelect();
        }
      } else if (dir === 'left') {
        pendingMenuFocusRef.current = 'main';
        menuZoneRef.current?.focus({ preventScroll: true });
        setMenuLevel('main');
        soundEngine.playSubmenuSlide(false);
      }
    }
  };

  useEffect(() => {
    const el = menuZoneRef.current;
    if (!el) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        navigateVerticalMenu('up');
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        navigateVerticalMenu('down');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        navigateVerticalMenu('right');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        navigateVerticalMenu('left');
      }
    };

    const handleCustom = (e: Event) => {
      const dir = (e as CustomEvent<'up' | 'down' | 'left' | 'right'>).detail;
      navigateVerticalMenu(dir);
    };

    el.addEventListener('keydown', handleKey);
    el.addEventListener('kbd-nav', handleCustom);
    return () => {
      el.removeEventListener('keydown', handleKey);
      el.removeEventListener('kbd-nav', handleCustom);
    };
  });

  // Allow pressing Left/A from the leftmost control of the Tasks panel to jump back to the active submenu item
  useEffect(() => {
    const panel = rightPanelRef.current;
    if (!panel) return;

    const handleLeftEdge = (e: Event) => {
      const active = document.activeElement as HTMLElement | null;
      if (!active || !panel.contains(active)) return;
      const activeRect = active.getBoundingClientRect();
      const acx = activeRect.left + activeRect.width / 2;
      const acy = activeRect.top + activeRect.height / 2;

      const items = Array.from(
        panel.querySelectorAll<HTMLElement>('[data-nav-item="true"]:not([disabled])')
      );
      const hasLeftSibling = items.some((item) => {
        if (item === active) return false;
        const r = item.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        return Math.abs(cy - acy) < 42 && cx < acx - 16;
      });

      if (!hasLeftSibling) {
        e.preventDefault();
        soundEngine.playSelect();
        focusMenuButton(menuLevel, menuLevel === 'sub' ? subIdx : mainIdx);
      }
    };

    panel.addEventListener('kbd-left-edge', handleLeftEdge);
    return () => panel.removeEventListener('kbd-left-edge', handleLeftEdge);
  }, [menuLevel, subIdx, mainIdx]);

  // Action keyboard shortcuts: '+' opens Add Mission, 'F' toggles active window filter, 'Escape' closes form
  useEffect(() => {
    const onShortcut = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = document.activeElement?.tagName.toLowerCase();
      const typing = tag === 'input' || tag === 'textarea' || tag === 'select';

      if (e.key === 'Escape' && showAddForm) {
        e.preventDefault();
        soundEngine.playSelect();
        setShowAddForm(false);
        return;
      }

      if (typing) return;

      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        soundEngine.playSelect();
        setFormCategory(activeCategory);
        setShowAddForm((prev) => {
          const next = !prev;
          if (next) {
            setTimeout(() => titleInputRef.current?.focus(), 40);
          }
          return next;
        });
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        soundEngine.playSelect();
        setOnlyActiveWindow((prev) => !prev);
      }
    };

    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  }, [activeCategory, showAddForm]);

  const handleCreateMission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await addMission({
      title: title.trim(),
      description: description.trim(),
      category: formCategory,
      subCategory: formSubCategory,
      frequency,
      activeStartDate,
      activeEndDate: activeEndDate >= activeStartDate ? activeEndDate : activeStartDate,
      assignedTo,
      completed: false,
      completedBy: '',
      points,
    });
    setTitle('');
    setDescription('');
    setShowAddForm(false);
    setActiveCategory(formCategory);
    setActiveSubFilter('Todas');
  };

  const today = getTodayISO();

  const filteredMissions = missions.filter((m) => {
    if (m.category !== activeCategory) return false;
    if (onlyActiveWindow && !isMissionActiveToday(m, today)) return false;
    if (activeSubFilter === 'Todas') return true;
    if (activeSubFilter === 'Pendentes') return !m.completed;
    if (activeSubFilter === 'Concluídas') return m.completed;
    if (activeSubFilter === 'Recorrentes') return m.frequency !== 'unica';
    return m.subCategory === activeSubFilter;
  });

  const partnerAName = workspace?.partnerAName || 'Parceira';
  const partnerBName = workspace?.partnerBName || 'Parceiro';

  const getAssigneeName = (who: 'partnerA' | 'partnerB' | 'ambos') => {
    if (who === 'partnerA') return partnerAName;
    if (who === 'partnerB') return partnerBName;
    return 'Ambos';
  };

  return (
    <div className="min-h-[calc(100vh-72px)] w-full">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Top Row: 4 Side-by-Side Category Donut Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TOP_CATEGORIES.map((cat, idx) => {
            const catMissions = missions.filter((m) => m.category === cat.id);
            const completedCount = catMissions.filter((m) => m.completed).length;
            const totalCount = catMissions.length;
            const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
            const statusText = getStatusLabel(pct, workspace);

            const radius = 25;
            const circumference = 2 * Math.PI * radius;
            const strokeDashoffset = circumference - (pct / 100) * circumference;
            const isSelected = activeCategory === cat.id;

            return (
              <RevealBlock key={cat.id} order={idx}>
                <button
                  type="button"
                  data-nav-item="true"
                  onClick={() => {
                    soundEngine.playSelect();
                    setActiveCategory(cat.id);
                    setMainIdx(idx);
                    setActiveSubFilter('Todas');
                  }}
                  className={`w-full text-left p-5 bg-[#141130]/75 backdrop-blur-sm border transition-all cursor-pointer flex items-center gap-4 ${
                    isSelected
                      ? 'border-white/40 bg-[#1e1842]/85'
                      : 'border-white/15 hover:border-white/30'
                  }`}
                >
                  {/* Thin Donut Chart with Solid Center Icon */}
                  <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                    <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                      <circle
                        cx="32"
                        cy="32"
                        r={radius}
                        fill="none"
                        stroke={cat.trackColor}
                        strokeWidth="3.5"
                      />
                      <circle
                        cx="32"
                        cy="32"
                        r={radius}
                        fill="none"
                        stroke={cat.strokeColor}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        className="transition-all duration-500"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <SolidCategoryGlyph category={cat.id} color={cat.iconColor} />
                    </div>
                  </div>

                  {/* Title (x/y) and smaller status subtitle */}
                  <div className="min-w-0">
                    <p className="text-base font-bold text-white tracking-tight truncate tabular-nums">
                      {cat.label} ({completedCount}/{totalCount})
                    </p>
                    <p className="text-xs text-[#b5add9] mt-0.5 truncate">{statusText}</p>
                  </div>
                </button>
              </RevealBlock>
            );
          })}
        </div>

        {/* Action Toolbar */}
        <RevealBlock order={4}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
          <div>
            <h1 className="text-xl font-bold text-white">Missões e Rotina</h1>
            <p className="text-xs text-[#c2b8e0] flex flex-wrap items-center gap-1.5 mt-0.5">
              <span>Navegue no menu com</span>
              <KeyCap label="↑" size="xs" />
              <KeyCap label="↓" size="xs" />
              <KeyCap label="→" size="xs" />
              <span>para submenus e tasks</span>
              <KeyCap label="←" size="xs" />
              <span>para voltar</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-[#d6cef0] cursor-pointer">
              <input
                data-nav-item="true"
                type="checkbox"
                checked={onlyActiveWindow}
                onChange={(e) => setOnlyActiveWindow(e.target.checked)}
                className="w-4 h-4 accent-pink-400"
              />
              <span>Somente hoje</span>
              <KeyCap label="F" listenKey="f" size="xs" />
            </label>

            <button
              type="button"
              data-nav-item="true"
              onClick={() => {
                soundEngine.playSelect();
                setFormCategory(activeCategory);
                setShowAddForm((v) => {
                  const next = !v;
                  if (next) setTimeout(() => titleInputRef.current?.focus(), 40);
                  return next;
                });
              }}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-pink-500 hover:bg-pink-400 text-[#190c21] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Adicionar Missão</span>
              <KeyCap label="+" listenKey="+" size="xs" />
            </button>
          </div>
        </div>
        </RevealBlock>

        {/* Add Mission Form */}
        {showAddForm && (
          <form
            onSubmit={handleCreateMission}
            className="bg-[#181436]/90 border border-white/20 p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-bold text-white">Nova Missão</h2>
              <button
                type="button"
                data-nav-item="true"
                onClick={() => {
                  soundEngine.playSelect();
                  setShowAddForm(false);
                }}
                className="inline-flex items-center gap-1.5 text-xs text-[#c2b8e0] hover:text-white cursor-pointer"
              >
                <span>Fechar</span>
                <KeyCap label="ESC" size="xs" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] text-[#c2b8e0] mb-1">Título</label>
                <input
                  ref={titleInputRef}
                  data-nav-item="true"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Regar plantas, Estudar inglês..."
                  className="w-full px-3 py-2 bg-[#120f29] border border-white/15 text-sm text-white placeholder:text-[#7c74a3] focus:outline-none focus:border-pink-400"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#c2b8e0] mb-1">Categoria</label>
                <select
                  data-nav-item="true"
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as MissionCategory)}
                  className="w-full px-3 py-2 bg-[#120f29] border border-white/15 text-sm text-white focus:outline-none"
                >
                  {MENU_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-[#c2b8e0] mb-1">Subcategoria</label>
                <select
                  data-nav-item="true"
                  value={formSubCategory}
                  onChange={(e) => setFormSubCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-[#120f29] border border-white/15 text-sm text-white focus:outline-none"
                >
                  {MISSION_SUBCATEGORIES[formCategory].map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-[#c2b8e0] mb-1">Recorrência</label>
                <select
                  data-nav-item="true"
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value as MissionFrequency)}
                  className="w-full px-3 py-2 bg-[#120f29] border border-white/15 text-sm text-white focus:outline-none"
                >
                  <option value="unica">Única</option>
                  <option value="diaria">Diária</option>
                  <option value="semanal">Semanal</option>
                  <option value="mensal">Mensal</option>
                  <option value="anual">Anual</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
              <div>
                <label className="block text-[11px] text-[#c2b8e0] mb-1">
                  Aparece a partir de
                </label>
                <input
                  data-nav-item="true"
                  type="date"
                  required
                  value={activeStartDate}
                  onChange={(e) => setActiveStartDate(e.target.value)}
                  className="w-full px-3 py-2 bg-[#120f29] border border-white/15 text-sm text-white font-mono focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#c2b8e0] mb-1">Realizar até</label>
                <input
                  data-nav-item="true"
                  type="date"
                  required
                  value={activeEndDate}
                  onChange={(e) => setActiveEndDate(e.target.value)}
                  className="w-full px-3 py-2 bg-[#120f29] border border-white/15 text-sm text-white font-mono focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#c2b8e0] mb-1">Responsável</label>
                <select
                  data-nav-item="true"
                  value={assignedTo}
                  onChange={(e) =>
                    setAssignedTo(e.target.value as 'partnerA' | 'partnerB' | 'ambos')
                  }
                  className="w-full px-3 py-2 bg-[#120f29] border border-white/15 text-sm text-white focus:outline-none"
                >
                  <option value="ambos">Ambos</option>
                  <option value="partnerA">{partnerAName}</option>
                  <option value="partnerB">{partnerBName}</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-[#c2b8e0] mb-1">Pontos</label>
                <input
                  data-nav-item="true"
                  type="number"
                  min={1}
                  max={500}
                  value={points}
                  onChange={(e) => setPoints(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-[#120f29] border border-white/15 text-sm text-white font-mono focus:outline-none"
                />
              </div>

              <button
                type="submit"
                data-nav-item="true"
                className="px-4 py-2 bg-emerald-400 hover:bg-emerald-300 text-[#0e122b] text-xs font-bold transition-colors cursor-pointer"
              >
                Criar Missão
              </button>
            </div>

            <input
              data-nav-item="true"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalhes adicionais da missão (opcional)"
              className="w-full px-3 py-2 bg-[#120f29] border border-white/15 text-xs text-slate-200 placeholder:text-[#7c74a3] focus:outline-none"
            />
          </form>
        )}

        {/* Bottom Split: Left Vertical Menu (with slide-to-right submenu) + Right Task List */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Vertical Category Menu */}
          <RevealBlock order={5} className="lg:col-span-4">
          <div
            ref={menuZoneRef}
            data-kbd-zone="hierarchical"
            tabIndex={0}
            className="bg-[#14112e]/80 backdrop-blur-sm border border-white/15 overflow-hidden focus:outline-none"
          >
            <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between text-xs text-[#c2b8e0]">
              <span>{menuLevel === 'main' ? 'Categorias' : 'Subcategorias'}</span>
              <span className="inline-flex items-center gap-1">
                <KeyCap label="↑" size="xs" />
                <KeyCap label="↓" size="xs" />
                <KeyCap label="→" size="xs" />
                <KeyCap label="←" size="xs" />
              </span>
            </div>

            <div className="relative min-h-[300px] overflow-hidden">
              <AnimatePresence mode="wait" initial={false} onExitComplete={flushPendingMenuFocus}>
                {menuLevel === 'main' ? (
                  <motion.div
                    key="missions-main-menu"
                    initial={{ x: -40, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: -40, opacity: 0 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="p-2 space-y-1"
                  >
                    {MENU_CATEGORIES.map((cat, idx) => {
                      const Icon = cat.icon;
                      const isActive = activeCategory === cat.id;
                      const count = missions.filter((m) => m.category === cat.id).length;

                      return (
                        <button
                          key={cat.id}
                          type="button"
                          data-nav-item="true"
                          data-menu-main-idx={idx}
                          onClick={() => {
                            pendingMenuFocusRef.current = 'sub';
                            menuZoneRef.current?.focus({ preventScroll: true });
                            setMainIdx(idx);
                            setActiveCategory(cat.id);
                            setActiveSubFilter('Todas');
                            setMenuLevel('sub');
                            setSubIdx(0);
                            soundEngine.playSubmenuSlide(true);
                          }}
                          className={`w-full px-3.5 py-3 flex items-center justify-between text-sm font-medium transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-white/15 text-white'
                              : 'text-[#c3b9e0] hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          <span className="flex items-center gap-3">
                            <Icon className="w-4 h-4 text-pink-300" />
                            <span>{cat.label}</span>
                          </span>
                          <span className="flex items-center gap-2 text-xs font-mono text-[#a69cc9]">
                            {count}
                            <ChevronRight className="w-4 h-4" />
                          </span>
                        </button>
                      );
                    })}
                  </motion.div>
                ) : (
                  <motion.div
                    key={`missions-sub-${activeCategory}`}
                    initial={{ x: 48, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: 48, opacity: 0 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="p-2 space-y-1"
                  >
                    <button
                      type="button"
                      data-nav-item="true"
                      onClick={() => {
                        pendingMenuFocusRef.current = 'main';
                        menuZoneRef.current?.focus({ preventScroll: true });
                        setMenuLevel('main');
                        soundEngine.playSubmenuSlide(false);
                      }}
                      className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-xs font-semibold text-pink-300 hover:text-white border-b border-white/10 mb-1 cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <ChevronLeft className="w-3.5 h-3.5" />
                        Voltar · {MENU_CATEGORIES.find((c) => c.id === activeCategory)?.label}
                      </span>
                      <KeyCap label="←" size="xs" />
                    </button>

                    {subMenuOptions.map((sub, idx) => {
                      const active = activeSubFilter === sub;
                      return (
                        <button
                          key={sub}
                          type="button"
                          data-nav-item="true"
                          data-menu-sub-idx={idx}
                          onClick={() => {
                            setSubIdx(idx);
                            setActiveSubFilter(sub);
                            soundEngine.playSelect();
                          }}
                          className={`w-full px-3.5 py-2.5 text-left text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                            active
                              ? 'bg-white/15 text-white'
                              : 'text-[#c3b9e0] hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          <span>{sub}</span>
                          {active && <ChevronRight className="w-3.5 h-3.5 text-pink-300/80" />}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
          </RevealBlock>

          {/* Right Panel: Tasks */}
          <RevealBlock order={6} className="lg:col-span-8">
          <div
            ref={rightPanelRef}
            className="bg-[#14112e]/80 backdrop-blur-sm border border-white/15 p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-white">
                  Tasks · {MENU_CATEGORIES.find((c) => c.id === activeCategory)?.label} ·{' '}
                  <span className="text-pink-300">{activeSubFilter}</span>
                </h2>
                <p className="text-xs text-[#b7add9]">
                  {filteredMissions.length} tarefa(s) listada(s)
                </p>
              </div>
              {menuLevel === 'sub' && (
                <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-[#b7add9]">
                  <KeyCap label="→" size="xs" />
                  <span>Ir às tasks</span>
                </span>
              )}
            </div>

            {filteredMissions.length === 0 ? (
              <div className="border border-dashed border-white/20 p-8 text-center space-y-3">
                <p className="text-sm text-[#d1c7ec]">
                  Nenhuma task encontrada para este filtro.
                </p>
                <button
                  type="button"
                  data-nav-item="true"
                  onClick={() => {
                    setFormCategory(activeCategory);
                    setShowAddForm(true);
                    setTimeout(() => titleInputRef.current?.focus(), 40);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-pink-500 hover:bg-pink-400 text-[#190c21] text-xs font-bold cursor-pointer"
                >
                  <span>Adicionar Task</span>
                  <KeyCap label="+" listenKey="+" size="xs" />
                </button>
              </div>
            ) : (
              <div className="divide-y divide-white/10 border border-white/10 bg-[#100d26]/70">
                {filteredMissions.map((mission) => {
                  const overdue = isMissionOverdue(mission, today);
                  return (
                    <div
                      key={mission.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/5 transition-colors"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <button
                          type="button"
                          data-nav-item="true"
                          aria-label={
                            mission.completed ? 'Reabrir missão' : 'Concluir missão'
                          }
                          onClick={() => toggleMissionComplete(mission)}
                          className={`mt-0.5 w-5 h-5 border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                            mission.completed
                              ? 'bg-emerald-400 border-emerald-400 text-[#0d1226]'
                              : 'border-white/35 hover:border-pink-300 text-transparent'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </button>

                        <div className="min-w-0">
                          <p
                            className={`text-sm font-medium truncate ${
                              mission.completed
                                ? 'line-through text-[#8c84ad]'
                                : 'text-white'
                            }`}
                          >
                            {mission.title}
                          </p>
                          {mission.description && (
                            <p className="text-xs text-[#a59bc7] mt-0.5 line-clamp-1">
                              {mission.description}
                            </p>
                          )}
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#b3a9d6] mt-1">
                            <span>{mission.subCategory}</span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1">
                              <Repeat className="w-3 h-3" />
                              {FREQUENCY_LABELS[mission.frequency]}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{getAssigneeName(mission.assignedTo)}</span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 font-mono">
                              <CalendarRange className="w-3 h-3" />
                              {mission.activeStartDate} → {mission.activeEndDate}
                            </span>
                            {overdue && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-rose-300 font-semibold">Atrasada</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                        <span className="text-xs font-mono font-semibold text-amber-200 tabular-nums">
                          +{mission.points} pts
                        </span>
                        <button
                          type="button"
                          data-nav-item="true"
                          aria-label="Excluir missão"
                          onClick={() => deleteMission(mission.id)}
                          className="p-1.5 text-[#8f85b8] hover:text-rose-300 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          </RevealBlock>
        </div>
      </div>
    </div>
  );
};
