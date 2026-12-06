import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { TabId, TABS_ORDER } from '../types';
import { soundEngine } from '../utils/sound';

interface TopNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  onPrevTab: () => void;
  onNextTab: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  activeTab,
  onSelectTab,
  onPrevTab,
  onNextTab,
}) => {
  const [pressedKey, setPressedKey] = useState<'q' | 'e' | null>(null);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      const k = e.key.toLowerCase();
      if (k === 'q') setPressedKey('q');
      if (k === 'e') setPressedKey('e');
    };
    const onUp = () => setPressedKey(null);
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  const currentIdx = TABS_ORDER.findIndex((t) => t.id === activeTab);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0c0e26] border-b border-[#232856] select-none">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-[72px] flex items-center justify-between gap-4">
        {/* Left Skeuomorphic Q Keycap */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            data-nav-skip="true"
            tabIndex={-1}
            aria-label="Aba anterior (tecla Q)"
            onClick={() => {
              setPressedKey('q');
              setTimeout(() => setPressedKey(null), 130);
              onPrevTab();
            }}
            className="group relative p-[4px] rounded-[10px] bg-[#060714] shadow-[inset_0_2px_5px_rgba(0,0,0,0.95),0_1px_0_rgba(255,255,255,0.06)] cursor-pointer focus:outline-none"
          >
            <span
              className={`relative flex items-center justify-center w-11 h-10 rounded-[7px] border-t border-x border-[#4a5396]/50 bg-gradient-to-b from-[#2b3268] via-[#202652] to-[#161a3c] transition-transform duration-75 ${
                pressedKey === 'q'
                  ? 'translate-y-[3px] shadow-[0_1px_0_#0b0e24,inset_0_2px_6px_rgba(0,0,0,0.5)]'
                  : 'translate-y-0 shadow-[0_4px_0_#0b0e24,0_6px_12px_rgba(0,0,0,0.65),inset_0_1px_1px_rgba(255,255,255,0.18)] group-hover:from-[#323a78] group-hover:to-[#1a1f47]'
              }`}
            >
              {/* Concave key dish highlight */}
              <span className="absolute inset-[4px] rounded-[5px] bg-gradient-to-b from-[#1a1f47]/70 to-[#2b3266]/40 pointer-events-none" />
              <span className="relative z-10 flex items-center gap-0.5 font-mono text-sm font-bold text-[#e5e8ff] drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)]">
                <ChevronLeft className="w-3.5 h-3.5 text-[#8f98d9]" />
                Q
              </span>
            </span>
          </button>
          <span className="hidden lg:inline-block font-display text-base font-bold tracking-tight text-[#d8dcf8] whitespace-nowrap">
            Olar
          </span>
        </div>

        {/* Center 5 Static Navigation Tabs (Visão Geral in the middle) */}
        <nav
          aria-label="Navegação principal"
          className="flex items-center justify-center gap-1 sm:gap-2 md:gap-5 overflow-x-auto no-scrollbar py-1"
        >
          {TABS_ORDER.map((tab, idx) => {
            const isActive = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                data-nav-skip="true"
                tabIndex={-1}
                onClick={() => {
                  if (idx !== currentIdx) {
                    soundEngine.playTabSwitch(idx > currentIdx ? 'right' : 'left');
                    onSelectTab(tab.id);
                  }
                }}
                className={`relative px-3 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer rounded-md focus:outline-none ${
                  isActive
                    ? 'text-white font-semibold'
                    : 'text-[#848bc0] hover:text-[#cbd0f5]'
                }`}
              >
                {tab.label}
                {isActive && (
                  <span className="absolute left-2 right-2 -bottom-[1px] h-[2px] bg-gradient-to-r from-rose-400 via-indigo-400 to-cyan-300" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Skeuomorphic E Keycap */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            data-nav-skip="true"
            tabIndex={-1}
            aria-label="Próxima aba (tecla E)"
            onClick={() => {
              setPressedKey('e');
              setTimeout(() => setPressedKey(null), 130);
              onNextTab();
            }}
            className="group relative p-[4px] rounded-[10px] bg-[#060714] shadow-[inset_0_2px_5px_rgba(0,0,0,0.95),0_1px_0_rgba(255,255,255,0.06)] cursor-pointer focus:outline-none"
          >
            <span
              className={`relative flex items-center justify-center w-11 h-10 rounded-[7px] border-t border-x border-[#4a5396]/50 bg-gradient-to-b from-[#2b3268] via-[#202652] to-[#161a3c] transition-transform duration-75 ${
                pressedKey === 'e'
                  ? 'translate-y-[3px] shadow-[0_1px_0_#0b0e24,inset_0_2px_6px_rgba(0,0,0,0.5)]'
                  : 'translate-y-0 shadow-[0_4px_0_#0b0e24,0_6px_12px_rgba(0,0,0,0.65),inset_0_1px_1px_rgba(255,255,255,0.18)] group-hover:from-[#323a78] group-hover:to-[#1a1f47]'
              }`}
            >
              <span className="absolute inset-[4px] rounded-[5px] bg-gradient-to-b from-[#1a1f47]/70 to-[#2b3266]/40 pointer-events-none" />
              <span className="relative z-10 flex items-center gap-0.5 font-mono text-sm font-bold text-[#e5e8ff] drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)]">
                E
                <ChevronRight className="w-3.5 h-3.5 text-[#8f98d9]" />
              </span>
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
