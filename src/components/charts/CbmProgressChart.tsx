import type { DefinitionMesure, ObjectifMonitorage } from '../../types/schema';
import {
  computeOlsTrend,
  type CbmPoint,
  type CbmVerticalMarker,
} from '../../services/cbmMath';
import { formatMeasureUnit } from '../../services/probePreview';
import { daysBetweenIso, formatDateFrCa } from '../../services/sessionSelectors';

interface CbmProgressChartProps {
  studentLabel: string;
  definition: DefinitionMesure;
  points: CbmPoint[];
  objectif?: ObjectifMonitorage;
  markers: CbmVerticalMarker[];
  discreetMode: boolean;
}

const WIDTH = 640;
const HEIGHT = 250;
const PAD = { top: 28, right: 26, bottom: 38, left: 54 };

/**
 * Graphique SVG natif de monitorage CBM (zéro librairie externe) :
 * - points datés
 * - ligne cible (départ -> cible)
 * - droite de tendance linéaire OLS dès 4 points (purement descriptive, zéro IA)
 * - lignes verticales annotées aux changements de palier / dispositif
 * - masquage strict en Mode Discret
 */
export function CbmProgressChart({
  studentLabel,
  definition,
  points,
  objectif,
  markers,
  discreetMode,
}: CbmProgressChartProps) {
  const sorted = [...points].sort((a, b) => a.date.localeCompare(b.date));
  const trend = computeOlsTrend(sorted);
  const unitLabel = formatMeasureUnit(definition, sorted.at(-1)?.denominateur);

  const allDates = sorted.map((p) => p.date);
  if (objectif) allDates.push(objectif.dateDebut, objectif.dateCible);
  if (allDates.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
        Aucun point numérique enregistré pour cette sonde. Cliquez sur <strong>+ Pistage</strong> pour amorcer la courbe.
      </div>
    );
  }

  const sortedDates = [...allDates].sort();
  const minDate = sortedDates[0]!;
  const maxDate = sortedDates.at(-1)!;
  const totalDays = Math.max(7, daysBetweenIso(minDate, maxDate));

  const allY = sorted.map((p) => p.value);
  if (objectif) allY.push(objectif.scoreDepart, objectif.scoreCible);
  if (trend) allY.push(trend.startY, trend.endY);
  const rawMinY = Math.min(...allY);
  const rawMaxY = Math.max(...allY);
  const spanY = Math.max(5, rawMaxY - rawMinY);
  const minY = Math.max(0, Math.floor(rawMinY - spanY * 0.15));
  const maxY = Math.ceil(rawMaxY + spanY * 0.15);

  const plotW = WIDTH - PAD.left - PAD.right;
  const plotH = HEIGHT - PAD.top - PAD.bottom;

  const toX = (iso: string) =>
    PAD.left + (Math.min(totalDays, Math.max(0, daysBetweenIso(minDate, iso))) / totalDays) * plotW;
  const toY = (val: number) =>
    PAD.top + plotH - ((val - minY) / Math.max(1, maxY - minY)) * plotH;

  const visibleMarkers = markers.filter((m) => {
    const d = daysBetweenIso(minDate, m.date);
    return d >= -3 && d <= totalDays + 3;
  });

  const yTicks = Array.from({ length: 5 }, (_, i) => Math.round(minY + ((maxY - minY) * i) / 4));
  const polylinePts = sorted.map((p) => `${toX(p.date).toFixed(1)},${toY(p.value).toFixed(1)}`).join(' ');
  const trendPositive =
    trend !== null && (definition.sensPositif === 'bas' ? trend.slopePerWeek <= 0 : trend.slopePerWeek >= 0);

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="font-semibold text-slate-800 dark:text-slate-100">
          {definition.nom} · <span className="font-mono text-slate-500">{studentLabel}</span>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] tabular-nums text-slate-600 dark:text-slate-400">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-indigo-600 dark:bg-indigo-400" />
            Mesures ({sorted.length})
          </span>
          {objectif && (
            <span className="inline-flex items-center gap-1">
              <span className="h-0.5 w-3 border-t border-dashed border-slate-500" />
              Ligne cible ({objectif.scoreDepart} → {objectif.scoreCible})
            </span>
          )}
          {trend ? (
            <span className={`inline-flex items-center gap-1 font-medium ${trendPositive ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>
              <span className={`h-0.5 w-3 ${trendPositive ? 'bg-emerald-600' : 'bg-amber-500'}`} />
              Tendance OLS : {trend.slopePerWeek >= 0 ? `+${trend.slopePerWeek}` : trend.slopePerWeek} {unitLabel}/sem.
            </span>
          ) : (
            <span className="text-slate-400">Tendance OLS activée dès 4 points</span>
          )}
        </div>
      </div>

      <div className="relative">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`Courbe de monitorage ${definition.nom} pour ${studentLabel}`}
          className={`h-auto w-full select-none ${discreetMode ? 'blur-xs' : ''}`}
        >
          <title>{`${definition.nom} — ${studentLabel}`}</title>

          {/* Grille horizontale & axe Y */}
          {yTicks.map((tick, idx) => {
            const y = toY(tick);
            return (
              <g key={idx}>
                <line x1={PAD.left} y1={y} x2={WIDTH - PAD.right} y2={y} className="stroke-slate-100 dark:stroke-slate-800" strokeWidth="1" />
                <text x={PAD.left - 8} y={y + 3} textAnchor="end" className="fill-slate-400 text-[10px] font-mono">
                  {tick}
                </text>
              </g>
            );
          })}
          <text x={12} y={PAD.top - 10} className="fill-slate-500 text-[10px] font-medium">
            {unitLabel}
          </text>

          {/* Lignes verticales annotées (changements de palier / dispositif) */}
          {visibleMarkers.map((mk, idx) => {
            const x = toX(mk.date);
            const labelY = PAD.top + 10 + (idx % 2) * 12;
            return (
              <g key={mk.id}>
                <line
                  x1={x}
                  y1={PAD.top}
                  x2={x}
                  y2={HEIGHT - PAD.bottom}
                  strokeDasharray="3 3"
                  strokeWidth="1"
                  className={mk.kind === 'palier' ? 'stroke-amber-500/80' : 'stroke-blue-400/80'}
                />
                {!discreetMode && (
                  <text
                    x={Math.min(WIDTH - PAD.right - 4, x + 3)}
                    y={labelY}
                    className={`text-[9px] font-medium ${mk.kind === 'palier' ? 'fill-amber-700 dark:fill-amber-400' : 'fill-blue-700 dark:fill-blue-300'}`}
                  >
                    {mk.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* Ligne cible (ObjectifMonitorage) */}
          {objectif && (
            <line
              x1={toX(objectif.dateDebut)}
              y1={toY(objectif.scoreDepart)}
              x2={toX(objectif.dateCible)}
              y2={toY(objectif.scoreCible)}
              strokeDasharray="6 4"
              strokeWidth="1.5"
              className="stroke-slate-500 dark:stroke-slate-400"
            />
          )}

          {/* Droite de tendance OLS (dès 4 points) */}
          {trend && (
            <line
              x1={toX(trend.startDate)}
              y1={toY(trend.startY)}
              x2={toX(trend.endDate)}
              y2={toY(trend.endY)}
              strokeWidth="1.75"
              className={trendPositive ? 'stroke-emerald-600 dark:stroke-emerald-400' : 'stroke-amber-600 dark:stroke-amber-400'}
            />
          )}

          {/* Courbe et points datés */}
          {sorted.length >= 2 && (
            <polyline fill="none" points={polylinePts} strokeWidth="2" className="stroke-indigo-600 dark:stroke-indigo-400" />
          )}
          {sorted.map((pt) => {
            const x = toX(pt.date);
            const y = toY(pt.value);
            return (
              <g key={pt.id}>
                <circle cx={x} cy={y} r={4} className="fill-indigo-600 stroke-white stroke-[1.5] dark:fill-indigo-400 dark:stroke-slate-900" />
                {!discreetMode && (
                  <text x={x} y={y - 8} textAnchor="middle" className="fill-slate-700 text-[10px] font-mono font-semibold dark:fill-slate-200">
                    {pt.value}
                  </text>
                )}
              </g>
            );
          })}

          {/* Repères axe X (début / fin) */}
          <line x1={PAD.left} y1={HEIGHT - PAD.bottom} x2={WIDTH - PAD.right} y2={HEIGHT - PAD.bottom} className="stroke-slate-300 dark:stroke-slate-700" />
          <text x={PAD.left} y={HEIGHT - 12} className="fill-slate-500 text-[10px] font-mono">
            {formatDateFrCa(minDate)}
          </text>
          <text x={WIDTH - PAD.right} y={HEIGHT - 12} textAnchor="end" className="fill-slate-500 text-[10px] font-mono">
            {formatDateFrCa(maxDate)}
          </text>
        </svg>

        {discreetMode && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded bg-slate-900/10 text-xs font-medium text-slate-700 dark:text-slate-200">
            Courbe anonymisée et floutée — Mode Discret ({studentLabel})
          </div>
        )}
      </div>
    </div>
  );
}
