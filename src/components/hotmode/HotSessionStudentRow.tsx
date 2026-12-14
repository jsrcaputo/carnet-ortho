import { useMemo, useState } from 'react';
import { Activity, AlertTriangle, Lock, MessageSquarePlus } from 'lucide-react';
import type {
  CodePresence,
  Eleve,
  NiveauEtayageConfig,
} from '../../types/schema';
import { getStudentDisplayName } from '../../services/sessionSelectors';
import { useVaultStore } from '../../store/useVaultStore';
import { detectThirdPartyNames } from '../../utils/antiTiers';
import { AntiTiersBanner } from '../common/AntiTiersBanner';

export interface StudentSessionDraft {
  eleveId: string;
  presence: CodePresence;
  niveauEtayage?: string;
  microNoteConfidentielle: string;
}

interface HotSessionStudentRowProps {
  eleve: Eleve;
  draft: StudentSessionDraft;
  echelleEtayage: NiveauEtayageConfig[];
  discreetMode: boolean;
  onChange: (next: StudentSessionDraft) => void;
  onQuickProbe: (eleveId: string) => void;
}

const PRESENCE_OPTIONS: Array<{ code: CodePresence; title: string }> = [
  { code: 'P', title: 'Présent' },
  { code: 'A', title: 'Absent' },
  { code: 'R', title: 'Retard' },
  { code: 'S', title: 'Sortie / Activité' },
];

function getScaffoldingButtonStyle(couleur: string, active: boolean): string {
  if (!active) {
    return 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800';
  }
  switch (couleur) {
    case 'emerald':
      return 'border-emerald-600 bg-emerald-600 text-white';
    case 'indigo':
      return 'border-indigo-600 bg-indigo-600 text-white';
    case 'indigo-soft':
      return 'border-indigo-300 bg-indigo-100 text-indigo-800 dark:border-indigo-700 dark:bg-indigo-950 dark:text-indigo-200';
    default:
      return 'border-slate-500 bg-slate-700 text-white dark:border-slate-400 dark:bg-slate-600';
  }
}

export function HotSessionStudentRow({
  eleve,
  draft,
  echelleEtayage,
  discreetMode,
  onChange,
  onQuickProbe,
}: HotSessionStudentRowProps) {
  const allEleves = useVaultStore((s) => s.vault?.eleves ?? []);
  const [noteOpen, setNoteOpen] = useState(draft.microNoteConfidentielle.length > 0);
  const isAbsent = draft.presence === 'A' || draft.presence === 'S';
  const missingConsent = eleve.consentementEclaire.statut !== 'signe';
  const antiTiersMatches = useMemo(
    () => detectThirdPartyNames(draft.microNoteConfidentielle, eleve.id, allEleves),
    [draft.microNoteConfidentielle, eleve.id, allEleves],
  );

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center gap-2">
        {/* Identité (Mode Discret respecté) + alerte consentement */}
        <div className="min-w-[140px] flex-1">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
              {getStudentDisplayName(eleve, discreetMode)}
            </span>
            {!discreetMode && (
              <span className="font-mono text-[11px] text-slate-400">{eleve.codeDiscret}</span>
            )}
            {missingConsent && (
              <span
                title="Consentement éclairé non signé"
                className="inline-flex items-center gap-0.5 rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-800 dark:bg-amber-950/70 dark:text-amber-300"
              >
                <AlertTriangle className="h-3 w-3" />
                Consentement
              </span>
            )}
          </div>
        </div>

        {/* Présence segmentée P | A | R | S */}
        <div className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-950">
          {PRESENCE_OPTIONS.map((opt) => {
            const active = draft.presence === opt.code;
            const activeTone =
              opt.code === 'P'
                ? 'bg-indigo-600 text-white'
                : opt.code === 'R'
                  ? 'bg-amber-500 text-white'
                  : 'bg-slate-600 text-white';
            return (
              <button
                key={opt.code}
                type="button"
                title={opt.title}
                onClick={() =>
                  onChange({
                    ...draft,
                    presence: opt.code,
                    niveauEtayage: opt.code === 'A' || opt.code === 'S' ? undefined : draft.niveauEtayage,
                  })
                }
                className={`h-8 w-8 rounded text-xs font-semibold transition ${
                  active ? activeTone : 'text-slate-600 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
              >
                {opt.code}
              </button>
            );
          })}
        </div>

        {/* Pastilles d'étayage en 1 tap selon l'échelle configurée */}
        <div className={`flex flex-wrap items-center gap-1 ${isAbsent ? 'pointer-events-none opacity-40' : ''}`}>
          {echelleEtayage.map((niv) => {
            const active = draft.niveauEtayage === niv.code;
            return (
              <button
                key={niv.code}
                type="button"
                disabled={isAbsent}
                title={niv.libelle}
                onClick={() =>
                  onChange({
                    ...draft,
                    niveauEtayage: active ? undefined : niv.code,
                  })
                }
                className={`h-9 rounded-md border px-2.5 text-xs font-medium transition ${getScaffoldingButtonStyle(
                  niv.couleur,
                  active,
                )}`}
              >
                {niv.libelleCourt}
              </button>
            );
          })}
        </div>

        {/* Actions ligne : micro-note Zone Bleue + pistage individuel */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setNoteOpen((v) => !v)}
            title="Micro-note confidentielle (Zone Bleue)"
            className={`inline-flex h-9 items-center gap-1 rounded-md border px-2 text-xs font-medium transition ${
              noteOpen || draft.microNoteConfidentielle
                ? 'border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Note</span>
          </button>

          <button
            type="button"
            onClick={() => onQuickProbe(eleve.id)}
            title="Saisir un point de pistage pour cet élève"
            className="inline-flex h-9 items-center gap-1 rounded-md border border-slate-200 bg-white px-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Activity className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span className="hidden xl:inline">+ Pistage</span>
          </button>
        </div>
      </div>

      {/* Micro-note pliable strictement identifiée Zone Bleue */}
      {noteOpen && (
        <div className="mt-2 rounded-md border border-blue-300 bg-blue-50/70 p-2 dark:border-blue-800 dark:bg-blue-950/40">
          <div className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-blue-800 dark:text-blue-300">
            <Lock className="h-3 w-3" />
            <span>Micro-note confidentielle · Zone Bleue (éclatée pour cet élève uniquement, sans nom des pairs)</span>
          </div>
          <textarea
            rows={2}
            value={draft.microNoteConfidentielle}
            onChange={(e) => onChange({ ...draft, microNoteConfidentielle: e.target.value })}
            placeholder="Stratégie observée, type d’erreur, ajustement d’étayage…"
            className="w-full resize-none rounded border border-blue-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-blue-900 dark:bg-slate-950 dark:text-slate-100"
          />
          <AntiTiersBanner matches={antiTiersMatches} discreetMode={discreetMode} />
        </div>
      )}
    </div>
  );
}
