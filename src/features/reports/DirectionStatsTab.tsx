import { useMemo } from 'react';
import { BarChart3, Download, ShieldCheck } from 'lucide-react';
import {
  buildAnonymizedDirectionCsv,
  computeDirectionStats,
  downloadTextFile,
} from '../../services/directionStats';
import { todayIsoDate } from '../../services/sessionSelectors';
import { useVaultStore } from '../../store/useVaultStore';

export function DirectionStatsTab() {
  const vault = useVaultStore((s) => s.vault);
  const selectedEcoleId = useVaultStore((s) => s.selectedEcoleId);
  const showToast = useVaultStore((s) => s.showToast);

  const stats = useMemo(
    () => (vault ? computeDirectionStats(vault, selectedEcoleId) : null),
    [vault, selectedEcoleId],
  );

  if (!vault || !stats) return null;

  const scopeLabel =
    selectedEcoleId === 'toutes'
      ? `Toutes les écoles (${vault.ecoles.length})`
      : (vault.ecoles.find((e) => e.id === selectedEcoleId)?.nom ?? 'École');

  const heuresDirectes = Number((stats.minutesDirectes / 60).toFixed(1));
  const totalAnnulations = stats.annulationsScolaires + stats.annulationsOrtho;

  const handleExportCsv = () => {
    const csv = buildAnonymizedDirectionCsv(stats, scopeLabel);
    downloadTextFile(
      csv,
      `stats-direction-carnet-ortho-${todayIsoDate()}.csv`,
      'text/csv;charset=utf-8',
    );
    showToast('Statistiques agrégées anonymisées exportées en CSV.', 'success');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50/50 p-3.5 dark:border-emerald-900 dark:bg-emerald-950/20">
        <div>
          <h2 className="flex items-center gap-1.5 text-sm font-semibold text-emerald-900 dark:text-emerald-200">
            <ShieldCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            Bilan de service — Statistiques 100 % anonymisées
          </h2>
          <p className="mt-0.5 text-xs text-emerald-800/80 dark:text-emerald-300/80">
            Périmètre : <strong>{scopeLabel}</strong> · Zéro nom, zéro prénom, zéro code élève dans l’export CSV.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex h-8 items-center gap-1.5 rounded-md bg-emerald-700 px-3 text-xs font-medium text-white hover:bg-emerald-800"
        >
          <Download className="h-3.5 w-3.5" /> Exporter CSV anonymisé
        </button>
      </div>

      {/* Répartition par palier RàI */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500">Élèves actifs</div>
          <div className="mt-1 text-2xl font-semibold tabular-nums">{stats.totalElevesActifs}</div>
          <div className="mt-0.5 text-[11px] text-slate-400">
            {stats.avecPI} PI · {stats.avecAideTechno} aides techno
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500">Palier 1 (Prévention)</div>
          <div className="mt-1 text-2xl font-semibold tabular-nums text-slate-700 dark:text-slate-200">
            {stats.parPalier.P1}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-400">
            {stats.parModalite.coenseignement} coenseignement(s)
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500">Palier 2 (Ciblé)</div>
          <div className="mt-1 text-2xl font-semibold tabular-nums text-indigo-700 dark:text-indigo-400">
            {stats.parPalier.P2}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-400">
            {stats.parModalite.sous_groupe} sous-groupe(s)
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500">Palier 3 (Intensif)</div>
          <div className="mt-1 text-2xl font-semibold tabular-nums text-indigo-900 dark:text-indigo-300">
            {stats.parPalier.P3}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-400">
            {stats.parModalite.individuel} suivi(s) individuel(s)
          </div>
        </div>
      </div>

      {/* Fidélité / dose et ventilation temps direct vs soutien indirect */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold">
            <BarChart3 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            Dose réelle & assiduité
          </h3>
          <dl className="mt-3 space-y-2 text-xs tabular-nums">
            <div className="flex justify-between">
              <dt className="text-slate-500">Séances tenues</dt>
              <dd className="font-semibold text-slate-900 dark:text-slate-100">{stats.seancesTenues}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Présences élèves cumulées (P/R)</dt>
              <dd className="font-semibold text-emerald-700 dark:text-emerald-400">{stats.presencesEleves}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Absences / sorties élèves (A/S)</dt>
              <dd className="font-semibold text-amber-700 dark:text-amber-400">{stats.absencesEleves}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Annulations (école / pédago / ortho)</dt>
              <dd className="font-semibold text-slate-700 dark:text-slate-300">
                {totalAnnulations} ({stats.annulationsScolaires} école · {stats.annulationsOrtho} ortho)
              </dd>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2 dark:border-slate-800">
              <dt className="font-medium text-slate-700 dark:text-slate-300">Dose moyenne / élève suivi (P2–P3)</dt>
              <dd className="font-mono font-semibold text-indigo-700 dark:text-indigo-300">
                {stats.doseMoyenneSeances} séances reçues
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold">Temps direct vs soutien indirect</h3>
          <dl className="mt-3 space-y-2 text-xs tabular-nums">
            <div className="flex justify-between">
              <dt className="text-slate-500">Intervention directe (séances tenues)</dt>
              <dd className="font-mono font-semibold text-indigo-700 dark:text-indigo-300">
                {heuresDirectes} h ({stats.minutesDirectes} min)
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Concertations totales consignées</dt>
              <dd className="font-semibold text-slate-900 dark:text-slate-100">{stats.nbConcertationsTotal} entrées</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Dont soutien-conseil Palier 1 (classe)</dt>
              <dd className="font-semibold text-emerald-700 dark:text-emerald-400">{stats.nbConcertationsPalier1} entrées</dd>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-2 dark:border-slate-800">
              <dt className="text-slate-500">Consentements éclairés signés</dt>
              <dd className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                {stats.consentementsSignes} / {stats.totalElevesActifs}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
