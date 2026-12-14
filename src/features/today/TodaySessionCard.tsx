import { ArrowRight, CheckCircle2, Clock, Play, XCircle } from 'lucide-react';
import type { DispositifIntervention, Eleve, Seance } from '../../types/schema';
import {
  getModaliteLabel,
  getStudentDisplayName,
  type CancelMotifId,
} from '../../services/sessionSelectors';
import { CancelSessionMenu } from '../../components/hotmode/CancelSessionMenu';

interface TodaySessionCardProps {
  dispositif: DispositifIntervention;
  ecoleNom?: string;
  heureDebut?: string;
  jourCycle?: number;
  eleves: Eleve[];
  previousNextStep: string;
  todaySession?: Seance;
  discreetMode: boolean;
  onOpenHotSession: (dispositifId: string) => void;
  onCancelToday: (dispositif: DispositifIntervention, motifId: CancelMotifId) => void;
}

export function TodaySessionCard({
  dispositif,
  ecoleNom,
  heureDebut,
  jourCycle,
  eleves,
  previousNextStep,
  todaySession,
  discreetMode,
  onOpenHotSession,
  onCancelToday,
}: TodaySessionCardProps) {
  const isLoggedHeld = todaySession?.statut === 'tenue';
  const isLoggedCancelled = todaySession !== undefined && todaySession.statut !== 'tenue';

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-3.5 transition hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {heureDebut && (
              <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 font-mono font-semibold text-slate-800 tabular-nums dark:bg-slate-800 dark:text-slate-200">
                <Clock className="h-3 w-3 text-slate-500" />
                {heureDebut}
              </span>
            )}
            {jourCycle !== undefined && (
              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                J{jourCycle}
              </span>
            )}
            <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
              Palier {dispositif.palier}
            </span>
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {getModaliteLabel(dispositif.typeModalite)} · {dispositif.dureeMinutesPrevue} min
            </span>
            {ecoleNom && (
              <span className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                · {ecoleNom}
              </span>
            )}
          </div>

          <h3 className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
            {dispositif.nom}
          </h3>

          {/* Élèves inscrits (Mode Discret respecté) */}
          <div className="mt-2 flex flex-wrap gap-1">
            {eleves.length === 0 ? (
              <span className="text-xs text-slate-400">Aucun élève actif inscrit</span>
            ) : (
              eleves.map((el) => (
                <span
                  key={el.id}
                  className="inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
                >
                  {getStudentDisplayName(el, discreetMode)}
                  {el.consentementEclaire.statut !== 'signe' && (
                    <span
                      title="Consentement éclairé non signé"
                      className="h-1.5 w-1.5 rounded-full bg-amber-500"
                    />
                  )}
                </span>
              ))
            )}
          </div>
        </div>

        {/* Actions 1 clic À chaud + 2 clics Séance non tenue */}
        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          {isLoggedHeld && (
            <span className="inline-flex h-8 items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Consignée
            </span>
          )}
          {isLoggedCancelled && (
            <span className="inline-flex h-8 items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2 text-xs font-medium text-amber-800 dark:border-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
              <XCircle className="h-3.5 w-3.5" />
              Non tenue ({todaySession.motifAnnulation})
            </span>
          )}

          {!isLoggedCancelled && (
            <CancelSessionMenu
              compact
              align="right"
              onSelectMotif={(motifId) => onCancelToday(dispositif, motifId)}
            />
          )}

          <button
            type="button"
            onClick={() => onOpenHotSession(dispositif.id)}
            className="inline-flex h-8 items-center gap-1 rounded-md bg-indigo-600 px-3 text-xs font-medium text-white hover:bg-indigo-700"
          >
            <Play className="h-3.5 w-3.5" />
            {isLoggedHeld ? 'Nouvelle saisie' : 'Mode « À chaud »'}
          </button>
        </div>
      </div>

      {previousNextStep && (
        <div className="mt-2.5 flex items-start gap-1.5 border-t border-slate-100 pt-2 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
          <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500" />
          <span>
            <strong className="font-medium text-slate-700 dark:text-slate-300">Suite prévue :</strong>{' '}
            {previousNextStep}
          </span>
        </div>
      )}
    </article>
  );
}
