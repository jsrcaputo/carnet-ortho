import type { SubdomainProfileMetric } from '../../services/skillsComparator';
import { DOMAINES_ORTHO } from '../../data/defaultsQuebec';

interface SkillsProfileChartProps {
  studentLabel: string;
  metrics: SubdomainProfileMetric[];
  olderDate?: string;
  newerDate?: string;
  discreetMode: boolean;
}

const ANCHORS = [
  { rank: 1, label: 'Modelage' },
  { rank: 2, label: 'Guidée' },
  { rank: 3, label: 'Autonome' },
  { rank: 4, label: 'Transféré' },
];

/**
 * Graphique SVG natif par sous-domaine du Portrait évolutif d'habiletés :
 * échelle qualitative 100 % orthopédagogique (Modelage -> Transféré), zéro note sur 100 / MEQ.
 */
export function SkillsProfileChart({
  studentLabel,
  metrics,
  olderDate,
  newerDate,
  discreetMode,
}: SkillsProfileChartProps) {
  if (metrics.length === 0) return null;

  const rowH = 28;
  const labelW = 185;
  const rightPad = 24;
  const topPad = 24;
  const bottomPad = 14;
  const width = 620;
  const barAreaW = width - labelW - rightPad;
  const height = topPad + metrics.length * rowH + bottomPad;

  const toBarW = (rankVal: number) => Math.max(0, Math.min(1, rankVal / 4)) * barAreaW;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-slate-800 dark:text-slate-100">
          Profil par sous-domaine · <span className="font-mono text-slate-500">{studentLabel}</span>
        </span>
        <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
          {olderDate && (
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-3 rounded-xs border border-slate-400 bg-slate-100 dark:bg-slate-800" />
              Réf. ({olderDate})
            </span>
          )}
          {newerDate && (
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-3 rounded-xs bg-indigo-600 dark:bg-indigo-400" />
              Actuel ({newerDate})
            </span>
          )}
        </div>
      </div>

      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`Profil évolutif par sous-domaine pour ${studentLabel}`}
          className={`h-auto w-full select-none ${discreetMode ? 'blur-xs' : ''}`}
        >
          <title>{`Portrait d’habiletés — ${studentLabel}`}</title>

          {/* Repères verticaux des 4 niveaux qualitatifs (non sommatifs) */}
          {ANCHORS.map((a) => {
            const x = labelW + toBarW(a.rank);
            return (
              <g key={a.rank}>
                <line
                  x1={x}
                  y1={topPad - 4}
                  x2={x}
                  y2={height - bottomPad}
                  strokeDasharray="3 3"
                  className="stroke-slate-200 dark:stroke-slate-800"
                />
                <text x={x} y={13} textAnchor="end" className="fill-slate-400 text-[9px] font-medium">
                  {a.label}
                </text>
              </g>
            );
          })}

          {/* Barres horizontales par sous-domaine */}
          {metrics.map((m, idx) => {
            const y = topPad + idx * rowH;
            const domShort = DOMAINES_ORTHO.find((d) => d.id === m.domaine)?.libelleCourt ?? m.domaine;
            const displayLabel = `${domShort} · ${m.sousDomaine}`;
            const barColor =
              m.avgNewer !== null && m.avgNewer >= 3.5
                ? 'fill-emerald-600 dark:fill-emerald-400'
                : 'fill-indigo-600 dark:fill-indigo-400';

            return (
              <g key={m.key}>
                <text
                  x={labelW - 8}
                  y={y + 16}
                  textAnchor="end"
                  className="fill-slate-700 text-[10px] font-medium dark:fill-slate-300"
                >
                  {displayLabel.length > 28 ? `${displayLabel.slice(0, 27)}…` : displayLabel}
                </text>

                {/* Piste de fond */}
                <rect
                  x={labelW}
                  y={y + 5}
                  width={barAreaW}
                  height={14}
                  rx={3}
                  className="fill-slate-100 dark:fill-slate-800/70"
                />

                {/* Barre T1 (référence contour) */}
                {m.avgOlder !== null && (
                  <rect
                    x={labelW}
                    y={y + 4}
                    width={toBarW(m.avgOlder)}
                    height={16}
                    rx={3}
                    className="fill-slate-300/50 stroke-slate-400 stroke-1 dark:fill-slate-700/50 dark:stroke-slate-500"
                  />
                )}

                {/* Barre T2 (actuel) */}
                {m.avgNewer !== null && (
                  <rect
                    x={labelW}
                    y={y + 7}
                    width={toBarW(m.avgNewer)}
                    height={10}
                    rx={2.5}
                    className={barColor}
                  />
                )}
              </g>
            );
          })}
        </svg>

        {discreetMode && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded bg-slate-900/10 text-xs font-medium text-slate-700 dark:text-slate-200">
            Profil masqué — Mode Discret ({studentLabel})
          </div>
        )}
      </div>
    </div>
  );
}
