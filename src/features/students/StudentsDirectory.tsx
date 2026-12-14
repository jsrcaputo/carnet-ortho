import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  ChevronRight,
  Laptop,
  Plus,
  UserCheck,
} from 'lucide-react';
import type { Eleve, PalierRAI } from '../../types/schema';
import { getStudentDisplayName } from '../../services/sessionSelectors';
import { useNavContextStore } from '../../store/useNavContextStore';
import { useVaultStore } from '../../store/useVaultStore';

interface StudentsDirectoryProps {
  onSelectEleve: (eleveId: string) => void;
  onCreateEleve: () => void;
}

export function StudentsDirectory({ onSelectEleve, onCreateEleve }: StudentsDirectoryProps) {
  const vault = useVaultStore((s) => s.vault);
  const selectedEcoleId = useVaultStore((s) => s.selectedEcoleId);
  const discreetMode = useVaultStore((s) => s.discreetMode);
  const classeFilter = useNavContextStore((s) => s.directoryClasseFilterId);
  const setClasseFilter = useNavContextStore((s) => s.setDirectoryClasseFilterId);

  const [palierFilter, setPalierFilter] = useState<'tous' | '1' | '2' | '3'>('tous');
  const [piFilter, setPiFilter] = useState<'tous' | 'avec' | 'sans'>('tous');
  const [technoOnly, setTechnoOnly] = useState(false);
  const [consentAlertOnly, setConsentAlertOnly] = useState(false);
  const [showArchived, setShowArchived] = useState(false);

  const activeTierMap = useMemo(() => {
    const map = new Map<string, PalierRAI[]>();
    if (!vault) return map;
    for (const h of vault.historiquesPaliers) {
      if (h.dateFin !== null) continue;
      const arr = map.get(h.eleveId) ?? [];
      if (!arr.includes(h.palier)) arr.push(h.palier);
      map.set(h.eleveId, arr);
    }
    return map;
  }, [vault]);

  if (!vault) return null;

  const ecoleById = new Map(vault.ecoles.map((e) => [e.id, e]));
  const classeById = new Map(vault.classesTitulaires.map((c) => [c.id, c]));
  const availableClasses = vault.classesTitulaires.filter(
    (c) => selectedEcoleId === 'toutes' || c.ecoleId === selectedEcoleId,
  );

  const filteredEleves: Eleve[] = vault.eleves
    .filter((e) => (showArchived ? true : !e.statutArchive))
    .filter((e) => selectedEcoleId === 'toutes' || e.ecoleId === selectedEcoleId)
    .filter((e) => classeFilter === 'toutes' || e.classeActuelleId === classeFilter)
    .filter((e) => {
      if (palierFilter === 'tous') return true;
      const tiers = activeTierMap.get(e.id) ?? [];
      return tiers.includes(Number(palierFilter) as PalierRAI);
    })
    .filter((e) =>
      piFilter === 'tous' ? true : piFilter === 'avec' ? e.aPlanIntervention : !e.aPlanIntervention,
    )
    .filter((e) => (!technoOnly ? true : e.aidesTechno.length > 0))
    .filter((e) => (!consentAlertOnly ? true : e.consentementEclaire.statut !== 'signe'));

  const archivedCount = vault.eleves.filter(
    (e) => e.statutArchive && (selectedEcoleId === 'toutes' || e.ecoleId === selectedEcoleId),
  ).length;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">Élèves</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Dossiers cloisonnés : Dossier bleu (confidentiel) et Synthèses & Partage.
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateEleve}
          className="inline-flex h-8 items-center gap-1 rounded-md bg-indigo-600 px-3 text-xs font-medium text-white hover:bg-indigo-700"
        >
          <Plus className="h-3.5 w-3.5" /> Nouvel élève
        </button>
      </div>

      {/* Barre de filtres multi-critères */}
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white p-3 text-xs dark:border-slate-800 dark:bg-slate-900">
        <select
          aria-label="Filtrer par classe"
          value={classeFilter}
          onChange={(e) => setClasseFilter(e.target.value)}
          className="h-8 rounded border border-slate-200 bg-slate-50 px-2 text-xs dark:border-slate-700 dark:bg-slate-950"
        >
          <option value="toutes">Toutes les classes</option>
          {availableClasses.map((c) => (
            <option key={c.id} value={c.id}>Gr. {c.nomGroupe} ({c.niveau})</option>
          ))}
        </select>

        <select
          aria-label="Filtrer par palier actif"
          value={palierFilter}
          onChange={(e) => setPalierFilter(e.target.value as 'tous' | '1' | '2' | '3')}
          className="h-8 rounded border border-slate-200 bg-slate-50 px-2 text-xs dark:border-slate-700 dark:bg-slate-950"
        >
          <option value="tous">Tous les paliers</option>
          <option value="1">Palier 1</option>
          <option value="2">Palier 2</option>
          <option value="3">Palier 3</option>
        </select>

        <select
          aria-label="Filtrer par statut PI"
          value={piFilter}
          onChange={(e) => setPiFilter(e.target.value as 'tous' | 'avec' | 'sans')}
          className="h-8 rounded border border-slate-200 bg-slate-50 px-2 text-xs dark:border-slate-700 dark:bg-slate-950"
        >
          <option value="tous">PI : tous</option>
          <option value="avec">Avec PI</option>
          <option value="sans">Sans PI</option>
        </select>

        <button
          type="button"
          onClick={() => setTechnoOnly((v) => !v)}
          className={`inline-flex h-8 items-center gap-1 rounded border px-2.5 font-medium ${
            technoOnly
              ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-950/60 dark:text-indigo-300'
              : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
          }`}
        >
          <Laptop className="h-3.5 w-3.5" /> Aides techno
        </button>

        <button
          type="button"
          onClick={() => setConsentAlertOnly((v) => !v)}
          className={`inline-flex h-8 items-center gap-1 rounded border px-2.5 font-medium ${
            consentAlertOnly
              ? 'border-amber-500 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
              : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
          }`}
        >
          <AlertTriangle className="h-3.5 w-3.5" /> Consentement manquant
        </button>

        {archivedCount > 0 && (
          <button
            type="button"
            onClick={() => setShowArchived((v) => !v)}
            className={`ml-auto inline-flex h-8 items-center gap-1 rounded border px-2.5 font-medium ${
              showArchived
                ? 'border-slate-500 bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-100'
                : 'border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400'
            }`}
          >
            <Archive className="h-3.5 w-3.5" /> Archivés ({archivedCount})
          </button>
        )}
      </div>

      {/* Liste compacte */}
      {filteredEleves.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900">
          Aucun élève ne correspond aux filtres sélectionnés.
        </div>
      ) : (
        <div className="divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          {filteredEleves.map((eleve) => {
            const classe = classeById.get(eleve.classeActuelleId);
            const ecole = ecoleById.get(eleve.ecoleId);
            const tiers = [...(activeTierMap.get(eleve.id) ?? [])].sort((a, b) => b - a);
            const missingConsent = eleve.consentementEclaire.statut !== 'signe';

            return (
              <button
                key={eleve.id}
                type="button"
                onClick={() => onSelectEleve(eleve.id)}
                className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/60"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {getStudentDisplayName(eleve, discreetMode)}
                    </span>
                    {!discreetMode && (
                      <span className="font-mono text-[11px] text-slate-400">{eleve.codeDiscret}</span>
                    )}
                    {eleve.statutArchive && (
                      <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-medium text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                        Archivé
                      </span>
                    )}
                    {tiers.map((t) => (
                      <span key={t} className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                        P{t}
                      </span>
                    ))}
                    {eleve.aPlanIntervention && (
                      <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                        PI
                      </span>
                    )}
                    {eleve.aidesTechno.length > 0 && (
                      <span className="inline-flex items-center gap-0.5 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        <Laptop className="h-3 w-3" /> {eleve.aidesTechno[0]?.logiciel}
                      </span>
                    )}
                    {missingConsent ? (
                      <span className="inline-flex items-center gap-0.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                        <AlertTriangle className="h-3 w-3" /> Consentement
                      </span>
                    ) : (
                      <span className="hidden items-center gap-0.5 text-[10px] text-emerald-700 sm:inline-flex dark:text-emerald-400">
                        <UserCheck className="h-3 w-3" /> Signé
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {classe ? `Gr. ${classe.nomGroupe} (${classe.niveau}) · ${classe.nomTitulaire}` : 'Classe non assignée'}
                    {selectedEcoleId === 'toutes' && ecole ? ` · ${ecole.nom}` : ''}
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
