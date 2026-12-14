import { useEffect, useMemo, useState } from 'react';
import { Lock } from 'lucide-react';
import type {
  CibleApprentissage,
  DomaineOrtho,
  Eleve,
  NiveauHabileteOrtho,
} from '../../../types/schema';
import {
  buildSyntheseTextFromLists,
  compareSnapshots,
  duplicateLatestSnapshot,
  getLastSessionScaffoldingHint,
  translateSnapshotToShareableLists,
  type SessionScaffoldingHint,
} from '../../../services/skillsComparator';
import {
  formatDateFrCa,
  getStudentDisplayName,
  todayIsoDate,
} from '../../../services/sessionSelectors';
import { useVaultStore } from '../../../store/useVaultStore';
import { detectThirdPartyNames } from '../../../utils/antiTiers';
import { AntiTiersBanner } from '../../../components/common/AntiTiersBanner';
import { SkillsProfileChart } from '../../../components/charts/SkillsProfileChart';
import { SkillsDomainBlock } from './SkillsDomainBlock';
import { SkillsPortraitToolbar } from './SkillsPortraitToolbar';

interface SkillsPortraitTabProps {
  eleve: Eleve;
  onPushedToShareable: () => void;
}

export function SkillsPortraitTab({ eleve, onPushedToShareable }: SkillsPortraitTabProps) {
  const vault = useVaultStore((s) => s.vault);
  const discreetMode = useVaultStore((s) => s.discreetMode);
  const updateVault = useVaultStore((s) => s.updateVault);
  const showToast = useVaultStore((s) => s.showToast);

  const snapshots = useMemo(
    () =>
      (vault?.instantanesHabiletes ?? [])
        .filter((s) => s.eleveId === eleve.id)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [vault?.instantanesHabiletes, eleve.id],
  );

  const [activeSnapId, setActiveSnapId] = useState(snapshots[0]?.id ?? '');
  const [compareSnapId, setCompareSnapId] = useState(snapshots[1]?.id ?? '');
  const [blocksOpen, setBlocksOpen] = useState(false);

  useEffect(() => {
    setActiveSnapId(snapshots[0]?.id ?? '');
    setCompareSnapId(snapshots[1]?.id ?? '');
  }, [eleve.id, snapshots.length]);

  const activeSnap = snapshots.find((s) => s.id === activeSnapId) ?? snapshots[0];
  const compareSnap =
    compareSnapId && compareSnapId !== activeSnap?.id
      ? snapshots.find((s) => s.id === compareSnapId)
      : undefined;

  const comparison = useMemo(
    () => compareSnapshots(compareSnap, activeSnap, vault?.cibles ?? [], eleve.blocsHabiletesActifs),
    [compareSnap, activeSnap, vault?.cibles, eleve.blocsHabiletesActifs],
  );

  const hintsByCibleId = useMemo(() => {
    const map: Record<string, SessionScaffoldingHint | null> = {};
    if (!vault) return map;
    const activeSet = new Set(eleve.blocsHabiletesActifs);
    for (const c of vault.cibles) {
      if (!activeSet.has(c.domaine)) continue;
      map[c.id] = getLastSessionScaffoldingHint(
        eleve.id,
        c.id,
        vault.seances,
        vault.participations,
        vault.parametres.echelleEtayage,
      );
    }
    return map;
  }, [vault, eleve.id, eleve.blocsHabiletesActifs]);

  const antiTiersNote = useMemo(
    () => detectThirdPartyNames(activeSnap?.noteTravailConfidentielle ?? '', eleve.id, vault?.eleves ?? []),
    [activeSnap?.noteTravailConfidentielle, eleve.id, vault?.eleves],
  );

  if (!vault) return null;

  const handleCreateSnapshot = () => {
    const next = duplicateLatestSnapshot(eleve.id, snapshots, todayIsoDate());
    const previousId = snapshots[0]?.id ?? '';
    updateVault((curr) => ({ ...curr, instantanesHabiletes: [next, ...curr.instantanesHabiletes] }));
    setActiveSnapId(next.id);
    if (previousId) setCompareSnapId(previousId);
    showToast('Nouvel état des lieux dupliqué — prêt pour mise à jour rapide (~1 min).', 'success');
  };

  const handleToggleBlock = (dom: DomaineOrtho) => {
    const nextBlocks = eleve.blocsHabiletesActifs.includes(dom)
      ? eleve.blocsHabiletesActifs.filter((b) => b !== dom)
      : [...eleve.blocsHabiletesActifs, dom];
    updateVault((curr) => ({
      ...curr,
      eleves: curr.eleves.map((el) =>
        el.id === eleve.id ? { ...el, blocsHabiletesActifs: nextBlocks } : el,
      ),
    }));
  };

  const handleSelectLevel = (cibleId: string, level: NiveauHabileteOrtho) => {
    if (!activeSnap) return;
    updateVault((curr) => ({
      ...curr,
      instantanesHabiletes: curr.instantanesHabiletes.map((s) =>
        s.id === activeSnap.id ? { ...s, evaluations: { ...s.evaluations, [cibleId]: level } } : s,
      ),
    }));
  };

  const handleNoteChange = (value: string) => {
    if (!activeSnap) return;
    updateVault((curr) => ({
      ...curr,
      instantanesHabiletes: curr.instantanesHabiletes.map((s) =>
        s.id === activeSnap.id ? { ...s, noteTravailConfidentielle: value } : s,
      ),
    }));
  };

  const handleAddCustomTarget = (
    domaine: DomaineOrtho,
    sousDomaine: string,
    libelle: string,
    refPDA?: string,
  ) => {
    const created: CibleApprentissage = {
      id: `cus-${crypto.randomUUID().slice(0, 8)}`,
      domaine,
      sousDomaine,
      libelle,
      cyclesCibles: ['cycle1', 'cycle2', 'cycle3'],
      refPDA_optionnelle: refPDA,
      estPersonnalisee: true,
    };
    updateVault((curr) => ({ ...curr, cibles: [...curr.cibles, created] }));
    showToast('Cible maison ajoutée au catalogue.', 'success');
  };

  const handlePushSynthesis = () => {
    if (!activeSnap) return;
    const lists = translateSnapshotToShareableLists(activeSnap, vault.cibles, eleve.blocsHabiletesActifs);
    const texte = buildSyntheseTextFromLists(lists);
    updateVault((curr) => ({
      ...curr,
      eleves: curr.eleves.map((el) =>
        el.id === eleve.id
          ? { ...el, syntheseHabiletesPartageable: { dateMiseAJour: todayIsoDate(), texte } }
          : el,
      ),
    }));
    showToast('Synthèse interprétée poussée vers Synthèses & Partage.', 'success');
    onPushedToShareable();
  };

  return (
    <div className="space-y-4">
      <SkillsPortraitToolbar
        snapshots={snapshots}
        activeSnapId={activeSnap?.id ?? ''}
        compareSnapId={compareSnapId}
        activeBlocks={eleve.blocsHabiletesActifs}
        blocksOpen={blocksOpen}
        onSelectActive={setActiveSnapId}
        onSelectCompare={setCompareSnapId}
        onToggleBlocksPanel={() => setBlocksOpen((v) => !v)}
        onToggleBlock={handleToggleBlock}
        onCreateSnapshot={handleCreateSnapshot}
        onPushSynthesis={handlePushSynthesis}
      />

      {!activeSnap ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900">
          Aucun état des lieux enregistré. Cliquez sur <strong>Nouvel état des lieux</strong> pour créer le premier portrait d’habiletés.
        </div>
      ) : (
        <>
          {compareSnap && (
            <div className="flex flex-wrap items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs tabular-nums dark:border-slate-800 dark:bg-slate-900">
              <span className="text-slate-500">Comparaison ({comparison.daysSpan} j) :</span>
              <span className="rounded bg-emerald-50 px-2 py-0.5 font-medium text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                {comparison.gainsCount} gain{comparison.gainsCount > 1 ? 's' : ''}
              </span>
              <span className="rounded bg-amber-50 px-2 py-0.5 font-medium text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                {comparison.stagnantCount} stagnante{comparison.stagnantCount > 1 ? 's' : ''} (&gt; 8 sem.)
              </span>
              <span className="rounded bg-rose-50 px-2 py-0.5 font-medium text-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
                {comparison.regressionsCount} régression{comparison.regressionsCount > 1 ? 's' : ''}
              </span>
            </div>
          )}

          <SkillsProfileChart
            studentLabel={getStudentDisplayName(eleve, discreetMode)}
            metrics={comparison.subdomainMetrics}
            olderDate={compareSnap ? formatDateFrCa(compareSnap.date) : undefined}
            newerDate={formatDateFrCa(activeSnap.date)}
            discreetMode={discreetMode}
          />

          <div className="space-y-3">
            {eleve.blocsHabiletesActifs.map((dom) => (
              <SkillsDomainBlock
                key={dom}
                domaine={dom}
                cibles={vault.cibles.filter((c) => c.domaine === dom)}
                evaluations={activeSnap.evaluations}
                comparisonByCibleId={comparison.byCibleId}
                hintsByCibleId={hintsByCibleId}
                hasComparison={Boolean(compareSnap)}
                onSelectLevel={handleSelectLevel}
                onAddCustomTarget={handleAddCustomTarget}
              />
            ))}
          </div>

          <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-3 dark:border-blue-900 dark:bg-blue-950/30">
            <label className="block text-xs font-semibold text-blue-800 dark:text-blue-300">
              <Lock className="mr-1 inline h-3.5 w-3.5" />
              Note de travail de l’état des lieux (Zone Bleue — jamais exportée en brut)
              <textarea
                rows={2}
                value={activeSnap.noteTravailConfidentielle ?? ''}
                onChange={(e) => handleNoteChange(e.target.value)}
                placeholder="Hypothèses pédagogiques, leviers d’étayage, obstacles observés…"
                className="mt-1.5 w-full rounded border border-blue-200 bg-white px-2.5 py-1.5 text-xs font-normal text-slate-900 focus:border-blue-500 focus:outline-none dark:border-blue-900 dark:bg-slate-950 dark:text-slate-100"
              />
            </label>
            <AntiTiersBanner matches={antiTiersNote} discreetMode={discreetMode} />
          </div>
        </>
      )}
    </div>
  );
}
