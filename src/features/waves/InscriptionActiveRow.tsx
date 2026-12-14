import { useState } from 'react';
import { UserMinus } from 'lucide-react';
import type {
  Eleve,
  InscriptionDispositif,
  VerdictSortieDispositif,
} from '../../types/schema';
import {
  formatDateFrCa,
  getStudentDisplayName,
  todayIsoDate,
  VERDICT_SORTIE_LABELS,
} from '../../services/sessionSelectors';

const VERDICT_OPTIONS = Object.entries(VERDICT_SORTIE_LABELS) as Array<
  [VerdictSortieDispositif, string]
>;

interface InscriptionActiveRowProps {
  inscription: InscriptionDispositif;
  eleve: Eleve;
  discreetMode: boolean;
  onConfirmExit: (insId: string, dateSortie: string, verdict: VerdictSortieDispositif) => void;
}

export function InscriptionActiveRow({
  inscription,
  eleve,
  discreetMode,
  onConfirmExit,
}: InscriptionActiveRowProps) {
  const [exiting, setExiting] = useState(false);
  const [dateSortie, setDateSortie] = useState(todayIsoDate());
  const [verdict, setVerdict] = useState<VerdictSortieDispositif>('objectif_atteint_P1');

  return (
    <div className="rounded-md border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
            {getStudentDisplayName(eleve, discreetMode)}
          </span>
          <span className="ml-2 font-mono text-[11px] text-slate-500">
            Entrée : {formatDateFrCa(inscription.dateEntree)}
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            setExiting((v) => !v);
            setDateSortie(todayIsoDate());
          }}
          className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-600 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-amber-950/50"
        >
          <UserMinus className="h-3 w-3" />
          Sortie datée
        </button>
      </div>

      {exiting && (
        <div className="mt-2.5 space-y-2 rounded-md border border-amber-200 bg-amber-50/60 p-2.5 dark:border-amber-900 dark:bg-amber-950/30">
          <div className="grid gap-2 sm:grid-cols-2">
            <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300">
              Date de sortie
              <input
                type="date"
                value={dateSortie}
                onChange={(e) => setDateSortie(e.target.value)}
                className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300">
              Verdict de sortie
              <select
                value={verdict}
                onChange={(e) => setVerdict(e.target.value as VerdictSortieDispositif)}
                className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
              >
                {VERDICT_OPTIONS.map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="flex justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setExiting(false)}
              className="rounded border border-slate-300 bg-white px-2.5 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-900"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={() => {
                onConfirmExit(inscription.id, dateSortie, verdict);
                setExiting(false);
              }}
              className="rounded bg-amber-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-amber-700"
            >
              Confirmer la sortie
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
