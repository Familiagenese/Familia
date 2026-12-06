import React, { useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoginScreen } from './components/LoginScreen';
import { TopNav } from './components/TopNav';
import { CoupleView } from './components/views/CoupleView';
import { FinanceView } from './components/views/FinanceView';
import { MissionsView } from './components/views/MissionsView';
import { OverviewView } from './components/views/OverviewView';
import { SettingsView } from './components/views/SettingsView';
import { OlarProvider, useOlar } from './context/OlarContext';
import { useKeyboardNavigation } from './hooks/useKeyboardNavigation';
import { TabId, TABS_ORDER } from './types';
import { soundEngine } from './utils/sound';

const OlarShell: React.FC = () => {
  const { authReady, isLoggedIn, workspace } = useOlar();
  // Middle tab ("Visão Geral", index 2) is the initial screen
  const [activeTab, setActiveTab] = useState<TabId>('visao_geral');
  const [slideDir, setSlideDir] = useState<number>(1);

  const handleSelectTab = useCallback(
    (nextTab: TabId) => {
      const currentIdx = TABS_ORDER.findIndex((t) => t.id === activeTab);
      const nextIdx = TABS_ORDER.findIndex((t) => t.id === nextTab);
      if (nextIdx === currentIdx) return;
      setSlideDir(nextIdx > currentIdx ? 1 : -1);
      setActiveTab(nextTab);
    },
    [activeTab]
  );

  const handlePrevTab = useCallback(() => {
    if (!isLoggedIn) return;
    const currentIdx = TABS_ORDER.findIndex((t) => t.id === activeTab);
    const prevIdx = (currentIdx - 1 + TABS_ORDER.length) % TABS_ORDER.length;
    setSlideDir(-1);
    setActiveTab(TABS_ORDER[prevIdx].id);
    soundEngine.playTabSwitch('left');
  }, [activeTab, isLoggedIn]);

  const handleNextTab = useCallback(() => {
    if (!isLoggedIn) return;
    const currentIdx = TABS_ORDER.findIndex((t) => t.id === activeTab);
    const nextIdx = (currentIdx + 1) % TABS_ORDER.length;
    setSlideDir(1);
    setActiveTab(TABS_ORDER[nextIdx].id);
    soundEngine.playTabSwitch('right');
  }, [activeTab, isLoggedIn]);

  useKeyboardNavigation({
    enabled: authReady,
    onPrevTab: handlePrevTab,
    onNextTab: handleNextTab,
  });

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#121535] flex items-center justify-center">
        <div className="text-sm font-medium text-[#8a92c9]">Carregando Olar...</div>
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      {!isLoggedIn ? (
        <motion.div
          key="olar-login"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: 'easeInOut' }}
        >
          <LoginScreen />
        </motion.div>
      ) : (
        <motion.div
          key="olar-app"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: 'easeInOut' }}
          className="min-h-screen flex flex-col bg-[#121535]"
        >
          {/* Static Top Navigation Menu */}
          <TopNav
            activeTab={activeTab}
            onSelectTab={handleSelectTab}
            onPrevTab={handlePrevTab}
            onNextTab={handleNextTab}
          />

          {/* Sliding Tab Viewport */}
          <main className="flex-1 overflow-x-hidden relative">
            <AnimatePresence mode="wait" custom={slideDir} initial={false}>
              <motion.div
                key={activeTab}
                custom={slideDir}
                initial={{ x: slideDir * 60, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: slideDir * -60, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="w-full"
              >
                {activeTab === 'casal' && <CoupleView />}
                {activeTab === 'dinheiro' && <FinanceView />}
                {activeTab === 'visao_geral' && (
                  <OverviewView onNavigateTab={handleSelectTab} />
                )}
                {activeTab === 'missoes' && <MissionsView />}
                {activeTab === 'configuracoes' && <SettingsView />}
              </motion.div>
            </AnimatePresence>
          </main>

          {workspace?.keyboardHintsEnabled !== false && (
            <footer className="border-t border-[#1e234d] bg-[#0e112b] py-2.5 px-6 text-[11px] text-[#6d75ab] flex flex-wrap items-center justify-between gap-2">
              <span>Olar · Rotina de casa e casal</span>
              <span className="font-mono">
                Q / E: trocar aba · Setas / WASD: navegar botões · Enter: selecionar
              </span>
            </footer>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <OlarProvider>
        <OlarShell />
      </OlarProvider>
    </ErrorBoundary>
  );
}
