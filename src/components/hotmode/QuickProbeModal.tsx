import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Activity, Lock, X } from 'lucide-react';
import type { MesureEleve } from '../../types/schema';
import { computeProbePreview, formatMeasureUnit } from '../../services/probePreview';
import {
  getDispositifActiveStudents,
  getStudentDisplayName,
  todayIsoDate,
} from '../../services/sessionSelectors';
import { useVaultStore } from '../../store/useVaultStore';
import { ProbeSparkline } from './ProbeSparkline';

export function QuickProbeModal() {
  const vault = useVaultStore((s) => s.vault);
  const open = useVaultStore((s) => s.quickProbeOpen);
  const context = useVaultStore((s) => s.quickProbeContext);
  const selectedEcoleId = useVaultStore((s) => s.selectedEcoleId);
  const discreetMode = useVaultStore((s) => s.discreetMode);
  const closeQuickProbe = useVaultStore((s) => s.closeQuickProbe);
  const updateVault = useVaultStore((s) => s.updateVault);
  const showToast = useVaultStore((s) => s.showToast);

  const eligibleStudents = useMemo(() => {
    if (!vault) return [];
    if (context?.dispositifId) {
      const groupStudents = getDispositifActiveStudents(context.dispositifId, vault.inscriptions, vault.eleves);
      if (groupStudents.length > 0) return groupStudents;
    }
    return vault.eleves.filter(
      (e) => !e.statutArchive && (selectedEcoleId === 'toutes' || e.ecoleId === selectedEcoleId),
    );
  }, [vault, context, selectedEcoleId]);

  const sortedDefinitions = useMemo(() => {
    if (!vault) return [];
    return [...vault.definitionsMesures].sort((a, b) => {
      const rank = (t: string) => (t === 'pistage' ? 0 : t === 'tache_maison' ? 1 : 2);
      return rank(a.type) - rank(b.type) || a.nom.localeCompare(b.nom);
    });
  }, [vault]);

  const [eleveId, setEleveId] = useState('');
  const [definitionId, setDefinitionId] = useState('');
  const [date, setDate] = useState(todayIsoDate());
  const [scoreText, setScoreText] = useState('');
  const [denominateur, setDenominateur] = useState('');
  const [analyseErreurs, setAnalyseErreurs] = useState('');

  useEffect(() => {
    if (!open || !vault) return;
    const chosen =
      (context?.eleveId ? vault.eleves.find((e) => e.id === context.eleveId) : undefined) ??
      eligibleStudents[0];
    const nextEleveId = chosen?.id ?? '';
    setEleveId(nextEleveId);
    setDate(todayIsoDate());
    setScoreText('');
    setAnalyseErreurs('');

    const obj = vault.objectifsMonitorage.find((o) => o.eleveId === nextEleveId);
    const last = vault.mesuresEleves
      .filter((m) => m.eleveId === nextEleveId)
      .sort((a, b) => b.date.localeCompare(a.date))[0];
    const defaultDefId = obj?.definitionId ?? last?.definitionId ?? sortedDefinitions[0]?.id ?? '';
    setDefinitionId(defaultDefId);
    const def = vault.definitionsMesures.find((d) => d.id === defaultDefId);
    setDenominateur(def?.denominateurDefaut ? String(def.denominateurDefaut) : '');
  }, [open, context, vault, eligibleStudents, sortedDefinitions]);

  if (!open || !vault) return null;

  const activeDef = vault.definitionsMesures.find((d) => d.id === definitionId);
  const isQualitatif = activeDef?.unite === 'qualitatif';
  const parsedNum = !isQualitatif && scoreText.trim() !== '' ? Number(scoreText.replace(',', '.')) : undefined;
  const studentHistory = vault.mesuresEleves.filter((m) => m.eleveId === eleveId && m.definitionId === definitionId);
  const activeObj = vault.objectifsMonitorage.find((o) => o.eleveId === eleveId && o.definitionId === definitionId);
  const preview = computeProbePreview(activeDef, studentHistory, activeObj, date, parsedNum);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!eleveId || !activeDef) return;
    if (!isQualitatif && (parsedNum === undefined || Number.isNaN(parsedNum))) return;

    const newMesure: MesureEleve = {
      id: `me-${crypto.randomUUID().slice(0, 8)}`,
      eleveId,
      definitionId: activeDef.id,
      date,
      fenetre: null,
      valeurNum: isQualitatif ? undefined : parsedNum,
      denominateur:
        activeDef.unite === 'score_brut' && denominateur.trim() !== ''
          ? Number(denominateur)
          : activeDef.denominateurDefaut,
      valeurQual: isQualitatif ? scoreText.trim() : undefined,
      analyseErreurs: analyseErreurs.trim() || undefined,
    };
    updateVault((curr) => ({ ...curr, mesuresEleves: [...curr.mesuresEleves, newMesure] }));
    const student = vault.eleves.find((el) => el.id === eleveId);
    showToast(`Pistage enregistré (${student ? getStudentDisplayName(student, discreetMode) : 'Élève'}).`, 'success');
    closeQuickProbe();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Activity className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            Saisie rapide + Pistage (CBM)
          </h2>
          <button type="button" onClick={closeQuickProbe} className="text-slate-400 hover:text-slate-600">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Élève
              <select
                required
                value={eleveId}
                onChange={(e) => setEleveId(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {eligibleStudents.map((el) => (
                  <option key={el.id} value={el.id}>{getStudentDisplayName(el, discreetMode)}</option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Date de passation
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
          </div>

          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Sonde / Mesure active
            <select
              required
              value={definitionId}
              onChange={(e) => {
                setDefinitionId(e.target.value);
                const next = vault.definitionsMesures.find((d) => d.id === e.target.value);
                setDenominateur(next?.denominateurDefaut ? String(next.denominateurDefaut) : '');
              }}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              {sortedDefinitions.map((def) => (
                <option key={def.id} value={def.id}>
                  {def.nom} {def.estNormalise ? '🔒 (Normalisé)' : ''}
                </option>
              ))}
            </select>
          </label>

          {activeDef?.estNormalise && (
            <div className="flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-[11px] text-blue-800 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300">
              <Lock className="h-3.5 w-3.5 shrink-0" />
              Protocole normalisé (Zone Bleue) — strictement exclu de tout export brut.
            </div>
          )}

          <div className="flex items-end gap-2">
            <label className="block flex-1 text-xs font-medium text-slate-600 dark:text-slate-400">
              {isQualitatif
                ? 'Observation qualitative'
                : `Score obtenu (${activeDef ? formatMeasureUnit(activeDef, Number(denominateur) || undefined) : ''})`}
              <input
                type={isQualitatif ? 'text' : 'number'}
                step="0.1"
                autoFocus
                required
                value={scoreText}
                onChange={(e) => setScoreText(e.target.value)}
                placeholder={isQualitatif ? 'Ex. Lecture syllabée fluide' : 'Ex. 54'}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-base font-semibold tabular-nums focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            {activeDef?.unite === 'score_brut' && (
              <label className="block w-24 text-xs font-medium text-slate-600 dark:text-slate-400">
                Sur
                <input
                  type="number"
                  min={1}
                  value={denominateur}
                  onChange={(e) => setDenominateur(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 font-mono text-base tabular-nums dark:border-slate-700 dark:bg-slate-950"
                />
              </label>
            )}
          </div>

          {activeDef && !isQualitatif && (
            <ProbeSparkline
              definition={activeDef}
              preview={preview}
              objectif={activeObj}
              draftDate={date}
              draftScoreNum={parsedNum}
              discreetMode={discreetMode}
            />
          )}

          <div className="rounded-md border border-blue-200 bg-blue-50/60 p-2.5 dark:border-blue-900 dark:bg-blue-950/30">
            <label className="block text-[11px] font-medium text-blue-800 dark:text-blue-300">
              <Lock className="mr-1 inline h-3 w-3" />
              Analyse d’erreurs facultative (Zone Bleue — non exportée)
              <input
                type="text"
                value={analyseErreurs}
                onChange={(e) => setAnalyseErreurs(e.target.value)}
                placeholder="Ex. Confusions graphèmes complexes, omissions de finales…"
                className="mt-1 w-full rounded border border-blue-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-blue-900 dark:bg-slate-950 dark:text-slate-100"
              />
            </label>
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={closeQuickProbe}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={!eleveId || !activeDef || scoreText.trim() === ''}
            className="rounded-md bg-indigo-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Valider le pistage
          </button>
        </div>
      </form>
    </div>
  );
}
