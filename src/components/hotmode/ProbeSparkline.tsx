import type { DefinitionMesure, MesureEleve, ObjectifMonitorage } from '../../types/schema';
import { formatMeasureValue, type ProbeProgressionPreview } from '../../services/probePreview';

interface ProbeSparklineProps {
  definition: DefinitionMesure;
  preview: ProbeProgressionPreview;
  objectif?: ObjectifMonitorage;
  draftDate: string;
  draftScoreNum?: number;
  discreetMode: boolean;
}

/** Aperçu SVG compact de la progression CBM par rapport à la ligne cible (masqué en Mode Discret) */
export function ProbeSparkline({
  definition,
  preview,
  objectif,
  draftDate,
  draftScoreNum,
  discreetMode,
}: ProbeSparklineProps) {
  const numericPoints: Array<{ date: string; value: number; isDraft?: boolean }> = preview.history
    .filter((m): m is MesureEleve & { valeurNum: number } => m.valeurNum !== undefined)
    .map((m) => ({ date: m.date, value: m.valeurNum }));

  if (draftScoreNum !== undefined && !Number.isNaN(draftScoreNum)) {
    numericPoints.push({ date: draftDate, value: draftScoreNum, isDraft: true });
  }

  const allValues = numericPoints.map((p) => p.value);
  if (objectif) {
    allValues.push(objectif.scoreDepart, objectif.scoreCible);
  }
  const minVal = allValues.length > 0 ? Math.min(...allValues) : 0;
  const maxVal = allValues.length > 0 ? Math.max(...allValues) : 100;
  const span = Math.max(1, maxVal - minVal);
  const padY = span * 0.15;
  const yMin = minVal - padY;
  const yMax = maxVal + padY;

  const toY = (v: number) => 56 - ((v - yMin) / Math.max(1, yMax - yMin)) * 48;
  const count = Math.max(1, numericPoints.length);
  const toX = (idx: number) => (count === 1 ? 110 : 12 + (idx / (count - 1)) * 196);

  const polyline = numericPoints.map((p, i) => `${toX(i).toFixed(1)},${toY(p.value).toFixed(1)}`).join(' ');

  const statusTone =
    preview.status === 'au_dessus'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300'
      : preview.status === 'sous_cible'
        ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300'
        : 'border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-300';

  const statusLabel =
    preview.status === 'au_dessus'
      ? 'Au-dessus de la ligne cible'
      : preview.status === 'sous_cible'
        ? 'Sous la ligne cible'
        : preview.status === 'en_ligne'
          ? 'Sur la ligne cible'
          : 'Aucun objectif cible défini';

  return (
    <div className="rounded-md border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-medium text-slate-700 dark:text-slate-300">
          Aperçu de progression
        </span>
        <span className={`rounded border px-2 py-0.5 text-[11px] font-medium ${statusTone}`}>
          {statusLabel}
        </span>
      </div>

      <div className="relative mt-2">
        <svg
          viewBox="0 0 220 64"
          className={`h-16 w-full rounded bg-white dark:bg-slate-900 ${
            discreetMode ? 'blur-sm select-none' : ''
          }`}
        >
          {objectif && (
            <line
              x1={12}
              y1={toY(objectif.scoreDepart)}
              x2={208}
              y2={toY(objectif.scoreCible)}
              stroke="currentColor"
              strokeDasharray="4 3"
              strokeWidth="1.25"
              className="text-slate-400 dark:text-slate-500"
            />
          )}
          {numericPoints.length >= 2 && (
            <polyline
              fill="none"
              points={polyline}
              strokeWidth="2"
              className="stroke-indigo-600 dark:stroke-indigo-400"
            />
          )}
          {numericPoints.map((pt, idx) => (
            <circle
              key={`${pt.date}-${idx}`}
              cx={toX(idx)}
              cy={toY(pt.value)}
              r={pt.isDraft ? 4 : 3}
              className={
                pt.isDraft
                  ? 'fill-emerald-600 stroke-white stroke-1 dark:fill-emerald-400'
                  : 'fill-indigo-600 dark:fill-indigo-400'
              }
            />
          ))}
        </svg>

        {discreetMode && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded bg-slate-900/10 text-[11px] font-medium text-slate-700 dark:text-slate-200">
            Graphique masqué — Mode Discret
          </div>
        )}
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] tabular-nums text-slate-600 dark:text-slate-400">
        <span>
          Dernier :{' '}
          <strong className="text-slate-800 dark:text-slate-200">
            {preview.previous
              ? formatMeasureValue(
                  definition,
                  preview.previous.valeurNum,
                  preview.previous.denominateur,
                  preview.previous.valeurQual,
                )
              : 'Aucun'}
          </strong>
          {preview.delta !== null && (
            <span
              className={`ml-1.5 font-semibold ${
                preview.delta >= 0
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-rose-700 dark:text-rose-400'
              }`}
            >
              ({preview.delta >= 0 ? `+${preview.delta}` : preview.delta})
            </span>
          )}
        </span>

        {objectif && (
          <span>
            Objectif :{' '}
            <strong className="text-slate-800 dark:text-slate-200">
              {objectif.scoreDepart} → {objectif.scoreCible}
            </strong>
            {preview.expectedTargetAtDate !== null && (
              <span className="ml-1.5 text-slate-500">
                (attendu : {preview.expectedTargetAtDate})
              </span>
            )}
          </span>
        )}
      </div>
    </div>
  );
}
