import React, { useEffect, useState } from 'react';
import { LogOut, RotateCcw, Save, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { useOlar } from '../../context/OlarContext';
import { DEFAULT_STATUS_LABELS } from '../../types';
import { soundEngine } from '../../utils/sound';
import { KeyCap } from '../KeyCap';
import { RevealBlock } from '../RevealBlock';

export const SettingsView: React.FC = () => {
  const {
    user,
    workspace,
    activePartner,
    setActivePartner,
    updateWorkspace,
    logoutApp,
    seedStarterPack,
  } = useOlar();

  const [coupleName, setCoupleName] = useState('');
  const [partnerAName, setPartnerAName] = useState('');
  const [partnerBName, setPartnerBName] = useState('');
  const [partnerAUsername, setPartnerAUsername] = useState('');
  const [partnerBUsername, setPartnerBUsername] = useState('');
  const [partnerAPin, setPartnerAPin] = useState('');
  const [partnerBPin, setPartnerBPin] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [keyboardHintsEnabled, setKeyboardHintsEnabled] = useState(true);
  const [monthlyBudgetLimit, setMonthlyBudgetLimit] = useState(5000);
  const [awardsTitle, setAwardsTitle] = useState('Copa da Casa');
  const [status1, setStatus1] = useState(DEFAULT_STATUS_LABELS[0]);
  const [status2, setStatus2] = useState(DEFAULT_STATUS_LABELS[1]);
  const [status3, setStatus3] = useState(DEFAULT_STATUS_LABELS[2]);
  const [status4, setStatus4] = useState(DEFAULT_STATUS_LABELS[3]);
  const [status5, setStatus5] = useState(DEFAULT_STATUS_LABELS[4]);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!workspace) return;
    setCoupleName(workspace.coupleName);
    setPartnerAName(workspace.partnerAName);
    setPartnerBName(workspace.partnerBName);
    setPartnerAUsername(workspace.partnerAUsername);
    setPartnerBUsername(workspace.partnerBUsername);
    setPartnerAPin(workspace.partnerAPin || '');
    setPartnerBPin(workspace.partnerBPin || '');
    setSoundEnabled(workspace.soundEnabled);
    setKeyboardHintsEnabled(workspace.keyboardHintsEnabled);
    setMonthlyBudgetLimit(workspace.monthlyBudgetLimit);
    setAwardsTitle(workspace.awardsTitle || 'Copa da Casa');
    setStatus1(workspace.statusLabel1 || DEFAULT_STATUS_LABELS[0]);
    setStatus2(workspace.statusLabel2 || DEFAULT_STATUS_LABELS[1]);
    setStatus3(workspace.statusLabel3 || DEFAULT_STATUS_LABELS[2]);
    setStatus4(workspace.statusLabel4 || DEFAULT_STATUS_LABELS[3]);
    setStatus5(workspace.statusLabel5 || DEFAULT_STATUS_LABELS[4]);
  }, [workspace]);

  const saveConfigNow = async () => {
    await updateWorkspace({
      coupleName,
      partnerAName,
      partnerBName,
      partnerAUsername,
      partnerBUsername,
      partnerAPin,
      partnerBPin,
      soundEnabled,
      keyboardHintsEnabled,
      monthlyBudgetLimit,
      awardsTitle,
      statusLabel1: status1,
      statusLabel2: status2,
      statusLabel3: status3,
      statusLabel4: status4,
      statusLabel5: status5,
    });
    soundEngine.setEnabled(soundEnabled);
    soundEngine.playSuccess();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveConfigNow();
  };

  useEffect(() => {
    const onShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        void saveConfigNow();
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = document.activeElement?.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      const k = e.key.toLowerCase();
      if (k === 'm') {
        e.preventDefault();
        setSoundEnabled((prev) => {
          const next = !prev;
          soundEngine.setEnabled(next);
          if (next) soundEngine.playSelect();
          return next;
        });
      } else if (k === 'k') {
        e.preventDefault();
        soundEngine.playSelect();
        setKeyboardHintsEnabled((v) => !v);
      } else if (k === '1') {
        e.preventDefault();
        soundEngine.playSelect();
        setActivePartner('partnerA');
      } else if (k === '2') {
        e.preventDefault();
        soundEngine.playSelect();
        setActivePartner('partnerB');
      } else if (k === 'r') {
        e.preventDefault();
        setStatus1(DEFAULT_STATUS_LABELS[0]);
        setStatus2(DEFAULT_STATUS_LABELS[1]);
        setStatus3(DEFAULT_STATUS_LABELS[2]);
        setStatus4(DEFAULT_STATUS_LABELS[3]);
        setStatus5(DEFAULT_STATUS_LABELS[4]);
        soundEngine.playSelect();
      }
    };

    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  });

  return (
    <div className="max-w-[1060px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      <RevealBlock order={0}>
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/15 pb-5">
        <div>
          <p className="text-xs font-medium text-[#9fa7de]">
            Preferências do casal, áudio, acesso e rótulos
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-1">
            Configurações
          </h1>
        </div>

        <button
          type="button"
          data-nav-item="true"
          onClick={() => {
            soundEngine.playSelect();
            logoutApp();
          }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#1c2150]/80 hover:bg-rose-950/60 border border-white/15 hover:border-rose-400/50 text-xs font-semibold text-rose-200 transition-colors cursor-pointer whitespace-nowrap"
        >
          <LogOut className="w-4 h-4" />
          Sair da Conta ({user?.email || 'Google'})
        </button>
      </div>
      </RevealBlock>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Casal & Login dos Parceiros */}
        <RevealBlock order={1}>
        <section className="bg-[#14173c]/75 backdrop-blur-sm border border-white/15 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-white">Perfis e Credenciais do Casal</h2>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#8d95cc]">Sessão ativa:</span>
              <button
                type="button"
                data-nav-item="true"
                onClick={() => {
                  soundEngine.playSelect();
                  setActivePartner('partnerA');
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 border cursor-pointer ${
                  activePartner === 'partnerA'
                    ? 'bg-indigo-500 border-indigo-400 text-white'
                    : 'bg-[#121638] border-[#2d356e] text-[#9aa2d9]'
                }`}
              >
                <KeyCap label="1" listenKey="1" size="xs" />
                <span>{partnerAName || 'Parceiro A'}</span>
              </button>
              <button
                type="button"
                data-nav-item="true"
                onClick={() => {
                  soundEngine.playSelect();
                  setActivePartner('partnerB');
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 border cursor-pointer ${
                  activePartner === 'partnerB'
                    ? 'bg-indigo-500 border-indigo-400 text-white'
                    : 'bg-[#121638] border-[#2d356e] text-[#9aa2d9]'
                }`}
              >
                <KeyCap label="2" listenKey="2" size="xs" />
                <span>{partnerBName || 'Parceiro B'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#8d95cc] mb-1.5">Nome do Casal / Casa</label>
              <input
                data-nav-item="true"
                type="text"
                required
                value={coupleName}
                onChange={(e) => setCoupleName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#121638] border border-[#2d356e] text-sm text-white focus:outline-none focus:border-indigo-400"
              />
            </div>

            <div>
              <label className="block text-xs text-[#8d95cc] mb-1.5">Título da Copa de Awards</label>
              <input
                data-nav-item="true"
                type="text"
                value={awardsTitle}
                onChange={(e) => setAwardsTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#121638] border border-[#2d356e] text-sm text-white focus:outline-none focus:border-indigo-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {/* Partner A */}
            <div className="p-4 bg-[#13173a] border border-[#252c5e] space-y-3">
              <h3 className="text-xs font-semibold text-rose-300">Parceiro 1</h3>
              <div>
                <label className="block text-[11px] text-[#8d95cc] mb-1">Nome de exibição</label>
                <input
                  data-nav-item="true"
                  type="text"
                  required
                  value={partnerAName}
                  onChange={(e) => setPartnerAName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1a1f4a] border border-[#2e3670] text-sm text-white focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[#8d95cc] mb-1">Usuário no Login</label>
                  <input
                    data-nav-item="true"
                    type="text"
                    required
                    value={partnerAUsername}
                    onChange={(e) => setPartnerAUsername(e.target.value)}
                    className="w-full px-3 py-2 bg-[#1a1f4a] border border-[#2e3670] text-sm text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#8d95cc] mb-1">Senha / PIN</label>
                  <input
                    data-nav-item="true"
                    type="password"
                    value={partnerAPin}
                    onChange={(e) => setPartnerAPin(e.target.value)}
                    placeholder="Opcional"
                    className="w-full px-3 py-2 bg-[#1a1f4a] border border-[#2e3670] text-sm text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Partner B */}
            <div className="p-4 bg-[#13173a] border border-[#252c5e] space-y-3">
              <h3 className="text-xs font-semibold text-cyan-300">Parceiro 2</h3>
              <div>
                <label className="block text-[11px] text-[#8d95cc] mb-1">Nome de exibição</label>
                <input
                  data-nav-item="true"
                  type="text"
                  required
                  value={partnerBName}
                  onChange={(e) => setPartnerBName(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1a1f4a] border border-[#2e3670] text-sm text-white focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[#8d95cc] mb-1">Usuário no Login</label>
                  <input
                    data-nav-item="true"
                    type="text"
                    required
                    value={partnerBUsername}
                    onChange={(e) => setPartnerBUsername(e.target.value)}
                    className="w-full px-3 py-2 bg-[#1a1f4a] border border-[#2e3670] text-sm text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#8d95cc] mb-1">Senha / PIN</label>
                  <input
                    data-nav-item="true"
                    type="password"
                    value={partnerBPin}
                    onChange={(e) => setPartnerBPin(e.target.value)}
                    placeholder="Opcional"
                    className="w-full px-3 py-2 bg-[#1a1f4a] border border-[#2e3670] text-sm text-white focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
        </RevealBlock>

        {/* Áudio, Teclado e Orçamento */}
        <RevealBlock order={2}>
        <section className="bg-[#14173c]/75 backdrop-blur-sm border border-white/15 p-6 space-y-5">
          <h2 className="text-base font-bold text-white">Experiência, Som e Finanças</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              type="button"
              data-nav-item="true"
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                soundEngine.setEnabled(next);
                if (next) soundEngine.playSelect();
              }}
              className={`p-4 border text-left flex items-center justify-between cursor-pointer ${
                soundEnabled
                  ? 'bg-[#1c2357] border-indigo-400/50 text-white'
                  : 'bg-[#13173a] border-[#252c5e] text-[#8d95cc]'
              }`}
            >
              <div>
                <p className="text-sm font-semibold">Efeitos Sonoros</p>
                <p className="text-xs opacity-75">Teclas, seleção e conquistas</p>
              </div>
              <div className="flex items-center gap-2">
                <KeyCap label="M" listenKey="m" size="xs" />
                {soundEnabled ? <Volume2 className="w-5 h-5 text-indigo-300" /> : <VolumeX className="w-5 h-5" />}
              </div>
            </button>

            <button
              type="button"
              data-nav-item="true"
              onClick={() => {
                soundEngine.playSelect();
                setKeyboardHintsEnabled((v) => !v);
              }}
              className={`p-4 border text-left flex items-center justify-between cursor-pointer ${
                keyboardHintsEnabled
                  ? 'bg-[#1c2357] border-indigo-400/50 text-white'
                  : 'bg-[#13173a] border-[#252c5e] text-[#8d95cc]'
              }`}
            >
              <div>
                <p className="text-sm font-semibold">Dicas de Teclado</p>
                <p className="text-xs opacity-75">Exibir atalhos nos controles</p>
              </div>
              <div className="flex items-center gap-2">
                <KeyCap label="K" listenKey="k" size="xs" />
                <span className="font-mono text-xs px-2 py-1 bg-[#121535] border border-[#323a75]">
                  {keyboardHintsEnabled ? 'ON' : 'OFF'}
                </span>
              </div>
            </button>

            <div className="p-4 bg-[#13173a] border border-[#252c5e]">
              <label className="block text-xs text-[#8d95cc] mb-1.5">
                Teto de Gasto Mensal (R$)
              </label>
              <input
                data-nav-item="true"
                type="number"
                min={0}
                step={50}
                value={monthlyBudgetLimit}
                onChange={(e) => setMonthlyBudgetLimit(Number(e.target.value))}
                className="w-full px-3 py-1.5 bg-[#1a1f4a] border border-[#2e3670] text-sm text-white font-mono focus:outline-none"
              />
            </div>
          </div>
        </section>
        </RevealBlock>

        {/* Rótulos das Categorias */}
        <RevealBlock order={3}>
        <section className="bg-[#14173c]/75 backdrop-blur-sm border border-white/15 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">Rótulos de Desempenho</h2>
              <p className="text-xs text-[#8d95cc]">
                Sublegendas exibidas nas categorias de Missões e Casal conforme o percentual
              </p>
            </div>
            <button
              type="button"
              data-nav-item="true"
              onClick={() => {
                setStatus1(DEFAULT_STATUS_LABELS[0]);
                setStatus2(DEFAULT_STATUS_LABELS[1]);
                setStatus3(DEFAULT_STATUS_LABELS[2]);
                setStatus4(DEFAULT_STATUS_LABELS[3]);
                setStatus5(DEFAULT_STATUS_LABELS[4]);
                soundEngine.playSelect();
              }}
              className="inline-flex items-center gap-2 text-xs text-indigo-300 hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restaurar padrão</span>
              <KeyCap label="R" listenKey="r" size="xs" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            {[
              { label: '0% – 19%', val: status1, set: setStatus1 },
              { label: '20% – 44%', val: status2, set: setStatus2 },
              { label: '45% – 69%', val: status3, set: setStatus3 },
              { label: '70% – 89%', val: status4, set: setStatus4 },
              { label: '90% – 100%', val: status5, set: setStatus5 },
            ].map((item) => (
              <div key={item.label}>
                <label className="block text-[11px] font-mono text-[#8d95cc] mb-1">
                  {item.label}
                </label>
                <input
                  data-nav-item="true"
                  type="text"
                  maxLength={30}
                  value={item.val}
                  onChange={(e) => item.set(e.target.value)}
                  className="w-full px-3 py-2 bg-[#121638] border border-[#2d356e] text-xs text-white focus:outline-none"
                />
              </div>
            ))}
          </div>
        </section>
        </RevealBlock>

        {/* Actions Footer */}
        <RevealBlock order={4}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            data-nav-item="true"
            onClick={() => seedStarterPack()}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1b2152]/80 hover:bg-[#252d6e] border border-white/15 text-xs font-semibold text-[#c5ccf7] transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            Adicionar Conjunto de Exemplos
          </button>

          <div className="flex items-center gap-3">
            {savedNotice && (
              <span className="text-xs text-emerald-300 font-medium">
                Configurações salvas no banco!
              </span>
            )}
            <button
              type="submit"
              data-nav-item="true"
              className="inline-flex items-center gap-2.5 px-5 py-2.5 bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Salvar Configurações</span>
              <span className="inline-flex items-center gap-1">
                <KeyCap label="Ctrl" size="xs" />
                <KeyCap label="S" size="xs" />
              </span>
            </button>
          </div>
        </div>
        </RevealBlock>
      </form>
    </div>
  );
};
