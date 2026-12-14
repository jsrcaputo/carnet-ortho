import { CopyPlus, Share2, SlidersHorizontal } from 'lucide-react';
import type { DomaineOrtho, InstantaneHabiletes } from '../../../types/schema';
import { DOMAINES_ORTHO } from '../../../data/defaultsQuebec';
import { formatDateFrCa } from '../../../services/sessionSelectors';

interface SkillsPortraitToolbarProps {
  snapshots: InstantaneHabiletes[];
  activeSnapId: string;
  compareSnapId: string;
  activeBlocks: DomaineOrtho[];
  blocksOpen: boolean;
  onSelectActive: (id: string) => void;
  onSelectCompare: (id: string) => void;
  onToggleBlocksPanel: () => void;
  onToggleBlock: (dom: DomaineOrtho) => void;
  onCreateSnapshot: () => void;
  onPushSynthesis: () => void;
}

export function SkillsPortraitToolbar({
  snapshots,
  activeSnapId,
  compareSnapId,
  activeBlocks,
  blocksOpen,
  onSelectActive,
  onSelectCompare,
  onToggleBlocksPanel,
  onToggleBlock,
  onCreateSnapshot,
  onPushSynthesis,
}: SkillsPortraitToolbarProps) {
  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2">
          {snapshots.length > 0 && (
            <>
              <select
                aria-label="Instantané actif"
                value={activeSnapId}
                onChange={(e) => onSelectActive(e.target.value)}
                className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-950"
              >
                {snapshots.map((s) => (
                  <option key={s.id} value={s.id}>
                    {formatDateFrCa(s.date)} {s.libelle ? `· ${s.libelle}` : ''}
                  </option>
                ))}
              </select>
              {snapshots.length >= 2 && (
                <select
                  aria-label="Comparer avec un instantané antérieur"
                  value={compareSnapId}
                  onChange={(e) => onSelectCompare(e.target.value)}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
                >
                  <option value="">Sans comparaison</option>
                  {snapshots
                    .filter((s) => s.id !== activeSnapId)
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        Comparer avec {formatDateFrCa(s.date)}
                      </option>
                    ))}
                </select>
              )}
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleBlocksPanel}
            className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Blocs ({activeBlocks.length}/6)
          </button>
          <button
            type="button"
            onClick={onCreateSnapshot}
            className="inline-flex h-8 items-center gap-1 rounded-md bg-indigo-600 px-3 text-xs font-medium text-white hover:bg-indigo-700"
          >
            <CopyPlus className="h-3.5 w-3.5" />
            Nouvel état des lieux
          </button>
          {snapshots.length > 0 && (
            <button
              type="button"
              onClick={onPushSynthesis}
              className="inline-flex h-8 items-center gap-1 rounded-md border border-emerald-600 bg-emerald-50 px-2.5 text-xs font-medium text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-300"
            >
              <Share2 className="h-3.5 w-3.5" />
              Pousser synthèse
            </button>
          )}
        </div>
      </div>

      {blocksOpen && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50/60 p-3 dark:border-indigo-900 dark:bg-indigo-950/30">
          <span className="text-xs font-semibold text-indigo-900 dark:text-indigo-200">
            Blocs activés pour cet élève :
          </span>
          {DOMAINES_ORTHO.map((d) => {
            const active = activeBlocks.includes(d.id);
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => onToggleBlock(d.id)}
                className={`rounded border px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-300 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {d.libelle}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
