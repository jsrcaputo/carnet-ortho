import { Plus, Trash2 } from 'lucide-react';
import type { CibleApprentissage, PlageHoraire } from '../../types/schema';

interface DispositifScheduleTargetsProps {
  cycleMax: 5 | 9 | 10;
  plages: PlageHoraire[];
  domainCibles: CibleApprentissage[];
  ciblesIds: string[];
  onPlagesChange: (next: PlageHoraire[]) => void;
  onToggleCible: (cibleId: string) => void;
}

export function DispositifScheduleTargets({
  cycleMax,
  plages,
  domainCibles,
  ciblesIds,
  onPlagesChange,
  onToggleCible,
}: DispositifScheduleTargetsProps) {
  return (
    <div className="space-y-3">
      <div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
            Plages horaires (cycle {cycleMax} jours)
          </span>
          <button
            type="button"
            onClick={() => onPlagesChange([...plages, { jourCycle: 1, heureDebut: '10:15' }])}
            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            <Plus className="h-3 w-3" /> Ajouter une plage
          </button>
        </div>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {plages.map((plage, idx) => (
            <div
              key={idx}
              className="flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 dark:border-slate-700 dark:bg-slate-950"
            >
              <select
                value={plage.jourCycle}
                onChange={(e) =>
                  onPlagesChange(
                    plages.map((p, i) => (i === idx ? { ...p, jourCycle: Number(e.target.value) } : p)),
                  )
                }
                className="bg-transparent font-mono text-xs font-medium focus:outline-none"
              >
                {Array.from({ length: cycleMax }, (_, i) => i + 1).map((d) => (
                  <option key={d} value={d} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
                    J{d}
                  </option>
                ))}
              </select>
              <input
                type="time"
                value={plage.heureDebut}
                onChange={(e) =>
                  onPlagesChange(
                    plages.map((p, i) => (i === idx ? { ...p, heureDebut: e.target.value } : p)),
                  )
                }
                className="bg-transparent font-mono text-xs focus:outline-none"
              />
              {plages.length > 1 && (
                <button
                  type="button"
                  onClick={() => onPlagesChange(plages.filter((_, i) => i !== idx))}
                  className="text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div>
        <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
          Cibles prioritaires ({ciblesIds.length} sélectionnée{ciblesIds.length > 1 ? 's' : ''})
        </span>
        <div className="mt-1.5 max-h-40 space-y-1 overflow-y-auto rounded-md border border-slate-200 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-950">
          {domainCibles.map((cible) => (
            <label
              key={cible.id}
              className="flex cursor-pointer items-start gap-2 rounded px-1.5 py-1 text-xs hover:bg-white dark:hover:bg-slate-900"
            >
              <input
                type="checkbox"
                checked={ciblesIds.includes(cible.id)}
                onChange={() => onToggleCible(cible.id)}
                className="mt-0.5 rounded border-slate-300 text-indigo-600"
              />
              <span className="text-slate-700 dark:text-slate-300">{cible.libelle}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
