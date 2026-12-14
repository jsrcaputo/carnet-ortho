import { useEffect, useRef } from 'react';
import { useVaultStore } from '../store/useVaultStore';

const DOUBLE_ESCAPE_MS = 400;

export function useSessionGuards(): void {
  const vault = useVaultStore((s) => s.vault);
  const isLocked = useVaultStore((s) => s.isLocked);
  const dirtyCount = useVaultStore((s) => s.dirtyCount);
  const theme = useVaultStore((s) => s.theme);
  const toggleDiscreetMode = useVaultStore((s) => s.toggleDiscreetMode);
  const lockVault = useVaultStore((s) => s.lockVault);
  const toast = useVaultStore((s) => s.toast);
  const clearToast = useVaultStore((s) => s.clearToast);

  const lastEscapeAt = useRef<number>(0);

  // Synchronisation du thème clair/sombre sur <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // Auto-fermeture douce des notifications toast
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => clearToast(), 4500);
    return () => window.clearTimeout(timer);
  }, [toast, clearToast]);

  // Protection beforeunload si modifications non enregistrées
  useEffect(() => {
    if (dirtyCount <= 0) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirtyCount]);

  // Raccourcis globaux du Mode Discret : Alt+M, Ctrl+Shift+H, double Échap
  useEffect(() => {
    if (!vault || isLocked) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (event.altKey && !event.ctrlKey && !event.metaKey && key === 'm') {
        event.preventDefault();
        toggleDiscreetMode();
        return;
      }
      if ((event.ctrlKey || event.metaKey) && event.shiftKey && key === 'h') {
        event.preventDefault();
        toggleDiscreetMode();
        return;
      }
      if (event.key === 'Escape') {
        const now = Date.now();
        if (now - lastEscapeAt.current <= DOUBLE_ESCAPE_MS) {
          lastEscapeAt.current = 0;
          toggleDiscreetMode();
        } else {
          lastEscapeAt.current = now;
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [vault, isLocked, toggleDiscreetMode]);

  // Minuterie d'inactivité (5 / 10 / 15 min) avec purge de clé en RAM
  const delayMin = vault?.parametres.delaiVerrouillageMin ?? 10;
  useEffect(() => {
    if (!vault || isLocked) return;
    const timeoutMs = delayMin * 60 * 1000;
    let timerId = window.setTimeout(() => {
      void lockVault(`Session verrouillée après ${delayMin} min d’inactivité (clé purgée de la RAM).`);
    }, timeoutMs);

    const resetTimer = () => {
      window.clearTimeout(timerId);
      timerId = window.setTimeout(() => {
        void lockVault(`Session verrouillée après ${delayMin} min d’inactivité (clé purgée de la RAM).`);
      }, timeoutMs);
    };

    const events: Array<keyof WindowEventMap> = ['pointerdown', 'keydown', 'touchstart'];
    for (const evt of events) {
      window.addEventListener(evt, resetTimer, { passive: true });
    }

    return () => {
      window.clearTimeout(timerId);
      for (const evt of events) {
        window.removeEventListener(evt, resetTimer);
      }
    };
  }, [vault, isLocked, delayMin, lockVault]);
}
