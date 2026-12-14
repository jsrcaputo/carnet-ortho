import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Activity, Lock, Plus, Target } from 'lucide-react';
import type { Eleve, ObjectifMonitorage } from '../../../types/schema';
import { buildCbmMarkers, type CbmPoint } from '../../../services/cbmMath';
import { formatMeasureValue } from '../../../services/probePreview';
import {
  formatDateFrCa,
  getStudentDisplayName,
  todayIsoDate,
} from '../../../services/sessionSelectors';
import { useVaultStore } from '../../../store/useVaultStore';
import { CbmProgressChart } from '../../../components/charts/CbmProgressChart';

interface CbmTabProps {
  eleve: Eleve;
}

export function CbmTab({ eleve }: CbmTabProps) {
  const vault = useVaultStore((s) => s.vault);
  const discreetMode = useVaultStore((s) => s.discreetMode);
  const openQuickProbe = useVaultStore((s) => s.openQuickProbe);
  const updateVault = useVaultStore((s) => s.updateVault);
  const showToast = useVaultStore((s) => s.showToast);

  const studentDefs = useMemo(() => {
    if (!vault) return [];
    const usedIds = new Set([
      ...vault.mesuresEleves.filter((m) => m.eleveId === eleve.id).map((m) => m.definitionId),
      ...vault.objectifsMonitorage.filter((o) => o.eleveId === eleve.id).map((o) => o.definitionId),
    ]);
    return [...vault.definitionsMesures].sort((a, b) => {
      const aUsed = usedIds.has(a.id) ? 0 : 1;
      const bUsed = usedIds.has(b.id) ? 0 : 1;
      return aUsed - bUsed || a.nom.localeCompare(b.nom);
    });
  }, [vault, eleve.id]);

  const [selectedDefId, setSelectedDefId] = useState(studentDefs[0]?.id ?? '');
  const [editingGoal, setEditingGoal] = useState(false);
  const [dateDebut, setDateDebut] = useState(todayIsoDate());
  const [scoreDepart, setScoreDepart] = useState('');
  const [dateCible, setDateCible] = useState(todayIsoDate());
  const [scoreCible, setScoreCible] = useState('');

  useEffect(() => {
    if (studentDefs[0]) setSelectedDefId(studentDefs[0].id);
    setEditingGoal(false);
  }, [eleve.id]);

  if (!vault) return null;

  const activeDef = vault.definitionsMesures.find((d) => d.id === selectedDefId) ?? studentDefs[0];
  const measures = activeDef
    ? vault.mesuresEleves
        .filter((m) => m.eleveId === eleve.id && m.definitionId === activeDef.id)
        .sort((a, b) => a.date.localeCompare(b.date))
    : [];
  const activeObj = activeDef
    ? vault.objectifsMonitorage.find((o) => o.eleveId === eleve.id && o.definitionId === activeDef.id)
    : undefined;

  const numericPoints: CbmPoint[] = measures
    .filter((m) => m.valeurNum !== undefined)
    .map((m) => ({
      id: m.id,
      date: m.date,
      value: m.valeurNum!,
      denominateur: m.denominateur,
      estNormalise: activeDef?.estNormalise,
    }));

  const markers = buildCbmMarkers(
    eleve.id,
    vault.historiquesPaliers,
    vault.inscriptions,
    vault.dispositifs,
  );

  const openGoalForm = () => {
    if (activeObj) {
      setDateDebut(activeObj.dateDebut);
      setScoreDepart(String(activeObj.scoreDepart));
      setDateCible(activeObj.dateCible);
      setScoreCible(String(activeObj.scoreCible));
    } else {
      const firstPt = numericPoints[0];
      setDateDebut(firstPt?.date ?? todayIsoDate());
      setScoreDepart(firstPt ? String(firstPt.value) : '');
      const future = new Date();
      future.setDate(future.getDate() + 42);
      setDateCible(future.toISOString().slice(0, 10));
      setScoreCible('');
    }
    setEditingGoal(true);
  };

  const handleSaveGoal = (e: FormEvent) => {
    e.preventDefault();
    if (!activeDef) return;
    const sDep = Number(scoreDepart.replace(',', '.'));
    const sCib = Number(scoreCible.replace(',', '.'));
    if (Number.isNaN(sDep) || Number.isNaN(sCib)) return;

    const nextObj: ObjectifMonitorage = {
      id: activeObj?.id ?? `obj-${crypto.randomUUID().slice(0, 8)}`,
      eleveId: eleve.id,
      definitionId: activeDef.id,
      dateDebut,
      scoreDepart: sDep,
      dateCible,
      scoreCible: sCib,
    };

    updateVault((curr) => ({
      ...curr,
      objectifsMonitorage: activeObj
        ? curr.objectifsMonitorage.map((o) => (o.id === activeObj.id ? nextObj : o))
        : [...curr.objectifsMonitorage, nextObj],
    }));
    setEditingGoal(false);
    showToast('Ligne cible (objectif de monitorage) enregistrée.', 'success');
  };

  return (
    <div className="space-y-4">
      {/* Barre de sélection sonde + actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2">
          <Activity className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <select
            aria-label="Sélectionner une sonde CBM"
            value={activeDef?.id ?? ''}
            onChange={(e) => { setSelectedDefId(e.target.value); setEditingGoal(false); }}
            className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-950"
          >
            {studentDefs.map((def) => {
              const count = vault.mesuresEleves.filter((m) => m.eleveId === eleve.id && m.definitionId === def.id).length;
              return (
                <option key={def.id} value={def.id}>
                  {def.nom} ({count}) {def.estNormalise ? '🔒' : ''}
                </option>
              );
            })}
          </select>
          {activeDef?.estNormalise && (
            <span className="inline-flex items-center gap-1 rounded bg-blue-100 px-2 py-0.5 text-[11px] font-medium text-blue-800 dark:bg-blue-950 dark:text-blue-300">
              <Lock className="h-3 w-3" /> Non exportable (normalisé)
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openGoalForm}
            className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Target className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            {activeObj ? 'Modifier ligne cible' : 'Définir ligne cible'}
          </button>
          <button
            type="button"
            onClick={() => openQuickProbe({ eleveId: eleve.id })}
            className="inline-flex h-8 items-center gap-1 rounded-md bg-indigo-600 px-3 text-xs font-medium text-white hover:bg-indigo-700"
          >
            <Plus className="h-3.5 w-3.5" /> + Pistage
          </button>
        </div>
      </div>

      {/* Formulaire ligne cible */}
      {editingGoal && activeDef && (
        <form onSubmit={handleSaveGoal} className="grid gap-2.5 rounded-lg border border-indigo-200 bg-indigo-50/50 p-3 sm:grid-cols-5 dark:border-indigo-900 dark:bg-indigo-950/30">
          <label className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
            Date départ
            <input type="date" required value={dateDebut} onChange={(e) => setDateDebut(e.target.value)} className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-950" />
          </label>
          <label className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
            Score départ
            <input type="number" step="0.1" required value={scoreDepart} onChange={(e) => setScoreDepart(e.target.value)} className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-950" />
          </label>
          <label className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
            Date cible
            <input type="date" required value={dateCible} onChange={(e) => setDateCible(e.target.value)} className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-950" />
          </label>
          <label className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
            Score cible
            <input type="number" step="0.1" required value={scoreCible} onChange={(e) => setScoreCible(e.target.value)} className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-950" />
          </label>
          <div className="flex items-end gap-1.5">
            <button type="submit" className="h-7 flex-1 rounded bg-indigo-600 px-2 text-xs font-medium text-white hover:bg-indigo-700">Valider</button>
            <button type="button" onClick={() => setEditingGoal(false)} className="h-7 rounded border border-slate-300 bg-white px-2 text-xs dark:border-slate-700 dark:bg-slate-900">Annuler</button>
          </div>
        </form>
      )}

      {/* Graphique SVG natif */}
      {activeDef && (
        <CbmProgressChart
          studentLabel={getStudentDisplayName(eleve, discreetMode)}
          definition={activeDef}
          points={numericPoints}
          objectif={activeObj}
          markers={markers}
          discreetMode={discreetMode}
        />
      )}

      {/* Tableau brut des mesures pour cette sonde (Zone Bleue) */}
      {activeDef && measures.length > 0 && (
        <div className="rounded-lg border border-blue-200 bg-white p-3 dark:border-blue-900 dark:bg-slate-900">
          <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-blue-800 dark:text-blue-300">
            <Lock className="h-3.5 w-3.5" />
            Mesures brutes & analyses d’erreurs (Zone Bleue)
          </h4>
          <div className="divide-y divide-slate-100 text-xs dark:divide-slate-800">
            {[...measures].reverse().map((m) => (
              <div key={m.id} className="flex flex-wrap items-center justify-between gap-2 py-1.5">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[11px] text-slate-500">{formatDateFrCa(m.date)}</span>
                  <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                    {formatMeasureValue(activeDef, m.valeurNum, m.denominateur, m.valeurQual)}
                  </span>
                </div>
                {m.analyseErreurs && (
                  <span className="text-[11px] text-blue-800 dark:text-blue-300">{m.analyseErreurs}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
