import { useState } from 'react';
import { History, UserPlus, X } from 'lucide-react';
import type {
  DispositifIntervention,
  InscriptionDispositif,
  VerdictSortieDispositif,
} from '../../types/schema';
import {
  formatDateFrCa,
  getStudentDisplayName,
  todayIsoDate,
  VERDICT_SORTIE_LABELS,
} from '../../services/sessionSelectors';
import { useVaultStore } from '../../store/useVaultStore';
import { InscriptionActiveRow } from './InscriptionActiveRow';

interface InscriptionsModalProps {
  dispositif: DispositifIntervention | null;
  onClose: () => void;
}

export function InscriptionsModal({ dispositif, onClose }: InscriptionsModalProps) {
  const vault = useVaultStore((s) => s.vault);
  const discreetMode = useVaultStore((s) => s.discreetMode);
  const updateVault = useVaultStore((s) => s.updateVault);
  const showToast = useVaultStore((s) => s.showToast);

  const [newEleveId, setNewEleveId] = useState('');
  const [dateEntree, setDateEntree] = useState(todayIsoDate());

  if (!dispositif || !vault) return null;

  const eleveById = new Map(vault.eleves.map((e) => [e.id, e]));
  const allIns = vault.inscriptions.filter((i) => i.dispositifId === dispositif.id);
  const activeIns = allIns.filter((i) => i.dateSortie === null);
  const pastIns = allIns
    .filter((i) => i.dateSortie !== null)
    .sort((a, b) => (b.dateSortie ?? '').localeCompare(a.dateSortie ?? ''));

  const activeEleveIds = new Set(activeIns.map((i) => i.eleveId));
  const addableEleves = vault.eleves.filter(
    (e) => !e.statutArchive && e.ecoleId === dispositif.ecoleId && !activeEleveIds.has(e.id),
  );

  const handleAddStudent = () => {
    const targetId = newEleveId || addableEleves[0]?.id;
    if (!targetId) return;
    const newIns: InscriptionDispositif = {
      id: `ins-${crypto.randomUUID().slice(0, 8)}`,
      dispositifId: dispositif.id,
      eleveId: targetId,
      dateEntree,
      dateSortie: null,
    };
    updateVault((curr) => ({ ...curr, inscriptions: [...curr.inscriptions, newIns] }));
    setNewEleveId('');
    showToast('Élève inscrit avec date d’entrée enregistrée.', 'success');
  };

  const handleConfirmExit = (
    insId: string,
    dateSortie: string,
    verdictSortie: VerdictSortieDispositif,
  ) => {
    updateVault((curr) => ({
      ...curr,
      inscriptions: curr.inscriptions.map((ins) =>
        ins.id === insId ? { ...ins, dateSortie, verdictSortie } : ins,
      ),
    }));
    showToast('Sortie datée enregistrée — l’historique des séances passées est intact.', 'info');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3 dark:border-slate-800">
          <div>
            <h2 className="text-sm font-semibold">Entrées et sorties — {dispositif.nom}</h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Les sorties datées préservent l’intégralité des séances et présences passées.
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div className="rounded-md border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <UserPlus className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              Inscrire un élève
            </div>
            {addableEleves.length === 0 ? (
              <p className="text-xs text-slate-500">
                Tous les élèves actifs de cette école sont déjà inscrits à ce dispositif.
              </p>
            ) : (
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={newEleveId || addableEleves[0]?.id || ''}
                  onChange={(e) => setNewEleveId(e.target.value)}
                  className="min-w-[180px] flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                >
                  {addableEleves.map((el) => (
                    <option key={el.id} value={el.id}>
                      {getStudentDisplayName(el, discreetMode)}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  value={dateEntree}
                  onChange={(e) => setDateEntree(e.target.value)}
                  className="rounded-md border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-900"
                />
                <button
                  type="button"
                  onClick={handleAddStudent}
                  className="rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
                >
                  Inscrire
                </button>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Élèves inscrits actuellement ({activeIns.length})
            </h3>
            {activeIns.length === 0 ? (
              <p className="text-xs text-slate-500">Aucun élève actif dans ce dispositif.</p>
            ) : (
              activeIns.map((ins) => {
                const eleve = eleveById.get(ins.eleveId);
                return eleve ? (
                  <InscriptionActiveRow
                    key={ins.id}
                    inscription={ins}
                    eleve={eleve}
                    discreetMode={discreetMode}
                    onConfirmExit={handleConfirmExit}
                  />
                ) : null;
              })
            )}
          </div>

          {pastIns.length > 0 && (
            <div className="space-y-1.5 border-t border-slate-200 pt-3 dark:border-slate-800">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <History className="h-3.5 w-3.5" />
                Sorties passées conservées ({pastIns.length})
              </h3>
              {pastIns.map((ins) => {
                const eleve = eleveById.get(ins.eleveId);
                return (
                  <div
                    key={ins.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded bg-slate-50 px-2.5 py-1.5 text-xs text-slate-600 dark:bg-slate-950 dark:text-slate-400"
                  >
                    <span className="font-medium">
                      {eleve ? getStudentDisplayName(eleve, discreetMode) : ins.eleveId}
                    </span>
                    <span className="font-mono text-[11px]">
                      {formatDateFrCa(ins.dateEntree)} → {ins.dateSortie ? formatDateFrCa(ins.dateSortie) : '—'}
                    </span>
                    {ins.verdictSortie && (
                      <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {VERDICT_SORTIE_LABELS[ins.verdictSortie]}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex justify-end border-t border-slate-200 px-5 py-3 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-indigo-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
          >
            Terminer
          </button>
        </div>
      </div>
    </div>
  );
}
