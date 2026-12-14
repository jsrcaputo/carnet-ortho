import { Laptop } from 'lucide-react';
import type { AvisAideTechnoDetails } from '../../types/schema';

const FONCTIONS_LIST = [
  'Synthèse vocale',
  'Prédiction de mots',
  'Mise en évidence du mot lu',
  'Correcteur orthographique/grammatical',
  'Dictée vocale',
  'Dictionnaire visuel',
];

interface BilanAvisTechnoFieldsProps {
  details: AvisAideTechnoDetails;
  onChange: (next: AvisAideTechnoDetails) => void;
}

/**
 * Sections obligatoires du gabarit Avis orthopédagogique (aides technologiques) :
 * historique factuel des interventions préalables + distinction fonctions d'aide vs logiciel.
 */
export function BilanAvisTechnoFields({ details, onChange }: BilanAvisTechnoFieldsProps) {
  const toggleFonction = (fn: string) => {
    const exists = details.fonctionsAideRecommandees.includes(fn);
    onChange({
      ...details,
      fonctionsAideRecommandees: exists
        ? details.fonctionsAideRecommandees.filter((f) => f !== fn)
        : [...details.fonctionsAideRecommandees, fn],
    });
  };

  return (
    <div className="space-y-3 rounded-lg border border-emerald-200 bg-emerald-50/40 p-3.5 dark:border-emerald-900 dark:bg-emerald-950/20">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-900 dark:text-emerald-200">
        <Laptop className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
        Volet obligatoire — Avis orthopédagogique (aides technologiques)
      </div>

      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
        Historique factuel des interventions préalables (durée, modalités, dose réelle)
        <textarea
          rows={3}
          value={details.historiqueInterventionsPrealables}
          onChange={(e) => onChange({ ...details, historiqueInterventionsPrealables: e.target.value })}
          className="mt-1 w-full rounded border border-emerald-200 bg-white px-2.5 py-1.5 text-xs dark:border-emerald-900 dark:bg-slate-950"
        />
      </label>

      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
        Mesures de flexibilité déjà essayées en classe
        <input
          type="text"
          value={details.flexibilitesEssayees}
          onChange={(e) => onChange({ ...details, flexibilitesEssayees: e.target.value })}
          className="mt-1 w-full rounded border border-emerald-200 bg-white px-2.5 py-1.5 text-xs dark:border-emerald-900 dark:bg-slate-950"
        />
      </label>

      <div>
        <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
          Fonctions d’aide recommandées (distinctes du logiciel)
        </span>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {FONCTIONS_LIST.map((fn) => {
            const active = details.fonctionsAideRecommandees.includes(fn);
            return (
              <button
                key={fn}
                type="button"
                onClick={() => toggleFonction(fn)}
                className={`rounded border px-2 py-0.5 text-[11px] font-medium transition ${
                  active
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-slate-300 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {fn}
              </button>
            );
          })}
        </div>
      </div>

      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
        Logiciel(s) envisagé(s) ou validé(s) (séparés par une virgule)
        <input
          type="text"
          value={details.logicielsEnvisages.join(', ')}
          onChange={(e) =>
            onChange({
              ...details,
              logicielsEnvisages: e.target.value
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean),
            })
          }
          placeholder="Ex. WordQ, Lexibar, Antidote"
          className="mt-1 w-full rounded border border-emerald-200 bg-white px-2.5 py-1.5 text-xs dark:border-emerald-900 dark:bg-slate-950"
        />
      </label>

      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
        Plan d’accompagnement et de transfert en classe
        <textarea
          rows={2}
          value={details.planTransfertClasse}
          onChange={(e) => onChange({ ...details, planTransfertClasse: e.target.value })}
          className="mt-1 w-full rounded border border-emerald-200 bg-white px-2.5 py-1.5 text-xs dark:border-emerald-900 dark:bg-slate-950"
        />
      </label>
    </div>
  );
}
