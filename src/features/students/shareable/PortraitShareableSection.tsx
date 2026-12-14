import { useMemo } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';
import type { Eleve } from '../../../types/schema';
import {
  buildSyntheseTextFromLists,
  translateSnapshotToShareableLists,
} from '../../../services/skillsComparator';
import { formatDateFrCa, todayIsoDate } from '../../../services/sessionSelectors';
import { useVaultStore } from '../../../store/useVaultStore';
import { detectThirdPartyNames } from '../../../utils/antiTiers';
import { AntiTiersBanner } from '../../../components/common/AntiTiersBanner';

interface PortraitShareableSectionProps {
  eleve: Eleve;
}

/**
 * Traduction automatique du dernier InstantaneHabiletes en 3 listes factuelles partageables
 * (strictement vierges de toute donnée brute Zone Bleue), prêtes pour Bilans / SPI (Jalon 4).
 */
export function PortraitShareableSection({ eleve }: PortraitShareableSectionProps) {
  const vault = useVaultStore((s) => s.vault);
  const discreetMode = useVaultStore((s) => s.discreetMode);
  const updateVault = useVaultStore((s) => s.updateVault);
  const showToast = useVaultStore((s) => s.showToast);

  const latestSnapshot = useMemo(
    () =>
      (vault?.instantanesHabiletes ?? [])
        .filter((s) => s.eleveId === eleve.id)
        .sort((a, b) => b.date.localeCompare(a.date))[0],
    [vault?.instantanesHabiletes, eleve.id],
  );

  const lists = useMemo(
    () =>
      translateSnapshotToShareableLists(
        latestSnapshot,
        vault?.cibles ?? [],
        eleve.blocsHabiletesActifs,
      ),
    [latestSnapshot, vault?.cibles, eleve.blocsHabiletesActifs],
  );

  const syntheseTexte = eleve.syntheseHabiletesPartageable?.texte ?? '';
  const antiTiers = useMemo(
    () => detectThirdPartyNames(syntheseTexte, eleve.id, vault?.eleves ?? []),
    [syntheseTexte, eleve.id, vault?.eleves],
  );

  if (!vault) return null;

  const handleSaveText = (texte: string) => {
    updateVault((curr) => ({
      ...curr,
      eleves: curr.eleves.map((el) =>
        el.id === eleve.id
          ? { ...el, syntheseHabiletesPartageable: { dateMiseAJour: todayIsoDate(), texte } }
          : el,
      ),
    }));
  };

  const handleGenerateFromLatest = () => {
    const generated = buildSyntheseTextFromLists(lists);
    handleSaveText(generated);
    showToast('Synthèse partageable régénérée depuis le dernier état des lieux.', 'success');
  };

  return (
    <div className="rounded-lg border border-emerald-200 bg-white p-4 dark:border-emerald-900 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-emerald-900 dark:text-emerald-200">
            <Sparkles className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            Traduction partageable du Portrait d’habiletés (prêt Bilans / SPI)
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {latestSnapshot
              ? `Générée automatiquement depuis l’état des lieux du ${formatDateFrCa(latestSnapshot.date)} — aucune note brute Zone Bleue.`
              : 'Aucun état des lieux consigné côté Dossier bleu pour le moment.'}
          </p>
        </div>

        {latestSnapshot && (
          <button
            type="button"
            onClick={handleGenerateFromLatest}
            className="inline-flex h-8 items-center gap-1 rounded-md border border-emerald-600 bg-emerald-50 px-2.5 text-xs font-medium text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-300"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Actualiser le texte
          </button>
        )}
      </div>

      {/* 3 listes factuelles partageables */}
      {latestSnapshot && (
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          <div className="rounded-md border border-emerald-200 bg-emerald-50/50 p-3 dark:border-emerald-900 dark:bg-emerald-950/30">
            <h4 className="text-xs font-semibold text-emerald-900 dark:text-emerald-300">
              Capacités / Forces ({lists.forces.length})
            </h4>
            {lists.forces.length === 0 ? (
              <p className="mt-1 text-[11px] text-slate-500">Aucune cible en autonomie/transfert.</p>
            ) : (
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-700 dark:text-slate-300">
                {lists.forces.map((item) => <li key={item}>{item}</li>)}
              </ul>
            )}
          </div>

          <div className="rounded-md border border-indigo-200 bg-indigo-50/40 p-3 dark:border-indigo-900 dark:bg-indigo-950/30">
            <h4 className="text-xs font-semibold text-indigo-900 dark:text-indigo-300">
              En cours de consolidation ({lists.consolidation.length})
            </h4>
            {lists.consolidation.length === 0 ? (
              <p className="mt-1 text-[11px] text-slate-500">Aucune cible en pratique guidée.</p>
            ) : (
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-700 dark:text-slate-300">
                {lists.consolidation.map((item) => <li key={item}>{item}</li>)}
              </ul>
            )}
          </div>

          <div className="rounded-md border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
            <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Besoins / Cibles prioritaires ({lists.priorites.length})
            </h4>
            {lists.priorites.length === 0 ? (
              <p className="mt-1 text-[11px] text-slate-500">Aucune cible en modelage soutenu.</p>
            ) : (
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-700 dark:text-slate-300">
                {lists.priorites.map((item) => <li key={item}>{item}</li>)}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Synthèse rédactionnelle partageable avec contrôle anti-tiers */}
      <div className="mt-3">
        <label className="block text-xs font-medium text-emerald-900 dark:text-emerald-200">
          Synthèse interprétée partageable (alimentera Bilans, Fiche titulaire et SPI au Jalon 4)
          <textarea
            rows={4}
            value={syntheseTexte}
            onChange={(e) => handleSaveText(e.target.value)}
            placeholder="Rédigez ou cliquez sur « Actualiser le texte » pour pré-remplir à partir des 3 listes ci-dessus…"
            className="mt-1.5 w-full rounded-md border border-emerald-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-emerald-900 dark:bg-slate-950 dark:text-slate-100"
          />
        </label>
        <AntiTiersBanner matches={antiTiers} discreetMode={discreetMode} />
      </div>
    </div>
  );
}
