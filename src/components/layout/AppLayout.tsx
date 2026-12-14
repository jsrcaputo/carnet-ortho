import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { DEMO_PIN, useVaultStore } from '../../store/useVaultStore';
import { HotSessionDrawer } from '../hotmode/HotSessionDrawer';
import { QuickCollabModal } from '../hotmode/QuickCollabModal';
import { QuickProbeModal } from '../hotmode/QuickProbeModal';
import { MobileNav } from './MobileNav';
import { SaveVaultModal } from './SaveVaultModal';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const isDemo = useVaultStore((s) => s.isDemo);
  const discreetMode = useVaultStore((s) => s.discreetMode);
  const toast = useVaultStore((s) => s.toast);
  const clearToast = useVaultStore((s) => s.clearToast);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 print:h-auto print:overflow-visible">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden print:overflow-visible">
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

      {/* Modales transversales Jalon 2 (hors onglets de la Sidebar) */}
      <HotSessionDrawer />
      <QuickCollabModal />
      <QuickProbeModal />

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
