import { ShieldAlert } from 'lucide-react';
import type { AntiTiersMatch } from '../../utils/antiTiers';

interface AntiTiersBannerProps {
  matches: AntiTiersMatch[];
  discreetMode: boolean;
}

/** Bandeau d'alerte explicite dès qu'un nom d'un autre élève est détecté (LAI art. 62) */
export function AntiTiersBanner({ matches, discreetMode }: AntiTiersBannerProps) {
  if (matches.length === 0) return null;

  return (
    <div
      role="alert"
      className="mt-1.5 flex items-start gap-2 rounded-md border border-rose-300 bg-rose-50 px-2.5 py-2 text-xs text-rose-800 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200"
    >
      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
      <div>
        <strong className="font-semibold">Contrôle anti-tiers (LAI art. 62) :</strong>{' '}
        mention potentielle d’un autre élève détectée —{' '}
        {matches.map((m, idx) => (
          <span key={`${m.otherEleveId}-${idx}`}>
            {idx > 0 ? ', ' : ''}
            <code className="rounded bg-rose-100 px-1 py-0.5 font-mono text-[11px] dark:bg-rose-900">
              {discreetMode ? m.otherCodeDiscret : `« ${m.matchedTerm} » (${m.otherCodeDiscret})`}
            </code>
          </span>
        ))}
        . Retirez toute référence à un pair pour préserver la confidentialité du dossier individuel.
      </div>
    </div>
  );
}
