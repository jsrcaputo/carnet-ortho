import { ArrowRight, Check, Clock } from 'lucide-react';
import type { CibleApprentissage, DispositifIntervention } from '../../types/schema';

const QUICK_DURATIONS = [30, 45, 60];

interface HotSessionMetaBarProps {
  dispositif: DispositifIntervention;
  date: string;
  dureeMin: number;
  previousStep: string;
  ciblesIds: string[];
  cibleById: Map<string, CibleApprentissage>;
  onDateChange: (date: string) => void;
  onDureeChange: (minutes: number) => void;
  onToggleCible: (cibleId: string) => void;
}

export function HotSessionMetaBar({
  dispositif,
  date,
  dureeMin,
  previousStep,
  ciblesIds,
  cibleById,
  onDateChange,
  onDureeChange,
  onToggleCible,
}: HotSessionMetaBarProps) {
  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
            Date
            <input
              type="date"
              value={date}
              onChange={(e) => onDateChange(e.target.value)}
              className="rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>
          <div className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {QUICK_DURATIONS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => onDureeChange(d)}
                className={`rounded px-2 py-1 text-xs font-medium tabular-nums ${
                  dureeMin === d
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {d} min
              </button>
            ))}
          </div>
        </div>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          Tous pré-cochés Présent (P) · Raccourci <kbd className="font-mono">Ctrl+Entrée</kbd>
        </span>
      </div>

      {previousStep && (
        <div className="flex items-start gap-2 rounded-md border border-indigo-200 bg-indigo-50/70 px-3 py-2 text-xs text-indigo-900 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200">
          <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
          <span>
            <strong>Prochaine étape précédente :</strong> {previousStep}
          </span>
        </div>
      )}

      {dispositif.ciblesIds.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Cibles reconduites :
          </span>
          {dispositif.ciblesIds.map((cid) => {
            const cible = cibleById.get(cid);
            const selected = ciblesIds.includes(cid);
            return (
              <button
                key={cid}
                type="button"
                onClick={() => onToggleCible(cid)}
                className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] transition ${
                  selected
                    ? 'border-indigo-300 bg-indigo-50 text-indigo-800 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200'
                    : 'border-slate-200 bg-white text-slate-400 line-through dark:border-slate-800 dark:bg-slate-900'
                }`}
              >
                {selected && <Check className="h-3 w-3" />}
                {cible?.libelle ?? cid}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
