import { useState, type FormEvent } from 'react';
import { Clock, Plus } from 'lucide-react';
import type {
  CibleApprentissage,
  DomaineOrtho,
  NiveauHabileteOrtho,
} from '../../../types/schema';
import { DOMAINES_ORTHO, ECHELLE_HABILETE_ORTHO } from '../../../data/defaultsQuebec';
import type {
  SessionScaffoldingHint,
  SkillComparisonItem,
} from '../../../services/skillsComparator';
import { formatDateFrCa } from '../../../services/sessionSelectors';

interface SkillsDomainBlockProps {
  domaine: DomaineOrtho;
  cibles: CibleApprentissage[];
  evaluations: Record<string, NiveauHabileteOrtho>;
  comparisonByCibleId: Record<string, SkillComparisonItem>;
  hintsByCibleId: Record<string, SessionScaffoldingHint | null>;
  hasComparison: boolean;
  onSelectLevel: (cibleId: string, level: NiveauHabileteOrtho) => void;
  onAddCustomTarget: (domaine: DomaineOrtho, sousDomaine: string, libelle: string, refPDA?: string) => void;
}

function getLevelPillClass(level: NiveauHabileteOrtho, active: boolean): string {
  if (!active) {
    return 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800';
  }
  switch (level) {
    case 'non_evalue':
      return 'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200';
    case 'modelage':
      return 'border-slate-500 bg-slate-700 text-white dark:bg-slate-600';
    case 'pratique_guidee':
      return 'border-indigo-300 bg-indigo-100 text-indigo-800 dark:border-indigo-700 dark:bg-indigo-950 dark:text-indigo-200';
    case 'autonome_ortho':
      return 'border-indigo-600 bg-indigo-600 text-white';
    case 'transfere_classe':
      return 'border-emerald-600 bg-emerald-600 text-white';
  }
}

export function SkillsDomainBlock({
  domaine,
  cibles,
  evaluations,
  comparisonByCibleId,
  hintsByCibleId,
  hasComparison,
  onSelectLevel,
  onAddCustomTarget,
}: SkillsDomainBlockProps) {
  const [adding, setAdding] = useState(false);
  const [sousDomaine, setSousDomaine] = useState('Cible maison');
  const [libelle, setLibelle] = useState('');
  const [refPDA, setRefPDA] = useState('');

  const domaineLabel = DOMAINES_ORTHO.find((d) => d.id === domaine)?.libelle ?? domaine;

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!libelle.trim()) return;
    onAddCustomTarget(domaine, sousDomaine.trim() || 'Cible maison', libelle.trim(), refPDA.trim() || undefined);
    setLibelle('');
    setRefPDA('');
    setAdding(false);
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-200 px-3.5 py-2 dark:border-slate-800">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
          {domaineLabel} ({cibles.length})
        </h4>
        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
        >
          <Plus className="h-3.5 w-3.5" /> Cible maison
        </button>
      </div>

      {adding && (
        <form onSubmit={handleAdd} className="grid gap-2 border-b border-slate-200 bg-slate-50 p-3 sm:grid-cols-12 dark:border-slate-800 dark:bg-slate-950">
          <input
            type="text"
            value={sousDomaine}
            onChange={(e) => setSousDomaine(e.target.value)}
            placeholder="Sous-domaine"
            className="rounded border border-slate-300 bg-white px-2 py-1 text-xs sm:col-span-3 dark:border-slate-700 dark:bg-slate-900"
          />
          <input
            type="text"
            required
            autoFocus
            value={libelle}
            onChange={(e) => setLibelle(e.target.value)}
            placeholder="Habileté observable maison…"
            className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs sm:col-span-5 dark:border-slate-700 dark:bg-slate-900"
          />
          <input
            type="text"
            value={refPDA}
            onChange={(e) => setRefPDA(e.target.value)}
            placeholder="Réf. PDA (opt.)"
            className="rounded border border-slate-300 bg-white px-2 py-1 font-mono text-xs sm:col-span-2 dark:border-slate-700 dark:bg-slate-900"
          />
          <button type="submit" className="rounded bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-700 sm:col-span-2">
            Ajouter
          </button>
        </form>
      )}

      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {cibles.map((cible) => {
          const currentLevel: NiveauHabileteOrtho = evaluations[cible.id] ?? 'non_evalue';
          const cmp = comparisonByCibleId[cible.id];
          const hint = hintsByCibleId[cible.id];

          return (
            <div key={cible.id} className="flex flex-col gap-2 px-3.5 py-2.5 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-medium text-slate-900 dark:text-slate-100">
                    {cible.libelle}
                  </span>
                  {cible.estPersonnalisee && (
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      Maison
                    </span>
                  )}
                  {hasComparison && cmp?.kind === 'gain' && cmp.delta && (
                    <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      +{cmp.delta}
                    </span>
                  )}
                  {hasComparison && cmp?.kind === 'stagnant_8w' && (
                    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                      Stagnant &gt; 8 sem.
                    </span>
                  )}
                  {hasComparison && cmp?.kind === 'regression' && cmp.delta && (
                    <span className="rounded bg-rose-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-rose-800 dark:bg-rose-950 dark:text-rose-300">
                      {cmp.delta}
                    </span>
                  )}
                </div>

                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                  <span>{cible.sousDomaine}</span>
                  {cible.refPDA_optionnelle && (
                    <span className="font-mono text-[10px] text-slate-400">{cible.refPDA_optionnelle}</span>
                  )}
                  {/* Aide-mémoire discret non destructif de la dernière observation en séance */}
                  {hint && (
                    <span
                      title={`Dernière observation en séance (${hint.libelle}) — aide-mémoire non destructif`}
                      className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    >
                      <Clock className="h-2.5 w-2.5" />
                      Dern. séance {formatDateFrCa(hint.date)} : {hint.libelleCourt}
                    </span>
                  )}
                </div>
              </div>

              {/* Échelle cliquable 5 niveaux 100 % orthopédagogique (aucune échelle MEQ) */}
              <div className="flex shrink-0 flex-wrap items-center gap-1">
                {ECHELLE_HABILETE_ORTHO.map((niv) => (
                  <button
                    key={niv.id}
                    type="button"
                    title={niv.libelle}
                    onClick={() => onSelectLevel(cible.id, niv.id)}
                    className={`h-7 rounded border px-2 text-[11px] font-medium transition ${getLevelPillClass(
                      niv.id,
                      currentLevel === niv.id,
                    )}`}
                  >
                    {niv.libelleCourt}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
