import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDownCircle,
  ArrowUpCircle,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Plus,
  Trash2,
} from 'lucide-react';
import { useOlar } from '../../context/OlarContext';
import { FINANCE_CATEGORIES, FinanceTransaction } from '../../types';
import { formatCurrencyBRL, getTodayISO } from '../../utils/gamification';
import { soundEngine } from '../../utils/sound';
import { KeyCap } from '../KeyCap';
import { RevealBlock } from '../RevealBlock';

type FinanceSection = 'ganho' | 'gasto' | 'graficos';

const SECTION_ITEMS: {
  id: FinanceSection;
  label: string;
  subItems: string[];
}[] = [
  {
    id: 'ganho',
    label: 'Ganhos',
    subItems: ['Todos', 'Recebidos', 'A Receber', ...FINANCE_CATEGORIES.ganho],
  },
  {
    id: 'gasto',
    label: 'Gastos',
    subItems: ['Todos', 'Pagos', 'Pendentes', ...FINANCE_CATEGORIES.gasto],
  },
  {
    id: 'graficos',
    label: 'Gráficos',
    subItems: ['Resumo Geral', 'Por Categoria', 'Fluxo de Pagamentos'],
  },
];

export const FinanceView: React.FC = () => {
  const {
    workspace,
    transactions,
    addTransaction,
    toggleTransactionPaid,
    deleteTransaction,
  } = useOlar();

  const [selectedSection, setSelectedSection] = useState<FinanceSection>('gasto');
  const [menuLevel, setMenuLevel] = useState<'main' | 'sub'>('main');
  const [subFilter, setSubFilter] = useState<string>('Todos');
  const [menuFocusIdx, setMenuFocusIdx] = useState<number>(1);
  const [subFocusIdx, setSubFocusIdx] = useState<number>(0);

  const [showAddForm, setShowAddForm] = useState(false);
  const [txType, setTxType] = useState<'ganho' | 'gasto'>('gasto');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(FINANCE_CATEGORIES.gasto[0]);
  const [date, setDate] = useState(getTodayISO());
  const [paymentDate, setPaymentDate] = useState(getTodayISO());
  const [isPaid, setIsPaid] = useState(true);
  const [paidBy, setPaidBy] = useState<'partnerA' | 'partnerB' | 'casal'>('casal');

  const menuContainerRef = useRef<HTMLDivElement>(null);
  const rightPanelRef = useRef<HTMLDivElement>(null);
  const pendingMenuFocusRef = useRef<'main' | 'sub' | null>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const activeSectionObj = SECTION_ITEMS.find((s) => s.id === selectedSection)!;

  useEffect(() => {
    setCategory(FINANCE_CATEGORIES[txType][0]);
  }, [txType]);

  const focusMenuButton = (level: 'main' | 'sub', index: number) => {
    const selector =
      level === 'main' ? `[data-menu-main-idx="${index}"]` : `[data-menu-sub-idx="${index}"]`;
    const target = menuContainerRef.current?.querySelector<HTMLButtonElement>(selector);
    if (target) {
      target.focus({ preventScroll: true });
    }
  };

  const flushPendingMenuFocus = () => {
    const pending = pendingMenuFocusRef.current;
    if (!pending) return;
    pendingMenuFocusRef.current = null;
    requestAnimationFrame(() => {
      focusMenuButton(pending, pending === 'sub' ? subFocusIdx : menuFocusIdx);
    });
  };

  const handleMenuNavigation = (dir: 'up' | 'down' | 'left' | 'right') => {
    if (menuLevel === 'main') {
      if (dir === 'up') {
        const next = (menuFocusIdx - 1 + SECTION_ITEMS.length) % SECTION_ITEMS.length;
        setMenuFocusIdx(next);
        setSelectedSection(SECTION_ITEMS[next].id);
        setSubFilter(SECTION_ITEMS[next].subItems[0]);
        soundEngine.playSelect();
        requestAnimationFrame(() => focusMenuButton('main', next));
      } else if (dir === 'down') {
        const next = (menuFocusIdx + 1) % SECTION_ITEMS.length;
        setMenuFocusIdx(next);
        setSelectedSection(SECTION_ITEMS[next].id);
        setSubFilter(SECTION_ITEMS[next].subItems[0]);
        soundEngine.playSelect();
        requestAnimationFrame(() => focusMenuButton('main', next));
      } else if (dir === 'right') {
        pendingMenuFocusRef.current = 'sub';
        menuContainerRef.current?.focus({ preventScroll: true });
        setMenuLevel('sub');
        setSubFocusIdx(0);
        setSubFilter(activeSectionObj.subItems[0]);
        soundEngine.playSubmenuSlide(true);
      }
    } else {
      const subs = activeSectionObj.subItems;
      if (dir === 'up') {
        const next = (subFocusIdx - 1 + subs.length) % subs.length;
        setSubFocusIdx(next);
        setSubFilter(subs[next]);
        soundEngine.playSelect();
        requestAnimationFrame(() => focusMenuButton('sub', next));
      } else if (dir === 'down') {
        const next = (subFocusIdx + 1) % subs.length;
        setSubFocusIdx(next);
        setSubFilter(subs[next]);
        soundEngine.playSelect();
        requestAnimationFrame(() => focusMenuButton('sub', next));
      } else if (dir === 'right') {
        const firstRightBtn = rightPanelRef.current?.querySelector<HTMLElement>(
          '[data-nav-item="true"]:not([disabled])'
        );
        if (firstRightBtn) {
          firstRightBtn.focus({ preventScroll: true });
          soundEngine.playSelect();
        }
      } else if (dir === 'left') {
        pendingMenuFocusRef.current = 'main';
        menuContainerRef.current?.focus({ preventScroll: true });
        setMenuLevel('main');
        soundEngine.playSubmenuSlide(false);
      }
    }
  };

  useEffect(() => {
    const el = menuContainerRef.current;
    if (!el) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        handleMenuNavigation('up');
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        handleMenuNavigation('down');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleMenuNavigation('right');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleMenuNavigation('left');
      }
    };

    const onCustom = (e: Event) => {
      const dir = (e as CustomEvent<'up' | 'down' | 'left' | 'right'>).detail;
      handleMenuNavigation(dir);
    };

    el.addEventListener('keydown', onKeyDown);
    el.addEventListener('kbd-nav', onCustom);
    return () => {
      el.removeEventListener('keydown', onKeyDown);
      el.removeEventListener('kbd-nav', onCustom);
    };
  });

  // Left-edge return from right panel back to active submenu item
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
        focusMenuButton(menuLevel, menuLevel === 'sub' ? subFocusIdx : menuFocusIdx);
      }
    };

    panel.addEventListener('kbd-left-edge', handleLeftEdge);
    return () => panel.removeEventListener('kbd-left-edge', handleLeftEdge);
  }, [menuLevel, subFocusIdx, menuFocusIdx]);

  // Action shortcuts: '+' opens Novo Lançamento, 'G' jumps to Gráficos, 'Escape' closes form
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
        if (selectedSection === 'ganho' || selectedSection === 'gasto') {
          setTxType(selectedSection);
        }
        setShowAddForm((prev) => {
          const next = !prev;
          if (next) setTimeout(() => titleInputRef.current?.focus(), 40);
          return next;
        });
      } else if (e.key.toLowerCase() === 'g') {
        e.preventDefault();
        soundEngine.playSelect();
        setSelectedSection('graficos');
        setMenuFocusIdx(2);
        setSubFilter(SECTION_ITEMS[2].subItems[0]);
      }
    };

    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  }, [selectedSection, showAddForm]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount.replace(',', '.'));
    if (!title.trim() || Number.isNaN(numericAmount) || numericAmount <= 0) return;

    await addTransaction({
      type: txType,
      title: title.trim(),
      category,
      amount: numericAmount,
      date,
      paymentDate: paymentDate || date,
      isPaid,
      paidBy,
    });

    setTitle('');
    setAmount('');
    setShowAddForm(false);
    setSelectedSection(txType);
    setSubFilter('Todos');
  };

  const totalGanhos = transactions
    .filter((t) => t.type === 'ganho')
    .reduce((acc, t) => acc + t.amount, 0);
  const totalGastos = transactions
    .filter((t) => t.type === 'gasto')
    .reduce((acc, t) => acc + t.amount, 0);

  const filteredTransactions = transactions.filter((t) => {
    if (selectedSection === 'graficos') return false;
    if (t.type !== selectedSection) return false;
    if (subFilter === 'Todos') return true;
    if (subFilter === 'Pagos' || subFilter === 'Recebidos') return t.isPaid;
    if (subFilter === 'Pendentes' || subFilter === 'A Receber') return !t.isPaid;
    return t.category === subFilter;
  });

  // Category aggregations for Charts
  const expenseByCategory = Object.entries(
    transactions
      .filter((t) => t.type === 'gasto')
      .reduce<Record<string, number>>((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {})
  ).sort((a, b) => b[1] - a[1]);

  const incomeByCategory = Object.entries(
    transactions
      .filter((t) => t.type === 'ganho')
      .reduce<Record<string, number>>((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {})
  ).sort((a, b) => b[1] - a[1]);

  const partnerAName = workspace?.partnerAName || 'Parceira';
  const partnerBName = workspace?.partnerBName || 'Parceiro';

  const getPayerLabel = (p: FinanceTransaction['paidBy']) => {
    if (p === 'partnerA') return partnerAName;
    if (p === 'partnerB') return partnerBName;
    return 'Casal';
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <RevealBlock order={0}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/15 pb-5">
        <div>
          <p className="text-xs font-medium text-[#9fa7de]">
            Controle de entradas, saídas e datas de pagamento
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-1">
            Dinheiro
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="text-right pr-3 border-r border-white/15">
            <p className="text-[11px] text-[#9fa7de]">Ganhos</p>
            <p className="text-sm font-bold text-emerald-300 font-mono tabular-nums">
              {formatCurrencyBRL(totalGanhos)}
            </p>
          </div>
          <div className="text-right pr-3 border-r border-white/15">
            <p className="text-[11px] text-[#9fa7de]">Gastos</p>
            <p className="text-sm font-bold text-rose-300 font-mono tabular-nums">
              {formatCurrencyBRL(totalGastos)}
            </p>
          </div>
          <button
            type="button"
            data-nav-item="true"
            onClick={() => {
              soundEngine.playSelect();
              setSelectedSection('graficos');
              setMenuFocusIdx(2);
              setSubFilter(SECTION_ITEMS[2].subItems[0]);
            }}
            className={`inline-flex items-center gap-2 px-3 py-2 border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              selectedSection === 'graficos'
                ? 'bg-indigo-500/25 border-indigo-400/60 text-white'
                : 'bg-[#171b42]/80 hover:bg-[#1f2454] border-white/15 text-[#c5ccf7]'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5 text-indigo-300" />
            <span>Gráficos</span>
            <KeyCap label="G" listenKey="g" size="xs" />
          </button>

          <button
            type="button"
            data-nav-item="true"
            onClick={() => {
              soundEngine.playSelect();
              if (selectedSection === 'ganho' || selectedSection === 'gasto') {
                setTxType(selectedSection);
              }
              setShowAddForm((v) => {
                const next = !v;
                if (next) setTimeout(() => titleInputRef.current?.focus(), 40);
                return next;
              });
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Lançamento</span>
            <KeyCap label="+" listenKey="+" size="xs" />
          </button>
        </div>
      </div>
      </RevealBlock>

      {/* Add Transaction Form */}
      {showAddForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-[#171b42] border border-[#323a75] p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-white">Adicionar Ganho ou Gasto</h2>
            <div className="flex items-center gap-3">
              <div className="flex gap-1 bg-[#121535] p-1 border border-[#2a3166]">
                <button
                  type="button"
                  data-nav-item="true"
                  onClick={() => setTxType('ganho')}
                  className={`px-3 py-1 text-xs font-semibold cursor-pointer ${
                    txType === 'ganho'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'text-[#848cc4]'
                  }`}
                >
                  Ganho
                </button>
                <button
                  type="button"
                  data-nav-item="true"
                  onClick={() => setTxType('gasto')}
                  className={`px-3 py-1 text-xs font-semibold cursor-pointer ${
                    txType === 'gasto' ? 'bg-rose-500/20 text-rose-300' : 'text-[#848cc4]'
                  }`}
                >
                  Gasto
                </button>
              </div>
              <button
                type="button"
                data-nav-item="true"
                onClick={() => {
                  soundEngine.playSelect();
                  setShowAddForm(false);
                }}
                className="inline-flex items-center gap-1.5 text-xs text-[#9fa7de] hover:text-white cursor-pointer"
              >
                <span>Fechar</span>
                <KeyCap label="ESC" size="xs" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] text-[#8d95cc] mb-1">Título</label>
              <input
                ref={titleInputRef}
                data-nav-item="true"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Conta de luz, Salário..."
                className="w-full px-3 py-2 bg-[#121638] border border-[#2d356e] text-sm text-white placeholder:text-[#555d94] focus:outline-none focus:border-indigo-400"
              />
            </div>

            <div>
              <label className="block text-[11px] text-[#8d95cc] mb-1">Valor (R$)</label>
              <input
                data-nav-item="true"
                type="number"
                step="0.01"
                min="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0,00"
                className="w-full px-3 py-2 bg-[#121638] border border-[#2d356e] text-sm text-white font-mono focus:outline-none focus:border-indigo-400"
              />
            </div>

            <div>
              <label className="block text-[11px] text-[#8d95cc] mb-1">Categoria</label>
              <select
                data-nav-item="true"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 bg-[#121638] border border-[#2d356e] text-sm text-white focus:outline-none focus:border-indigo-400"
              >
                {FINANCE_CATEGORIES[txType].map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-[#8d95cc] mb-1">Responsável</label>
              <select
                data-nav-item="true"
                value={paidBy}
                onChange={(e) =>
                  setPaidBy(e.target.value as 'partnerA' | 'partnerB' | 'casal')
                }
                className="w-full px-3 py-2 bg-[#121638] border border-[#2d356e] text-sm text-white focus:outline-none focus:border-indigo-400"
              >
                <option value="casal">Casal</option>
                <option value="partnerA">{partnerAName}</option>
                <option value="partnerB">{partnerBName}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div>
              <label className="block text-[11px] text-[#8d95cc] mb-1">Data de referência</label>
              <input
                data-nav-item="true"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 bg-[#121638] border border-[#2d356e] text-sm text-white font-mono focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-[#8d95cc] mb-1">Data do pagamento</label>
              <input
                data-nav-item="true"
                type="date"
                required
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="w-full px-3 py-2 bg-[#121638] border border-[#2d356e] text-sm text-white font-mono focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-xs text-[#cbd0f5] cursor-pointer">
                <input
                  data-nav-item="true"
                  type="checkbox"
                  checked={isPaid}
                  onChange={(e) => setIsPaid(e.target.checked)}
                  className="w-4 h-4 accent-indigo-500"
                />
                {txType === 'ganho' ? 'Já recebido' : 'Já pago'}
              </label>

              <button
                type="submit"
                data-nav-item="true"
                className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-[#0d1026] text-xs font-bold transition-colors cursor-pointer"
              >
                Salvar
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Split Layout: Vertical Menu (Left) + List / Charts (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Vertical Hierarchical Menu */}
        <RevealBlock order={1} className="lg:col-span-4">
        <div
          ref={menuContainerRef}
          data-kbd-zone="hierarchical"
          tabIndex={0}
          className="bg-[#14173c]/75 backdrop-blur-sm border border-white/15 overflow-hidden focus:outline-none"
        >
          <div className="px-4 py-3 border-b border-[#252c5c] flex items-center justify-between text-xs text-[#8f97cf]">
            <span>{menuLevel === 'main' ? 'Menu Financeiro' : activeSectionObj.label}</span>
            <span className="inline-flex items-center gap-1">
              <KeyCap label="↑" size="xs" />
              <KeyCap label="↓" size="xs" />
              <KeyCap label="→" size="xs" />
              <KeyCap label="←" size="xs" />
            </span>
          </div>

          <div className="relative min-h-[260px] overflow-hidden">
            <AnimatePresence mode="wait" initial={false} onExitComplete={flushPendingMenuFocus}>
              {menuLevel === 'main' ? (
                <motion.div
                  key="finance-main"
                  initial={{ x: -32, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: -32, opacity: 0 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="p-2 space-y-1"
                >
                  {SECTION_ITEMS.map((item, idx) => {
                    const active = selectedSection === item.id;
                    const Icon =
                      item.id === 'ganho'
                        ? ArrowUpCircle
                        : item.id === 'gasto'
                          ? ArrowDownCircle
                          : BarChart3;
                    const iconColor =
                      item.id === 'ganho'
                        ? 'text-emerald-300'
                        : item.id === 'gasto'
                          ? 'text-rose-300'
                          : 'text-indigo-300';

                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-nav-item="true"
                        data-menu-main-idx={idx}
                        onClick={() => {
                          pendingMenuFocusRef.current = 'sub';
                          menuContainerRef.current?.focus({ preventScroll: true });
                          setMenuFocusIdx(idx);
                          setSelectedSection(item.id);
                          setSubFilter(item.subItems[0]);
                          setMenuLevel('sub');
                          setSubFocusIdx(0);
                          soundEngine.playSubmenuSlide(true);
                        }}
                        className={`w-full px-3.5 py-3 flex items-center justify-between text-sm font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#252d66] text-white'
                            : 'text-[#9aa2d9] hover:bg-[#1e2454] hover:text-white'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <Icon className={`w-4 h-4 ${iconColor}`} />
                          {item.label}
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#6d75ad]" />
                      </button>
                    );
                  })}
                </motion.div>
              ) : (
                <motion.div
                  key="finance-sub"
                  initial={{ x: 36, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: 36, opacity: 0 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="p-2 space-y-1"
                >
                  <button
                    type="button"
                    data-nav-item="true"
                    onClick={() => {
                      pendingMenuFocusRef.current = 'main';
                      menuContainerRef.current?.focus({ preventScroll: true });
                      setMenuLevel('main');
                      soundEngine.playSubmenuSlide(false);
                    }}
                    className="w-full px-3 py-2 flex items-center justify-between gap-2 text-xs font-semibold text-indigo-300 hover:text-white border-b border-[#252c5c] mb-1 cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <ChevronLeft className="w-3.5 h-3.5" />
                      Voltar · {activeSectionObj.label}
                    </span>
                    <KeyCap label="←" size="xs" />
                  </button>

                  {activeSectionObj.subItems.map((sub, idx) => {
                    const active = subFilter === sub;
                    return (
                      <button
                        key={sub}
                        type="button"
                        data-nav-item="true"
                        data-menu-sub-idx={idx}
                        onClick={() => {
                          setSubFocusIdx(idx);
                          setSubFilter(sub);
                          soundEngine.playSelect();
                        }}
                        className={`w-full px-3.5 py-2.5 text-left text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#252d66] text-white'
                            : 'text-[#9aa2d9] hover:bg-[#1e2454] hover:text-white'
                        }`}
                      >
                        <span>{sub}</span>
                        {active && <ChevronRight className="w-3.5 h-3.5 text-indigo-300/80" />}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
        </RevealBlock>

        {/* Right Panel: Transactions or Charts */}
        <RevealBlock order={2} className="lg:col-span-8">
        <div
          ref={rightPanelRef}
          className="bg-[#14173c]/75 backdrop-blur-sm border border-white/15 p-6"
        >
          {selectedSection === 'graficos' ? (
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-white">Gráficos Financeiros</h2>
                  <p className="text-xs text-[#8e96ce]">
                    Visualização de ganhos, gastos por categoria e status de pagamento
                  </p>
                </div>
              </div>

              {/* Comparison Bar Visual */}
              <div className="bg-[#121638] border border-[#262d5e] p-5 space-y-4">
                <h3 className="text-xs font-semibold text-[#9aa2d9]">
                  Comparativo Mensal vs Meta de Gastos
                </h3>
                {(() => {
                  const limit = Math.max(1, workspace?.monthlyBudgetLimit || 5000);
                  const maxVal = Math.max(totalGanhos, totalGastos, limit, 1);
                  const wGain = Math.round((totalGanhos / maxVal) * 100);
                  const wExp = Math.round((totalGastos / maxVal) * 100);
                  const wLimit = Math.round((limit / maxVal) * 100);
                  return (
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-emerald-300">Ganhos</span>
                          <span className="font-mono tabular-nums text-white">
                            {formatCurrencyBRL(totalGanhos)}
                          </span>
                        </div>
                        <div className="h-3 bg-[#0c0e26] w-full">
                          <div className="h-full bg-emerald-400" style={{ width: `${wGain}%` }} />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-rose-300">Gastos</span>
                          <span className="font-mono tabular-nums text-white">
                            {formatCurrencyBRL(totalGastos)}
                          </span>
                        </div>
                        <div className="h-3 bg-[#0c0e26] w-full">
                          <div className="h-full bg-rose-400" style={{ width: `${wExp}%` }} />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-indigo-300">Teto de Orçamento</span>
                          <span className="font-mono tabular-nums text-[#a5ade0]">
                            {formatCurrencyBRL(limit)}
                          </span>
                        </div>
                        <div className="h-2 bg-[#0c0e26] w-full">
                          <div className="h-full bg-indigo-400/70" style={{ width: `${wLimit}%` }} />
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Category Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-[#121638] border border-[#262d5e] p-5 space-y-3">
                  <h3 className="text-xs font-semibold text-rose-300">Gastos por Categoria</h3>
                  {expenseByCategory.length === 0 ? (
                    <p className="text-xs text-[#6f77ad]">Nenhum gasto lançado.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {expenseByCategory.map(([cat, val]) => {
                        const pct = totalGastos > 0 ? Math.round((val / totalGastos) * 100) : 0;
                        return (
                          <div key={cat} className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span className="text-slate-200">{cat}</span>
                              <span className="font-mono tabular-nums text-[#a7afe6]">
                                {formatCurrencyBRL(val)} ({pct}%)
                              </span>
                            </div>
                            <div className="h-2 bg-[#0c0e26]">
                              <div className="h-full bg-rose-400/85" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="bg-[#121638] border border-[#262d5e] p-5 space-y-3">
                  <h3 className="text-xs font-semibold text-emerald-300">Ganhos por Categoria</h3>
                  {incomeByCategory.length === 0 ? (
                    <p className="text-xs text-[#6f77ad]">Nenhum ganho lançado.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {incomeByCategory.map(([cat, val]) => {
                        const pct = totalGanhos > 0 ? Math.round((val / totalGanhos) * 100) : 0;
                        return (
                          <div key={cat} className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span className="text-slate-200">{cat}</span>
                              <span className="font-mono tabular-nums text-[#a7afe6]">
                                {formatCurrencyBRL(val)} ({pct}%)
                              </span>
                            </div>
                            <div className="h-2 bg-[#0c0e26]">
                              <div className="h-full bg-emerald-400/85" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-white">
                    {selectedSection === 'ganho' ? 'Ganhos' : 'Gastos'} · {subFilter}
                  </h2>
                  <p className="text-xs text-[#8e96ce]">
                    {filteredTransactions.length} lançamento(s) encontrados
                  </p>
                </div>
              </div>

              {filteredTransactions.length === 0 ? (
                <div className="border border-dashed border-[#2b336b] p-8 text-center space-y-3">
                  <p className="text-sm text-[#a6aee6]">
                    Nenhum lançamento encontrado nesta seleção.
                  </p>
                  <button
                    type="button"
                    data-nav-item="true"
                    onClick={() => {
                      setTxType(selectedSection);
                      setShowAddForm(true);
                      setTimeout(() => titleInputRef.current?.focus(), 40);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-[#252d66] hover:bg-[#313b82] text-xs font-semibold text-white cursor-pointer"
                  >
                    <span>Adicionar {selectedSection === 'ganho' ? 'Ganho' : 'Gasto'}</span>
                    <KeyCap label="+" listenKey="+" size="xs" />
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-[#252b5c] border border-[#252b5c] bg-[#13173a]">
                  {filteredTransactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#191e4a] transition-colors"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <button
                          type="button"
                          data-nav-item="true"
                          title={tx.isPaid ? 'Marcar como pendente' : 'Marcar como pago'}
                          onClick={() => toggleTransactionPaid(tx)}
                          className="mt-0.5 text-[#8c94cc] hover:text-emerald-300 cursor-pointer shrink-0"
                        >
                          {tx.isPaid ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                          ) : (
                            <Circle className="w-5 h-5 text-amber-300/70" />
                          )}
                        </button>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-white truncate">{tx.title}</p>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#8088bf] mt-0.5">
                            <span>{tx.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{getPayerLabel(tx.paidBy)}</span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                              <CalendarClock className="w-3 h-3" />
                              Pgto {tx.paymentDate || tx.date}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className={tx.isPaid ? 'text-emerald-300' : 'text-amber-300'}>
                              {tx.isPaid
                                ? tx.type === 'ganho'
                                  ? 'Recebido'
                                  : 'Pago'
                                : 'Pendente'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                        <span
                          className={`text-sm font-bold font-mono tabular-nums ${
                            tx.type === 'ganho' ? 'text-emerald-300' : 'text-rose-300'
                          }`}
                        >
                          {tx.type === 'ganho' ? '+' : '-'} {formatCurrencyBRL(tx.amount)}
                        </span>
                        <button
                          type="button"
                          data-nav-item="true"
                          aria-label="Excluir lançamento"
                          onClick={() => deleteTransaction(tx.id)}
                          className="p-1.5 text-[#6d75ab] hover:text-rose-300 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        </RevealBlock>
      </div>
    </div>
  );
};
