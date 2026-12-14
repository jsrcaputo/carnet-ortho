import { useMemo, useState } from 'react';
import { Lock, Plus, Share2, Trash2 } from 'lucide-react';
import type { TypeInterlocuteur } from '../../types/schema';
import { formatDateFrCa, getStudentDisplayName } from '../../services/sessionSelectors';
import { useVaultStore } from '../../store/useVaultStore';

const INTERLOCUTEUR_LABELS: Record<TypeInterlocuteur, string> = {
  titulaire: 'Titulaire',
  parent: 'Parent',
  direction: 'Direction',
  orthophoniste: 'Orthophoniste',
  psychologue: 'Psychologue',
  tes: 'T.E.S.',
  autre: 'Autre',
};

export function CollaborationTab() {
  const vault = useVaultStore((s) => s.vault);
  const selectedEcoleId = useVaultStore((s) => s.selectedEcoleId);
  const discreetMode = useVaultStore((s) => s.discreetMode);
  const openQuickCollab = useVaultStore((s) => s.openQuickCollab);
  const updateVault = useVaultStore((s) => s.updateVault);
  const showToast = useVaultStore((s) => s.showToast);

  const [classeFilter, setClasseFilter] = useState('toutes');
  const [eleveFilter, setEleveFilter] = useState('tous');
  const [interlocFilter, setInterlocFilter] = useState<'tous' | TypeInterlocuteur>('tous');
  const [zoneFilter, setZoneFilter] = useState<'toutes' | 'bleue' | 'partageable'>('toutes');

  const entries = useMemo(() => {
    if (!vault) return [];
    return vault.journalCollaboration
      .filter((c) => selectedEcoleId === 'toutes' || c.ecoleId === selectedEcoleId)
      .filter((c) => classeFilter === 'toutes' || c.classeId === classeFilter)
      .filter((c) => {
        if (eleveFilter === 'tous') return true;
        if (eleveFilter === 'palier1_classe') return !c.eleveId;
        return c.eleveId === eleveFilter;
      })
      .filter((c) => interlocFilter === 'tous' || c.interlocuteurs.includes(interlocFilter))
      .filter((c) =>
        zoneFilter === 'toutes'
          ? true
          : zoneFilter === 'bleue'
            ? c.zoneConfidentielle
            : !c.zoneConfidentielle,
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [vault, selectedEcoleId, classeFilter, eleveFilter, interlocFilter, zoneFilter]);

  if (!vault) return null;

  const ecoleById = new Map(vault.ecoles.map((e) => [e.id, e]));
  const classeById = new Map(vault.classesTitulaires.map((c) => [c.id, c]));
  const eleveById = new Map(vault.eleves.map((e) => [e.id, e]));

  const schoolClasses = vault.classesTitulaires.filter(
    (c) => selectedEcoleId === 'toutes' || c.ecoleId === selectedEcoleId,
  );
  const schoolEleves = vault.eleves.filter(
    (e) => !e.statutArchive && (selectedEcoleId === 'toutes' || e.ecoleId === selectedEcoleId),
  );

  const handleToggleZone = (id: string) => {
    updateVault((curr) => ({
      ...curr,
      journalCollaboration: curr.journalCollaboration.map((c) =>
        c.id === id ? { ...c, zoneConfidentielle: !c.zoneConfidentielle } : c,
      ),
    }));
  };

  const handleDelete = (id: string) => {
    updateVault((curr) => ({
      ...curr,
      journalCollaboration: curr.journalCollaboration.filter((c) => c.id !== id),
    }));
    showToast('Entrée de concertation supprimée.', 'info');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filtrer par classe"
            value={classeFilter}
            onChange={(e) => setClasseFilter(e.target.value)}
            className="h-8 rounded border border-slate-200 bg-slate-50 px-2 text-xs dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="toutes">Toutes les classes</option>
            {schoolClasses.map((c) => (
              <option key={c.id} value={c.id}>Gr. {c.nomGroupe} ({c.niveau})</option>
            ))}
          </select>

          <select
            aria-label="Filtrer par élève ou Palier 1"
            value={eleveFilter}
            onChange={(e) => setEleveFilter(e.target.value)}
            className="h-8 rounded border border-slate-200 bg-slate-50 px-2 text-xs dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="tous">Tous (élèves & Palier 1)</option>
            <option value="palier1_classe">Rôle-conseil Palier 1 (classe)</option>
            {schoolEleves.map((el) => (
              <option key={el.id} value={el.id}>{getStudentDisplayName(el, discreetMode)}</option>
            ))}
          </select>

          <select
            aria-label="Filtrer par interlocuteur"
            value={interlocFilter}
            onChange={(e) => setInterlocFilter(e.target.value as 'tous' | TypeInterlocuteur)}
            className="h-8 rounded border border-slate-200 bg-slate-50 px-2 text-xs dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="tous">Tous les interlocuteurs</option>
            {(Object.entries(INTERLOCUTEUR_LABELS) as Array<[TypeInterlocuteur, string]>).map(
              ([k, label]) => <option key={k} value={k}>{label}</option>,
            )}
          </select>

          <select
            aria-label="Filtrer par zone"
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value as 'toutes' | 'bleue' | 'partageable')}
            className="h-8 rounded border border-slate-200 bg-slate-50 px-2 text-xs dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="toutes">Toutes les zones</option>
            <option value="partageable">Zone Partageable</option>
            <option value="bleue">Zone Bleue (Confidentiel)</option>
          </select>
        </div>

        <button
          type="button"
          onClick={openQuickCollab}
          className="inline-flex h-8 items-center gap-1 rounded-md bg-indigo-600 px-3 text-xs font-medium text-white hover:bg-indigo-700"
        >
          <Plus className="h-3.5 w-3.5" /> + Concertation
        </button>
      </div>

      {entries.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900">
          Aucune entrée de concertation ou de soutien-conseil pour ces filtres.
        </div>
      ) : (
        <div className="space-y-2.5">
          {entries.map((entry) => {
            const ecole = ecoleById.get(entry.ecoleId);
            const classe = entry.classeId ? classeById.get(entry.classeId) : undefined;
            const eleve = entry.eleveId ? eleveById.get(entry.eleveId) : undefined;
            return (
              <article
                key={entry.id}
                className={`rounded-lg border p-3.5 text-xs ${
                  entry.zoneConfidentielle
                    ? 'border-blue-200 bg-blue-50/40 dark:border-blue-900 dark:bg-blue-950/30'
                    : 'border-emerald-200 bg-white dark:border-emerald-900 dark:bg-slate-900'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono text-[11px] font-semibold text-slate-500">
                        {formatDateFrCa(entry.date)}
                      </span>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {entry.objet}
                      </h3>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {eleve ? (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                          {getStudentDisplayName(eleve, discreetMode)}
                        </span>
                      ) : (
                        <span className="rounded bg-indigo-50 px-1.5 py-0.5 font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                          Rôle-conseil Palier 1
                        </span>
                      )}
                      {classe && <span>Gr. {classe.nomGroupe}</span>}
                      {selectedEcoleId === 'toutes' && ecole && <span>· {ecole.nom}</span>}
                      {entry.interlocuteurs.map((i) => (
                        <span key={i} className="rounded border border-slate-200 px-1.5 py-0.5 text-[10px] dark:border-slate-700">
                          {INTERLOCUTEUR_LABELS[i]}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleToggleZone(entry.id)}
                      title="Basculer entre Zone Bleue et Zone Partageable"
                      className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium ${
                        entry.zoneConfidentielle
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                          : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      }`}
                    >
                      {entry.zoneConfidentielle ? (
                        <><Lock className="h-3 w-3" /> Zone Bleue</>
                      ) : (
                        <><Share2 className="h-3 w-3" /> Partageable</>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(entry.id)}
                      title="Supprimer"
                      className="rounded p-1 text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <p className="mt-2 whitespace-pre-line text-slate-700 dark:text-slate-300">
                  {entry.resume}
                </p>
                {entry.suiviPrevu && (
                  <p className="mt-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    Suivi prévu : {entry.suiviPrevu}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
