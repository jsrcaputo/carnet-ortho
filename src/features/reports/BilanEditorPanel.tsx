import { Copy, Printer, Share2, Trash2 } from 'lucide-react';
import type { BilanSynthese, Eleve } from '../../types/schema';
import { TYPE_BILAN_LABELS } from '../../services/bilanExports';
import { getStudentDisplayName } from '../../services/sessionSelectors';
import type { AntiTiersMatch } from '../../utils/antiTiers';
import { AntiTiersBanner } from '../../components/common/AntiTiersBanner';
import { BilanAvisTechnoFields } from './BilanAvisTechnoFields';

interface BilanEditorPanelProps {
  bilan: BilanSynthese;
  eleve: Eleve;
  discreetMode: boolean;
  antiTiersMatches: AntiTiersMatch[];
  onPatch: (patch: Partial<BilanSynthese>) => void;
  onExportMode: (mode: 'spi' | 'print') => void;
  onDelete: (id: string) => void;
}

export function BilanEditorPanel({
  bilan,
  eleve,
  discreetMode,
  antiTiersMatches,
  onPatch,
  onExportMode,
  onDelete,
}: BilanEditorPanelProps) {
  return (
    <div className="space-y-3 rounded-lg border border-emerald-200 bg-white p-4 dark:border-emerald-900 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
            <Share2 className="h-3.5 w-3.5" />
            {TYPE_BILAN_LABELS[bilan.type]} · {getStudentDisplayName(eleve, discreetMode)}
          </div>
          <p className="mt-0.5 font-mono text-[11px] tabular-nums text-slate-500">
            Dose calculée : {bilan.doseCalculeeSnapshot.seancesRecues}/{bilan.doseCalculeeSnapshot.seancesPlanifiees} reçues · {bilan.doseCalculeeSnapshot.absencesEleve} abs. · {bilan.doseCalculeeSnapshot.annulationsEcole} annul.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <select
            value={bilan.statut}
            onChange={(e) => onPatch({ statut: e.target.value as 'brouillon' | 'finalise' })}
            className="h-8 rounded border border-slate-300 bg-white px-2 text-xs dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="brouillon">Brouillon</option>
            <option value="finalise">Finalisé</option>
          </select>
          <button
            type="button"
            onClick={() => onExportMode('spi')}
            className="inline-flex h-8 items-center gap-1 rounded-md border border-emerald-600 bg-emerald-50 px-2.5 text-xs font-medium text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-300"
          >
            <Copy className="h-3.5 w-3.5" /> Copier pour SPI
          </button>
          <button
            type="button"
            onClick={() => onExportMode('print')}
            className="inline-flex h-8 items-center gap-1 rounded-md bg-emerald-700 px-2.5 text-xs font-medium text-white hover:bg-emerald-800"
          >
            <Printer className="h-3.5 w-3.5" /> Imprimer PDF
          </button>
          <button
            type="button"
            onClick={() => onDelete(bilan.id)}
            title="Supprimer"
            className="inline-flex h-8 w-8 items-center justify-center rounded border border-slate-200 text-slate-400 hover:text-rose-600 dark:border-slate-700"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <AntiTiersBanner matches={antiTiersMatches} discreetMode={discreetMode} />

      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
        Forces / Capacités observées
        <textarea
          rows={3}
          value={bilan.forces}
          onChange={(e) => onPatch({ forces: e.target.value })}
          className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
        />
      </label>

      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
        Défis / Besoins et cibles prioritaires
        <textarea
          rows={3}
          value={bilan.defis}
          onChange={(e) => onPatch({ defis: e.target.value })}
          className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
        />
      </label>

      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
        Synthèse de progression et réponse à l’intervention (sans données brutes normalisées)
        <textarea
          rows={3}
          value={bilan.progressionSynthese}
          onChange={(e) => onPatch({ progressionSynthese: e.target.value })}
          className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
        />
      </label>

      {bilan.type === 'avis_aide_techno' && bilan.avisAideTechno && (
        <BilanAvisTechnoFields
          details={bilan.avisAideTechno}
          onChange={(avisAideTechno) => onPatch({ avisAideTechno })}
        />
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
          {bilan.type === 'fiche_titulaire'
            ? '2 à 3 stratégies réinvestissables en classe (Pont vers la classe)'
            : 'Recommandations pour la classe'}
          <textarea
            rows={3}
            value={bilan.recommandationsClasse}
            onChange={(e) => onPatch({ recommandationsClasse: e.target.value })}
            className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
          />
        </label>
        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
          Pistes de soutien à la maison
          <textarea
            rows={3}
            value={bilan.recommandationsMaison}
            onChange={(e) => onPatch({ recommandationsMaison: e.target.value })}
            className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
          />
        </label>
      </div>
    </div>
  );
}
