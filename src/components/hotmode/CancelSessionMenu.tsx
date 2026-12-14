import { useState } from 'react';
import { CalendarX2, ChevronDown } from 'lucide-react';
import { CANCEL_MOTIFS, type CancelMotifId } from '../../services/sessionSelectors';

interface CancelSessionMenuProps {
  onSelectMotif: (motifId: CancelMotifId) => void;
  compact?: boolean;
  align?: 'left' | 'right';
}

/**
 * Flux d'annulation en 2 clics (< 8 s) :
 * Clic 1 : "Séance non tenue" -> Clic 2 : choix du motif (report auto de la prochaine étape).
 */
export function CancelSessionMenu({
  onSelectMotif,
  compact = false,
  align = 'left',
}: CancelSessionMenuProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 ${
          compact ? 'h-8 px-2 text-xs' : 'h-9 px-3 text-xs'
        }`}
      >
        <CalendarX2 className="h-3.5 w-3.5 text-slate-500" />
        <span>Séance non tenue</span>
        <ChevronDown className="h-3 w-3 opacity-60" />
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-20"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div
            className={`absolute bottom-full z-30 mb-1.5 w-56 rounded-md border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-slate-900 ${
              align === 'right' ? 'right-0' : 'left-0'
            }`}
          >
            <p className="px-2 py-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Choisir le motif (report auto de la suite)
            </p>
            <div className="mt-0.5 space-y-0.5">
              {CANCEL_MOTIFS.map((motif) => (
                <button
                  key={motif.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onSelectMotif(motif.id);
                  }}
                  className="flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-xs text-slate-800 hover:bg-amber-50 hover:text-amber-900 dark:text-slate-100 dark:hover:bg-amber-950/60 dark:hover:text-amber-200"
                >
                  <span>{motif.label}</span>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
