import { useEffect, useMemo, useState } from 'react';
import { Activity, X } from 'lucide-react';
import type { ParticipationSeance, Seance } from '../../types/schema';
import {
  buildCancelledSession,
  getDispositifActiveStudents,
  getDispositifLastNextStep,
  getModaliteLabel,
  todayIsoDate,
  type CancelMotifId,
} from '../../services/sessionSelectors';
import { useVaultStore } from '../../store/useVaultStore';
import { CancelSessionMenu } from './CancelSessionMenu';
import { HotSessionMetaBar } from './HotSessionMetaBar';
import { HotSessionStudentRow, type StudentSessionDraft } from './HotSessionStudentRow';

export function HotSessionDrawer() {
  const vault = useVaultStore((s) => s.vault);
  const open = useVaultStore((s) => s.hotSessionOpen);
  const initialDispositifId = useVaultStore((s) => s.hotSessionDispositifId);
  const selectedEcoleId = useVaultStore((s) => s.selectedEcoleId);
  const discreetMode = useVaultStore((s) => s.discreetMode);
  const closeHotSession = useVaultStore((s) => s.closeHotSession);
  const openQuickProbe = useVaultStore((s) => s.openQuickProbe);
  const updateVault = useVaultStore((s) => s.updateVault);
  const showToast = useVaultStore((s) => s.showToast);

  const availableDispositifs = useMemo(() => {
    if (!vault) return [];
    const activeWaveIds = new Set(vault.vagues.filter((v) => v.statut === 'en_cours').map((v) => v.id));
    const filtered = vault.dispositifs.filter(
      (d) =>
        (selectedEcoleId === 'toutes' || d.ecoleId === selectedEcoleId) &&
        (activeWaveIds.size === 0 || activeWaveIds.has(d.vagueId)),
    );
    return filtered.length > 0 ? filtered : vault.dispositifs;
  }, [vault, selectedEcoleId]);

  const [dispositifId, setDispositifId] = useState('');
  const [date, setDate] = useState(todayIsoDate());
  const [dureeMin, setDureeMin] = useState(45);
  const [ciblesIds, setCiblesIds] = useState<string[]>([]);
  const [prochaineEtape, setProchaineEtape] = useState('');
  const [drafts, setDrafts] = useState<StudentSessionDraft[]>([]);

  const activeDispositif = useMemo(
    () => availableDispositifs.find((d) => d.id === dispositifId) ?? availableDispositifs[0],
    [availableDispositifs, dispositifId],
  );

  const initForDispositif = (targetId: string) => {
    if (!vault) return;
    const chosen = vault.dispositifs.find((d) => d.id === targetId);
    if (!chosen) return;
    setDispositifId(chosen.id);
    setDureeMin(chosen.dureeMinutesPrevue);
    setCiblesIds([...chosen.ciblesIds]);
    const students = getDispositifActiveStudents(chosen.id, vault.inscriptions, vault.eleves);
    setDrafts(students.map((el) => ({ eleveId: el.id, presence: 'P', microNoteConfidentielle: '' })));
  };

  useEffect(() => {
    if (!open || !vault) return;
    const chosen =
      (initialDispositifId ? vault.dispositifs.find((d) => d.id === initialDispositifId) : undefined) ??
      availableDispositifs[0];
    setDate(todayIsoDate());
    setProchaineEtape('');
    if (chosen) initForDispositif(chosen.id);
  }, [open, initialDispositifId]);

  if (!open || !vault) return null;

  const previousStep = activeDispositif ? getDispositifLastNextStep(activeDispositif.id, vault.seances) : '';
  const eleveById = new Map(vault.eleves.map((e) => [e.id, e]));
  const cibleById = new Map(vault.cibles.map((c) => [c.id, c]));

  const handleSaveHeld = () => {
    if (!activeDispositif) return;
    const seanceId = `sea-${crypto.randomUUID().slice(0, 8)}`;
    const newSeance: Seance = {
      id: seanceId,
      dispositifId: activeDispositif.id,
      date,
      dureeReelleMin: dureeMin,
      statut: 'tenue',
      ciblesIds,
      prochaineEtape: prochaineEtape.trim() || previousStep,
    };
    const newParts: ParticipationSeance[] = drafts.map((d) => ({
      id: `par-${crypto.randomUUID().slice(0, 8)}`,
      seanceId,
      eleveId: d.eleveId,
      presence: d.presence,
      niveauEtayage: d.presence === 'A' || d.presence === 'S' ? undefined : d.niveauEtayage,
      microNoteConfidentielle: d.microNoteConfidentielle.trim() || undefined,
    }));
    updateVault((curr) => ({
      ...curr,
      seances: [...curr.seances, newSeance],
      participations: [...curr.participations, ...newParts],
    }));
    showToast(`Séance consignée (${activeDispositif.nom}).`, 'success');
    closeHotSession();
  };

  const handleCancelSession = (motifId: CancelMotifId) => {
    if (!activeDispositif) return;
    const cancelled = buildCancelledSession(activeDispositif, vault.seances, motifId, date);
    updateVault((curr) => ({ ...curr, seances: [...curr.seances, cancelled] }));
    showToast(`Séance non tenue (${cancelled.motifAnnulation}) — prochaine étape reportée.`, 'warning');
    closeHotSession();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-2 backdrop-blur-xs sm:p-4"
      onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); handleSaveHeld(); } }}
    >
      <div className="flex h-full max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border border-slate-200 bg-slate-50 shadow-xl dark:border-slate-800 dark:bg-slate-950">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
            <span className="rounded bg-indigo-600 px-2 py-0.5 text-[11px] font-semibold text-white">Mode « À chaud »</span>
            {availableDispositifs.length > 0 ? (
              <select
                aria-label="Choisir le dispositif"
                value={activeDispositif?.id ?? ''}
                onChange={(e) => initForDispositif(e.target.value)}
                className="max-w-sm truncate rounded-md border border-slate-300 bg-white px-2.5 py-1 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {availableDispositifs.map((d) => <option key={d.id} value={d.id}>{d.nom}</option>)}
              </select>
            ) : (
              <span className="text-sm font-medium text-slate-500">Aucun dispositif disponible</span>
            )}
            {activeDispositif && (
              <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                Palier {activeDispositif.palier} · {getModaliteLabel(activeDispositif.typeModalite)}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {activeDispositif && (
              <button
                type="button"
                onClick={() => openQuickProbe({ dispositifId: activeDispositif.id })}
                className="inline-flex h-8 items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
              >
                <Activity className="h-3.5 w-3.5" /> + Pistage
              </button>
            )}
            <button type="button" onClick={closeHotSession} aria-label="Fermer" className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {!activeDispositif ? (
            <p className="rounded-md border border-slate-200 bg-white p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              Créez d’abord un dispositif dans <strong>Vagues & Groupes</strong> pour consigner une séance.
            </p>
          ) : (
            <>
              <HotSessionMetaBar
                dispositif={activeDispositif}
                date={date}
                dureeMin={dureeMin}
                previousStep={previousStep}
                ciblesIds={ciblesIds}
                cibleById={cibleById}
                onDateChange={setDate}
                onDureeChange={setDureeMin}
                onToggleCible={(id) => setCiblesIds((prev) => (prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]))}
              />

              <div className="space-y-2">
                {drafts.length === 0 ? (
                  <p className="rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
                    Aucun élève actif inscrit à ce dispositif.
                  </p>
                ) : (
                  drafts.map((draft, idx) => {
                    const eleve = eleveById.get(draft.eleveId);
                    return eleve ? (
                      <HotSessionStudentRow
                        key={eleve.id}
                        eleve={eleve}
                        draft={draft}
                        echelleEtayage={vault.parametres.echelleEtayage}
                        discreetMode={discreetMode}
                        onQuickProbe={(elId) => openQuickProbe({ eleveId: elId, dispositifId: activeDispositif.id })}
                        onChange={(next) => setDrafts((prev) => prev.map((row, i) => (i === idx ? next : row)))}
                      />
                    ) : null;
                  })
                )}
              </div>

              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Prochaine étape (amorce de la séance suivante)
                <input
                  type="text"
                  value={prochaineEtape}
                  onChange={(e) => setProchaineEtape(e.target.value)}
                  placeholder="Ex. Consolider les mots plurisyllabiques et passer la sonde de fluidité…"
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </label>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
          {activeDispositif ? <CancelSessionMenu onSelectMotif={handleCancelSession} /> : <span />}
          <div className="flex items-center gap-2">
            <button type="button" onClick={closeHotSession} className="h-9 rounded-md border border-slate-300 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
              Annuler
            </button>
            <button type="button" disabled={!activeDispositif} onClick={handleSaveHeld} className="h-9 rounded-md bg-indigo-600 px-4 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50">
              Enregistrer la séance
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
