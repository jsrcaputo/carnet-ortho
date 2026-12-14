import type { DispositifDoseStats } from '../../services/doseAndAlerts';

interface DoseGaugeProps {
  stats: DispositifDoseStats;
  compact?: boolean;
}

/**
 * Jauge SVG native de fidélité / dose réelle d'intervention :
 * distingue séances reçues (Indigo), absences élève (Ambre) et annulations scolaires/pédago (Slate).
 */
export function DoseGauge({ stats, compact = false }: DoseGaugeProps) {
  const annulationsTotal = stats.annulationsScolaires + stats.annulationsOrtho;
  const denom = Math.max(1, stats.seancesPrevues, stats.seancesTenues + annulationsTotal);

  const wRecues = Math.min(100, (stats.equivRecues / denom) * 100);
  const wAbsences = Math.min(100 - wRecues, (stats.equivAbsences / denom) * 100);
  const wAnnul = Math.min(100 - wRecues - wAbsences, (annulationsTotal / denom) * 100);

  return (
    <div className="space-y-1">
      <svg
        viewBox="0 0 100 8"
        preserveAspectRatio="none"
        role="img"
        aria-label={`Dose réelle : ${stats.seancesTenues} tenues, ${stats.absencesEleves} absences élève, ${annulationsTotal} annulations sur ${stats.seancesPrevues} prévues`}
        className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
      >
        <title>
          {`${stats.seancesTenues} tenues · ${stats.absencesEleves} abs. élève · ${annulationsTotal} annul. / ${stats.seancesPrevues} prévues`}
        </title>
        {wRecues > 0 && (
          <rect x={0} y={0} width={wRecues} height={8} className="fill-indigo-600 dark:fill-indigo-400" />
        )}
        {wAbsences > 0 && (
          <rect x={wRecues} y={0} width={wAbsences} height={8} className="fill-amber-400 dark:fill-amber-500" />
        )}
        {wAnnul > 0 && (
          <rect
            x={wRecues + wAbsences}
            y={0}
            width={wAnnul}
            height={8}
            className="fill-slate-300 dark:fill-slate-600"
          />
        )}
      </svg>

      <div
        className={`flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 tabular-nums text-slate-600 dark:text-slate-400 ${
          compact ? 'text-[11px]' : 'text-xs'
        }`}
      >
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-indigo-600 dark:bg-indigo-400" />
            <strong className="font-medium text-slate-800 dark:text-slate-200">
              {stats.seancesTenues}
            </strong>{' '}
            tenue{stats.seancesTenues > 1 ? 's' : ''}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-amber-400 dark:bg-amber-500" />
            {stats.absencesEleves} abs.
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-slate-300 dark:bg-slate-600" />
            {annulationsTotal} annul.
          </span>
        </div>
        <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
          / {stats.seancesPrevues} prévues
        </span>
      </div>
    </div>
  );
}
