import React, { useCallback, useState } from 'react';
import { AnimatePresence, motion, Variants } from 'motion/react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoginScreen } from './components/LoginScreen';
import { PalmBackdrop } from './components/PalmBackdrop';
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

const TAB_GRADIENTS: Record<TabId, { tl: string; mid: string; br: string }> = {
  casal: { tl: '#2b1448', mid: '#3b1540', br: '#4d1637' },
  dinheiro: { tl: '#4d1637', mid: '#2d1841', br: '#111a47' },
  visao_geral: { tl: '#111a47', mid: '#261e57', br: '#3d2466' },
  missoes: { tl: '#3d2466', mid: '#42194c', br: '#46153b' },
  configuracoes: { tl: '#3a205c', mid: '#321952', br: '#2b1448' },
};

const pageVariants: Variants = {
  enter: (dir: number) => ({
    x: dir >= 0 ? 72 : -72,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (dir: number) => ({
    x: dir >= 0 ? -72 : 72,
    opacity: 0,
  }),
};

const OlarShell: React.FC = () => {
  const { authReady, isLoggedIn } = useOlar();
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

  const grad = TAB_GRADIENTS[activeTab];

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
          style={
            {
              '--bg-grad-tl': grad.tl,
              '--bg-grad-mid': grad.mid,
              '--bg-grad-br': grad.br,
            } as React.CSSProperties
          }
          className="min-h-screen flex flex-col olar-ambient-bg relative"
        >
          {/* Fixed Ambient Coconut Palms behind pages (never slide on tab switch) */}
          <PalmBackdrop />

          {/* Static Top Navigation Menu */}
          <TopNav
            activeTab={activeTab}
            onSelectTab={handleSelectTab}
            onPrevTab={handlePrevTab}
            onNextTab={handleNextTab}
          />

          {/* Sliding Tab Viewport */}
          <main className="flex-1 overflow-x-hidden relative z-10">
            <AnimatePresence mode="popLayout" custom={slideDir} initial={false}>
              <motion.div
                key={activeTab}
                custom={slideDir}
                variants={pageVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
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
