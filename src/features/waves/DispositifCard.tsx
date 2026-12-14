import { Calendar, Edit3, Play, Users } from 'lucide-react';
import type {
  CibleApprentissage,
  DispositifIntervention,
  Eleve,
} from '../../types/schema';
import { DOMAINES_ORTHO } from '../../data/defaultsQuebec';
import type { DispositifDoseStats } from '../../services/doseAndAlerts';
import { getModaliteLabel, getStudentDisplayName } from '../../services/sessionSelectors';
import { DoseGauge } from '../../components/charts/DoseGauge';

interface DispositifCardProps {
  dispositif: DispositifIntervention;
  ecoleNom?: string;
  eleves: Eleve[];
  cibles: CibleApprentissage[];
  dose: DispositifDoseStats;
  discreetMode: boolean;
  onStartSession: (dispositifId: string) => void;
  onEdit: (dispositif: DispositifIntervention) => void;
  onManageStudents: (dispositif: DispositifIntervention) => void;
}

export function DispositifCard({
  dispositif,
  ecoleNom,
  eleves,
  cibles,
  dose,
  discreetMode,
  onStartSession,
  onEdit,
  onManageStudents,
}: DispositifCardProps) {
  const domaineLabel =
    DOMAINES_ORTHO.find((d) => d.id === dispositif.domainePrincipal)?.libelleCourt ??
    dispositif.domainePrincipal;

  return (
    <article className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div>
        {/* Badges Palier, Modalité, Domaine, École */}
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
              Palier {dispositif.palier}
            </span>
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {getModaliteLabel(dispositif.typeModalite)}
            </span>
            <span className="rounded border border-slate-200 px-1.5 py-0.5 text-[11px] text-slate-600 dark:border-slate-700 dark:text-slate-400">
              {domaineLabel}
            </span>
          </div>
          {ecoleNom && (
            <span className="truncate text-[11px] text-slate-500 dark:text-slate-400">
              {ecoleNom}
            </span>
          )}
        </div>

        <h3 className="mt-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
          {dispositif.nom}
        </h3>

        {/* Plages horaires */}
        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1 font-mono tabular-nums">
            <Calendar className="h-3 w-3" />
            {dispositif.frequenceHebdoPrevue}×{dispositif.dureeMinutesPrevue} min/sem.
          </span>
          {dispositif.plagesHoraires.map((p, idx) => (
            <span
              key={idx}
              className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            >
              J{p.jourCycle} · {p.heureDebut}
            </span>
          ))}
        </div>

        {/* Cibles actives */}
        {cibles.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1">
            {cibles.slice(0, 3).map((c) => (
              <span
                key={c.id}
                className="max-w-full truncate rounded border border-indigo-100 bg-indigo-50/60 px-2 py-0.5 text-[11px] text-indigo-800 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200"
              >
                {c.libelle}
              </span>
            ))}
            {cibles.length > 3 && (
              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                +{cibles.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Élèves inscrits (respect strict du Mode Discret) */}
        <div className="mt-3">
          <div className="mb-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Élèves inscrits ({eleves.length})
          </div>
          <div className="flex flex-wrap gap-1">
            {eleves.length === 0 ? (
              <span className="text-xs italic text-slate-400">Aucun élève inscrit</span>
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
      </div>

      {/* Jauge fidélité / dose réelle + barre d'actions */}
      <div className="mt-4 space-y-3 border-t border-slate-100 pt-3 dark:border-slate-800">
        <DoseGauge stats={dose} compact />

        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onManageStudents(dispositif)}
              className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Users className="h-3.5 w-3.5" />
              Élèves
            </button>
            <button
              type="button"
              onClick={() => onEdit(dispositif)}
              title="Modifier le dispositif"
              className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Edit3 className="h-3.5 w-3.5" />
              Modifier
            </button>
          </div>

          <button
            type="button"
            onClick={() => onStartSession(dispositif.id)}
            className="inline-flex h-8 items-center gap-1 rounded-md bg-indigo-600 px-3 text-xs font-medium text-white hover:bg-indigo-700"
          >
            <Play className="h-3.5 w-3.5" />
            + Séance
          </button>
        </div>
      </div>
    </article>
  );
}
