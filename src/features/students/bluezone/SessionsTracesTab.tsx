import { useMemo } from 'react';
import { CalendarCheck, Lock, MessageSquare, Plus, Share2 } from 'lucide-react';
import type { Eleve } from '../../../types/schema';
import { formatMeasureValue } from '../../../services/probePreview';
import {
  formatDateFrCa,
  getStudentSessionTimeline,
} from '../../../services/sessionSelectors';
import { useVaultStore } from '../../../store/useVaultStore';
import { detectThirdPartyNames } from '../../../utils/antiTiers';
import { AntiTiersBanner } from '../../../components/common/AntiTiersBanner';

interface SessionsTracesTabProps {
  eleve: Eleve;
}

export function SessionsTracesTab({ eleve }: SessionsTracesTabProps) {
  const vault = useVaultStore((s) => s.vault);
  const discreetMode = useVaultStore((s) => s.discreetMode);
  const updateVault = useVaultStore((s) => s.updateVault);
  const openQuickCollab = useVaultStore((s) => s.openQuickCollab);

  const timeline = useMemo(
    () =>
      vault
        ? getStudentSessionTimeline(eleve.id, vault.seances, vault.participations)
        : [],
    [vault, eleve.id],
  );

  if (!vault) return null;

  const dispById = new Map(vault.dispositifs.map((d) => [d.id, d]));
  const defById = new Map(vault.definitionsMesures.map((d) => [d.id, d]));
  const etayageByCode = new Map(vault.parametres.echelleEtayage.map((e) => [e.code, e]));

  const studentMeasures = vault.mesuresEleves
    .filter((m) => m.eleveId === eleve.id)
    .sort((a, b) => b.date.localeCompare(a.date));

  const studentCollabs = vault.journalCollaboration
    .filter((c) => c.eleveId === eleve.id)
    .sort((a, b) => b.date.localeCompare(a.date));

  const handleUpdateMicroNote = (participationId: string, nextNote: string) => {
    updateVault((curr) => ({
      ...curr,
      participations: curr.participations.map((p) =>
        p.id === participationId
          ? { ...p, microNoteConfidentielle: nextNote || undefined }
          : p,
      ),
    }));
  };

  return (
    <div className="space-y-4">
      {/* Historique individuel strictement éclaté (zéro nom des pairs) */}
      <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <CalendarCheck className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            Séances individuelles éclatées ({timeline.length})
          </h3>
          <span className="text-[11px] text-blue-700 dark:text-blue-300">
            Vue isolée sans noms des pairs · Micro-notes en Zone Bleue
          </span>
        </div>

        <div className="mt-3 space-y-2">
          {timeline.length === 0 ? (
            <p className="text-xs text-slate-500">Aucune séance enregistrée pour cet élève.</p>
          ) : (
            timeline.map(({ seance, participation }) => {
              const disp = dispById.get(seance.dispositifId);
              const etayage = participation.niveauEtayage
                ? etayageByCode.get(participation.niveauEtayage)
                : undefined;
              const matches = detectThirdPartyNames(
                participation.microNoteConfidentielle ?? '',
                eleve.id,
                vault.eleves,
              );

              return (
                <div
                  key={participation.id}
                  className="rounded-md border border-slate-200 p-2.5 text-xs dark:border-slate-800"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                        {formatDateFrCa(seance.date)}
                      </span>
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {disp?.nom ?? 'Dispositif'}
                      </span>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        Présence : {participation.presence}
                      </span>
                      {etayage && (
                        <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[11px] font-medium text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                          {etayage.libelleCourt}
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-[11px] text-slate-500">{seance.dureeReelleMin} min</span>
                  </div>

                  {/* Micro-note Zone Bleue éditable avec contrôle anti-tiers en temps réel */}
                  <div className="mt-2 rounded border border-blue-200 bg-blue-50/50 p-2 dark:border-blue-900 dark:bg-blue-950/30">
                    <label className="block text-[10px] font-medium text-blue-800 dark:text-blue-300">
                      <Lock className="mr-1 inline h-3 w-3" /> Micro-note Zone Bleue
                      <input
                        type="text"
                        value={participation.microNoteConfidentielle ?? ''}
                        onChange={(e) => handleUpdateMicroNote(participation.id, e.target.value)}
                        placeholder="Ajouter ou ajuster une micro-observation confidentielle…"
                        className="mt-1 w-full rounded border border-blue-200 bg-white px-2 py-1 text-xs font-normal text-slate-900 focus:border-blue-500 focus:outline-none dark:border-blue-900 dark:bg-slate-950 dark:text-slate-100"
                      />
                    </label>
                    <AntiTiersBanner matches={matches} discreetMode={discreetMode} />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Mesures brutes & protocoles normalisés */}
      <div className="rounded-lg border border-blue-200 bg-white p-4 dark:border-blue-900 dark:bg-slate-900">
        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-blue-900 dark:text-blue-200">
          <Lock className="h-4 w-4 text-blue-700 dark:text-blue-400" />
          Toutes les mesures brutes et protocoles ({studentMeasures.length})
        </h3>
        <div className="mt-2.5 divide-y divide-slate-100 text-xs dark:divide-slate-800">
          {studentMeasures.length === 0 ? (
            <p className="py-1 text-slate-500">Aucune mesure enregistrée.</p>
          ) : (
            studentMeasures.map((m) => {
              const def = defById.get(m.definitionId);
              if (!def) return null;
              return (
                <div key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] text-slate-500">{formatDateFrCa(m.date)}</span>
                    <span className="font-medium text-slate-900 dark:text-slate-100">{def.nom}</span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      {formatMeasureValue(def, m.valeurNum, m.denominateur, m.valeurQual)}
                    </span>
                    {def.estNormalise && (
                      <span className="inline-flex items-center gap-1 rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-semibold text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                        <Lock className="h-2.5 w-2.5" /> Non exportable
                      </span>
                    )}
                  </div>
                  {m.analyseErreurs && (
                    <span className="text-[11px] text-blue-800 dark:text-blue-300">{m.analyseErreurs}</span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Journal de collaboration lié à l'élève */}
      <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <MessageSquare className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            Journal de collaboration ({studentCollabs.length})
          </h3>
          <button
            type="button"
            onClick={openQuickCollab}
            className="inline-flex h-7 items-center gap-1 rounded border border-slate-300 px-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
          >
            <Plus className="h-3.5 w-3.5" /> Concertation
          </button>
        </div>

        <div className="mt-2.5 space-y-2">
          {studentCollabs.length === 0 ? (
            <p className="text-xs text-slate-500">Aucune entrée de concertation liée à cet élève.</p>
          ) : (
            studentCollabs.map((c) => (
              <div
                key={c.id}
                className={`rounded-md border p-2.5 text-xs ${
                  c.zoneConfidentielle
                    ? 'border-blue-200 bg-blue-50/40 dark:border-blue-900 dark:bg-blue-950/30'
                    : 'border-emerald-200 bg-emerald-50/30 dark:border-emerald-900 dark:bg-emerald-950/20'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{c.objet}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[11px] text-slate-500">{formatDateFrCa(c.date)}</span>
                    <span className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-medium ${c.zoneConfidentielle ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300' : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'}`}>
                      {c.zoneConfidentielle ? <Lock className="h-2.5 w-2.5" /> : <Share2 className="h-2.5 w-2.5" />}
                      {c.zoneConfidentielle ? 'Zone Bleue' : 'Partageable'}
                    </span>
                  </div>
                </div>
                <p className="mt-1 text-slate-700 dark:text-slate-300">{c.resume}</p>
                {c.suiviPrevu && (
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    Suivi prévu : {c.suiviPrevu}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
