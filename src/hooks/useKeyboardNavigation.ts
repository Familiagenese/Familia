import { useEffect, useState } from 'react';
import { soundEngine } from '../utils/sound';

interface UseKeyboardNavigationOptions {
  enabled: boolean;
  onPrevTab?: () => void;
  onNextTab?: () => void;
}

function isTypingElement(el: Element | null): boolean {
  if (!el) return false;
  const tag = el.tagName.toLowerCase();
  if (tag === 'textarea' || tag === 'select') return true;
  if (tag === 'input') {
    const type = (el as HTMLInputElement).type?.toLowerCase() || 'text';
    return !['button', 'submit', 'reset', 'checkbox', 'radio'].includes(type);
  }
  return (el as HTMLElement).isContentEditable;
}

function moveSpatialFocus(direction: 'up' | 'down' | 'left' | 'right') {
  const candidates = Array.from(
    document.querySelectorAll<HTMLElement>(
      '[data-nav-item="true"]:not([disabled]), button:not([disabled]):not([data-nav-skip="true"]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled])'
    )
  ).filter((el) => {
    if (el.closest('header') || el.dataset.navSkip === 'true') return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 && el.offsetParent !== null;
  });

  if (candidates.length === 0) return;

  const active = document.activeElement as HTMLElement | null;
  if (direction === 'left' && active) {
    const edgeEvent = new CustomEvent('kbd-left-edge', {
      cancelable: true,
      bubbles: true,
    });
    if (!active.dispatchEvent(edgeEvent)) {
      return;
    }
  }

  const activeIdx = active ? candidates.indexOf(active) : -1;

  if (activeIdx === -1) {
    candidates[0].focus();
    soundEngine.playSelect();
    return;
  }

  const currentRect = active!.getBoundingClientRect();
  const cx = currentRect.left + currentRect.width / 2;
  const cy = currentRect.top + currentRect.height / 2;

  let bestEl: HTMLElement | null = null;
  let bestScore = Infinity;

  for (const el of candidates) {
    if (el === active) continue;
    const r = el.getBoundingClientRect();
    const tx = r.left + r.width / 2;
    const ty = r.top + r.height / 2;
    const dx = tx - cx;
    const dy = ty - cy;

    let valid = false;
    let primaryDist = 0;
    let crossDist = 0;

    if (direction === 'up' && dy < -6) {
      valid = true;
      primaryDist = -dy;
      crossDist = Math.abs(dx);
    } else if (direction === 'down' && dy > 6) {
      valid = true;
      primaryDist = dy;
      crossDist = Math.abs(dx);
    } else if (direction === 'left' && dx < -6) {
      valid = true;
      primaryDist = -dx;
      crossDist = Math.abs(dy);
    } else if (direction === 'right' && dx > 6) {
      valid = true;
      primaryDist = dx;
      crossDist = Math.abs(dy);
    }

    if (!valid) continue;

    // Heavily favor items aligned on the movement axis
    const score = primaryDist + crossDist * 2.3;
    if (score < bestScore) {
      bestScore = score;
      bestEl = el;
    }
  }

  if (bestEl) {
    bestEl.focus();
    bestEl.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    soundEngine.playSelect();
  }
}

export function useKeyboardNavigation({
  enabled,
  onPrevTab,
  onNextTab,
}: UseKeyboardNavigationOptions) {
  const [isKeyboardMode, setIsKeyboardMode] = useState(false);

  useEffect(() => {
    document.body.classList.toggle('keyboard-nav-active', isKeyboardMode);
  }, [isKeyboardMode]);

  useEffect(() => {
    if (!enabled) return;

    const handlePointer = () => {
      setIsKeyboardMode(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const active = document.activeElement;
      const typing = isTypingElement(active);
      const key = e.key.toLowerCase();

      // Check if focused element is inside a custom hierarchical menu zone
      const customZone = active?.closest('[data-kbd-zone="hierarchical"]');
      if (
        customZone &&
        ['arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)
      ) {
        setIsKeyboardMode(true);
        // Let the local hierarchical menu handler process arrows
        return;
      }

      // Tab switching with Q and E when not typing in inputs
      if (!typing && key === 'q' && onPrevTab) {
        e.preventDefault();
        setIsKeyboardMode(true);
        onPrevTab();
        return;
      }
      if (!typing && key === 'e' && onNextTab) {
        e.preventDefault();
        setIsKeyboardMode(true);
        onNextTab();
        return;
      }

      if (key === 'tab') {
        setIsKeyboardMode(true);
        soundEngine.playSelect();
        return;
      }

      // Directional navigation: Arrows everywhere (except left/right inside text inputs, or up/down in select/textarea/number/date)
      const isTextLikeInput =
        active?.tagName.toLowerCase() === 'input' &&
        !['button', 'submit', 'reset', 'checkbox', 'radio'].includes(
          (active as HTMLInputElement).type?.toLowerCase() || 'text'
        );

      if (e.key === 'ArrowUp') {
        if (active?.tagName.toLowerCase() === 'textarea' || active?.tagName.toLowerCase() === 'select') return;
        e.preventDefault();
        setIsKeyboardMode(true);
        moveSpatialFocus('up');
        return;
      }

      if (e.key === 'ArrowDown') {
        if (active?.tagName.toLowerCase() === 'textarea' || active?.tagName.toLowerCase() === 'select') return;
        e.preventDefault();
        setIsKeyboardMode(true);
        moveSpatialFocus('down');
        return;
      }

      if (e.key === 'ArrowLeft') {
        if (isTextLikeInput || typing) return;
        e.preventDefault();
        setIsKeyboardMode(true);
        moveSpatialFocus('left');
        return;
      }

      if (e.key === 'ArrowRight') {
        if (isTextLikeInput || typing) return;
        e.preventDefault();
        setIsKeyboardMode(true);
        moveSpatialFocus('right');
        return;
      }

      // WASD navigation when not typing in an input
      if (!typing) {
        if (key === 'w') {
          e.preventDefault();
          setIsKeyboardMode(true);
          if (customZone) {
            customZone.dispatchEvent(new CustomEvent('kbd-nav', { detail: 'up', bubbles: true }));
          } else {
            moveSpatialFocus('up');
          }
        } else if (key === 's') {
          e.preventDefault();
          setIsKeyboardMode(true);
          if (customZone) {
            customZone.dispatchEvent(new CustomEvent('kbd-nav', { detail: 'down', bubbles: true }));
          } else {
            moveSpatialFocus('down');
          }
        } else if (key === 'a') {
          e.preventDefault();
          setIsKeyboardMode(true);
          if (customZone) {
            customZone.dispatchEvent(new CustomEvent('kbd-nav', { detail: 'left', bubbles: true }));
          } else {
            moveSpatialFocus('left');
          }
        } else if (key === 'd') {
          e.preventDefault();
          setIsKeyboardMode(true);
          if (customZone) {
            customZone.dispatchEvent(new CustomEvent('kbd-nav', { detail: 'right', bubbles: true }));
          } else {
            moveSpatialFocus('right');
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousemove', handlePointer, { passive: true });
    window.addEventListener('mousedown', handlePointer, { passive: true });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousemove', handlePointer);
      window.removeEventListener('mousedown', handlePointer);
    };
  }, [enabled, onPrevTab, onNextTab]);

  return { isKeyboardMode, setIsKeyboardMode };
}
