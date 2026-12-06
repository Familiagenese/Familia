import React, { useEffect, useRef, useState } from 'react';
import { useOlar } from '../context/OlarContext';
import { soundEngine } from '../utils/sound';

export const LoginScreen: React.FC = () => {
  const { user, workspace, authError, signInWithGoogle, completeAppLogin } = useOlar();
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const userInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    userInputRef.current?.focus();
  }, []);

  const handleTypingKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key.length === 1 || e.key === 'Backspace' || e.key === 'Delete') {
      soundEngine.playKeyType();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    soundEngine.playSelect();
    setSubmitting(true);
    try {
      await completeAppLogin(username, pin);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleConnect = async () => {
    soundEngine.playSelect();
    setSubmitting(true);
    try {
      const fbUser = await signInWithGoogle();
      if (fbUser) {
        await completeAppLogin(username, pin, fbUser);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#121535] flex flex-col items-center justify-center p-6 select-none">
      <div className="w-full max-w-[420px] bg-[#161a42] border border-[#2d346b] rounded-none p-8 md:p-10 shadow-[0_24px_60px_rgba(6,8,24,0.65)]">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-[#dce0f9] font-display">
            Olar
          </h1>
          <p className="mt-1.5 text-sm text-[#7f86ba]">
            Rotina da casa e metas do casal
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="olar-username"
              className="block text-xs font-medium text-[#7e85b8] mb-2"
            >
              Usuário
            </label>
            <input
              ref={userInputRef}
              id="olar-username"
              data-nav-item="true"
              type="text"
              autoComplete="username"
              value={username}
              onKeyDown={handleTypingKey}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={
                workspace
                  ? `${workspace.partnerAUsername} ou ${workspace.partnerBUsername}`
                  : 'nome do parceiro'
              }
              className="w-full px-3.5 py-3 bg-[#1a1f4a] border border-[#2c3369] rounded-none text-sm text-[#868ec4] placeholder:text-[#444b80] focus:border-[#5660a8] focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="olar-password"
              className="block text-xs font-medium text-[#7e85b8] mb-2"
            >
              Senha
            </label>
            <input
              id="olar-password"
              data-nav-item="true"
              type="password"
              autoComplete="current-password"
              value={pin}
              onKeyDown={handleTypingKey}
              onChange={(e) => setPin(e.target.value)}
              placeholder="••••••"
              className="w-full px-3.5 py-3 bg-[#1a1f4a] border border-[#2c3369] rounded-none text-sm text-[#868ec4] placeholder:text-[#444b80] focus:border-[#5660a8] focus:outline-none transition-colors"
            />
          </div>

          {authError && (
            <p className="text-xs text-rose-300 bg-rose-950/40 border border-rose-500/30 p-2.5 rounded-none">
              {authError}
            </p>
          )}

          <div className="pt-2 space-y-3">
            <button
              type="submit"
              data-nav-item="true"
              disabled={submitting}
              onMouseEnter={() => {}}
              onClick={() => soundEngine.playSelect()}
              className="w-full py-3 px-4 bg-[#262d66] hover:bg-[#30397d] border border-[#424d99] rounded-none text-sm font-semibold text-[#e3e7ff] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Entrando...' : user ? 'Entrar no Olar' : 'Entrar com Google e Acessar'}
            </button>

            {!user && (
              <button
                type="button"
                data-nav-item="true"
                disabled={submitting}
                onClick={handleGoogleConnect}
                className="w-full py-2.5 px-4 bg-[#191e48] hover:bg-[#21275c] border border-[#2f3770] rounded-none text-xs font-medium text-[#a4ace0] transition-colors disabled:opacity-60 cursor-pointer"
              >
                Conectar conta Google (Firebase)
              </button>
            )}
          </div>
        </form>

        <div className="mt-7 pt-5 border-t border-[#252b59] flex items-center justify-between text-xs text-[#6970a3]">
          <span>Setas / WASD navegam</span>
          <span>Enter confirma</span>
        </div>
      </div>
    </div>
  );
};
