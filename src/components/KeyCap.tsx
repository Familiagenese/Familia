import React, { useEffect, useState } from 'react';

interface KeyCapProps {
  label: string;
  listenKey?: string;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}

export const KeyCap: React.FC<KeyCapProps> = ({
  label,
  listenKey,
  size = 'sm',
  className = '',
}) => {
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    if (!listenKey) return;
    const target = listenKey.toLowerCase();

    const onDown = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key.toLowerCase() === target || (target === '+' && e.key === '=')) {
        setPressed(true);
      }
    };

    const onUp = () => setPressed(false);

    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [listenKey]);

  const sizeClasses =
    size === 'xs'
      ? 'min-w-[20px] h-[20px] px-1 text-[10px] rounded-[4px]'
      : size === 'md'
        ? 'min-w-[28px] h-[26px] px-1.5 text-xs rounded-[6px]'
        : 'min-w-[23px] h-[22px] px-1.5 text-[11px] rounded-[5px]';

  const trayClasses =
    size === 'xs'
      ? 'p-[2px] rounded-[5px]'
      : size === 'md'
        ? 'p-[3px] rounded-[8px]'
        : 'p-[2px] rounded-[7px]';

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center bg-[#060714]/90 shadow-[inset_0_1px_3px_rgba(0,0,0,0.95),0_1px_0_rgba(255,255,255,0.08)] shrink-0 select-none ${trayClasses} ${className}`}
    >
      <span
        className={`relative inline-flex items-center justify-center font-mono font-bold text-[#edf0ff] border-t border-x border-[#5964b3]/55 bg-gradient-to-b from-[#2f3773] via-[#222857] to-[#161a3d] transition-transform duration-75 ${sizeClasses} ${
          pressed
            ? 'translate-y-[2px] shadow-[0_0px_0_#090b1d,inset_0_1px_4px_rgba(0,0,0,0.6)]'
            : 'translate-y-0 shadow-[0_2px_0_#090b1d,0_3px_6px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.18)]'
        }`}
      >
        <span className="relative z-10 leading-none drop-shadow-[0_1px_1px_rgba(0,0,0,0.85)]">
          {label}
        </span>
      </span>
    </span>
  );
};
