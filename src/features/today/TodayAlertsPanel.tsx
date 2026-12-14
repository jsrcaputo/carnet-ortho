import { Activity, AlertTriangle, CalendarClock, CheckCircle2, FileText } from 'lucide-react';
import type { TodayAlertsSummary } from '../../services/doseAndAlerts';
import { formatDateFrCa, getStudentDisplayName } from '../../services/sessionSelectors';

interface TodayAlertsPanelProps {
  alerts: TodayAlertsSummary;
  discreetMode: boolean;
  onOpenProbeForStudent: (eleveId: string) => void;
  onOpenStudent: (eleveId: string) => void;
  onOpenBilans: () => void;
}

const CONSENT_LABELS = {
  non_demande: 'Non demandé',
  en_attente: 'En attente',
  refuse: 'Refusé',
  signe: 'Signé',
} as const;

/**
 * 4 alertes opérationnelles strictement conditionnelles (invisibles lorsque leur compteur vaut 0).
 */
export function TodayAlertsPanel({
  alerts,
  discreetMode,
  onOpenProbeForStudent,
  onOpenStudent,
  onOpenBilans,
}: TodayAlertsPanelProps) {
  const totalCount =
    alerts.pistagesEnRetard.length +
    alerts.consentementsManquants.length +
    alerts.bilansACompleter.length +
    alerts.revisionsPI.length;

  if (totalCount === 0) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
        <CheckCircle2 className="h-4 w-4 shrink-0" />
        <span>Aucune alerte opérationnelle en attente pour cette sélection.</span>
      </div>
    );
  }

  return (
    <div className="grid gap-3 md:grid-cols-2">
      {/* Alerte 1 : Pistages en retard (>14 j P2, >7 j P3) */}
      {alerts.pistagesEnRetard.length > 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-3 dark:border-amber-900 dark:bg-amber-950/30">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold text-amber-900 dark:text-amber-300">
              <Activity className="h-3.5 w-3.5" />
              Pistages en retard
            </h3>
            <span className="rounded bg-amber-200/80 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-amber-900 tabular-nums dark:bg-amber-900 dark:text-amber-200">
              {alerts.pistagesEnRetard.length}
            </span>
          </div>
          <ul className="mt-2 space-y-1">
            {alerts.pistagesEnRetard.map((item) => (
              <li key={item.eleve.id}>
                <button
                  type="button"
                  onClick={() => onOpenProbeForStudent(item.eleve.id)}
                  className="flex w-full items-center justify-between rounded px-2 py-1 text-left text-xs hover:bg-amber-100/80 dark:hover:bg-amber-900/50"
                >
                  <span className="truncate font-medium text-slate-900 dark:text-slate-100">
                    {getStudentDisplayName(item.eleve, discreetMode)}
                  </span>
                  <span className="ml-2 shrink-0 font-mono text-[11px] text-amber-800 tabular-nums dark:text-amber-300">
                    P{item.palier} · {item.jamaisPiste ? 'Aucun' : `${item.joursDepuis} j`} (&gt;{item.seuilJours} j)
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Alerte 2 : Consentements éclairés manquants / en attente */}
      {alerts.consentementsManquants.length > 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-3 dark:border-amber-900 dark:bg-amber-950/30">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold text-amber-900 dark:text-amber-300">
              <AlertTriangle className="h-3.5 w-3.5" />
              Consentements éclairés à obtenir
            </h3>
            <span className="rounded bg-amber-200/80 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-amber-900 tabular-nums dark:bg-amber-900 dark:text-amber-200">
              {alerts.consentementsManquants.length}
            </span>
          </div>
          <ul className="mt-2 space-y-1">
            {alerts.consentementsManquants.map((item) => (
              <li key={item.eleve.id}>
                <button
                  type="button"
                  onClick={() => onOpenStudent(item.eleve.id)}
                  className="flex w-full items-center justify-between rounded px-2 py-1 text-left text-xs hover:bg-amber-100/80 dark:hover:bg-amber-900/50"
                >
                  <span className="truncate font-medium text-slate-900 dark:text-slate-100">
                    {getStudentDisplayName(item.eleve, discreetMode)}
                  </span>
                  <span
                    className={`ml-2 shrink-0 rounded px-1.5 py-0.5 text-[11px] font-medium ${
                      item.statut === 'refuse'
                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                        : 'text-amber-800 dark:text-amber-300'
                    }`}
                  >
                    {CONSENT_LABELS[item.statut]}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Alerte 3 : Bilans de fin de vague / brouillons à compléter */}
      {alerts.bilansACompleter.length > 0 && (
        <div className="rounded-lg border border-indigo-200 bg-indigo-50/50 p-3 dark:border-indigo-900 dark:bg-indigo-950/30">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold text-indigo-900 dark:text-indigo-300">
              <FileText className="h-3.5 w-3.5" />
              Bilans à compléter (brouillons)
            </h3>
            <span className="rounded bg-indigo-200/80 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-indigo-900 tabular-nums dark:bg-indigo-900 dark:text-indigo-200">
              {alerts.bilansACompleter.length}
            </span>
          </div>
          <ul className="mt-2 space-y-1">
            {alerts.bilansACompleter.map(({ bilan, eleve }) => (
              <li key={bilan.id}>
                <button
                  type="button"
                  onClick={onOpenBilans}
                  className="flex w-full items-center justify-between rounded px-2 py-1 text-left text-xs hover:bg-indigo-100/80 dark:hover:bg-indigo-900/50"
                >
                  <span className="truncate font-medium text-slate-900 dark:text-slate-100">
                    {getStudentDisplayName(eleve, discreetMode)}
                  </span>
                  <span className="ml-2 shrink-0 text-[11px] text-indigo-800 dark:text-indigo-300">
                    {bilan.type === 'avis_aide_techno'
                      ? 'Avis aides techno'
                      : bilan.type === 'fin_vague'
                        ? 'Fin de vague'
                        : bilan.type}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Alerte 4 : Révisions de PI à venir */}
      {alerts.revisionsPI.length > 0 && (
        <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
              <CalendarClock className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              Révisions de PI à venir
            </h3>
            <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700 tabular-nums dark:bg-slate-800 dark:text-slate-300">
              {alerts.revisionsPI.length}
            </span>
          </div>
          <ul className="mt-2 space-y-1">
            {alerts.revisionsPI.map((item) => (
              <li key={item.eleve.id}>
                <button
                  type="button"
                  onClick={() => onOpenStudent(item.eleve.id)}
                  className="flex w-full items-center justify-between rounded px-2 py-1 text-left text-xs hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <span className="truncate font-medium text-slate-900 dark:text-slate-100">
                    {getStudentDisplayName(item.eleve, discreetMode)}
                  </span>
                  <span className="ml-2 shrink-0 font-mono text-[11px] text-slate-600 tabular-nums dark:text-slate-400">
                    {formatDateFrCa(item.dateRevisionPI)} ({item.joursRestants >= 0 ? `J-${item.joursRestants}` : 'Échue'})
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
