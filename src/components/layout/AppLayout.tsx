import type { ReactNode } from 'react';
import { Info, X } from 'lucide-react';
import { DEMO_PIN, useVaultStore } from '../../store/useVaultStore';
import { MobileNav } from './MobileNav';
import { SaveVaultModal } from './SaveVaultModal';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

interface AppLayoutProps {
  children: ReactNode;
}

const QUICK_MODAL_COPY: Record<'seance' | 'pistage' | 'concertation', { titre: string; jalon: string; detail: string }> = {
  seance: {
    titre: 'Mode « À chaud » (+ Séance)',
    jalon: 'Jalon 2',
    detail: 'Tiroir plein écran < 30 s : présences pré-cochées P, étayage configurable en 1 tap, micro-notes Zone Bleue et annulation en 2 clics avec report automatique de la prochaine étape.',
  },
  pistage: {
    titre: 'Saisie rapide CBM (+ Pistage)',
    jalon: 'Jalon 2 / Jalon 3',
    detail: 'Consignation rapide d’une sonde de monitorage (MCPM, %, score brut) avec actualisation immédiate de la courbe SVG et de la ligne cible.',
  },
  concertation: {
    titre: 'Journal de collaboration (+ Concertation)',
    jalon: 'Jalon 2',
    detail: 'Consignation d’un échange avec le titulaire, le parent, la direction ou un professionnel externe, avec choix explicite Zone Bleue ou partageable.',
  },
};

export function AppLayout({ children }: AppLayoutProps) {
  const isDemo = useVaultStore((s) => s.isDemo);
  const discreetMode = useVaultStore((s) => s.discreetMode);
  const quickModal = useVaultStore((s) => s.quickModal);
  const setQuickModal = useVaultStore((s) => s.setQuickModal);
  const toast = useVaultStore((s) => s.toast);
  const clearToast = useVaultStore((s) => s.clearToast);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {isDemo && (
          <div className="no-print flex items-center justify-between border-b border-indigo-200 bg-indigo-50 px-3 py-1 text-xs text-indigo-800 dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-200">
            <span className="truncate">
              <strong>Mode démo actif</strong> — données fictives (2 écoles, 12 élèves). NIP de verrouillage :{' '}
              <code className="font-mono font-semibold">{DEMO_PIN}</code>
            </span>
            {discreetMode && (
              <span className="ml-2 shrink-0 rounded bg-indigo-600 px-1.5 py-0.5 font-mono text-[10px] text-white">
                MODE DISCRET
              </span>
            )}
          </div>
        )}

        <TopBar />

        <main className="flex-1 overflow-y-auto px-4 py-4 pb-20 md:pb-6">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>

      <MobileNav />
      <SaveVaultModal />

      {/* Modale informative Jalon 1 pour les 3 boutons rapides TopBar */}
      {quickModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-5 shadow-lg dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                <Info className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                {QUICK_MODAL_COPY[quickModal].titre}
              </h2>
              <button
                type="button"
                onClick={() => setQuickModal(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {QUICK_MODAL_COPY[quickModal].detail}
            </p>
            <p className="mt-3 rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
              Planifié au <strong>{QUICK_MODAL_COPY[quickModal].jalon}</strong> (socle Jalon 1 actif).
            </p>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setQuickModal(null)}
                className="rounded-md bg-indigo-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notification toast compacte */}
      {toast && (
        <div
          role="status"
          className={`no-print fixed right-4 bottom-16 z-40 flex items-center gap-2 rounded-md border px-3 py-2 text-xs shadow-md md:bottom-4 ${
            toast.tone === 'success'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
              : toast.tone === 'warning'
                ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200'
                : toast.tone === 'error'
                  ? 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-200'
                  : 'border-slate-300 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
          }`}
        >
          <span>{toast.message}</span>
          <button type="button" onClick={clearToast} className="opacity-60 hover:opacity-100">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
