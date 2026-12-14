import { useState } from 'react';
import { AlertTriangle, Check, Copy, Printer, X } from 'lucide-react';
import type { BilanSynthese, Eleve, VaultPayload } from '../../types/schema';
import {
  buildSpiClipboardText,
  collectBilanShareableText,
  LOI_25_EXPORT_WARNING,
} from '../../services/bilanExports';
import { detectThirdPartyNames } from '../../utils/antiTiers';
import { AntiTiersBanner } from '../../components/common/AntiTiersBanner';
import { PrintableDeliverable } from './PrintableDeliverable';

interface ExportConfirmModalProps {
  mode: 'spi' | 'print' | null;
  bilan: BilanSynthese | null;
  eleve: Eleve | null;
  vault: VaultPayload;
  discreetMode: boolean;
  onClose: () => void;
  onCopied: () => void;
}

/**
 * Modale d'export sécurisée : affiche systématiquement l'avertissement Loi 25
 * et exécute le contrôle anti-tiers avant toute copie SPI ou impression PDF.
 */
export function ExportConfirmModal({
  mode,
  bilan,
  eleve,
  vault,
  discreetMode,
  onClose,
  onCopied,
}: ExportConfirmModalProps) {
  const [overrideAntiTiers, setOverrideAntiTiers] = useState(false);
  const [copiedDone, setCopiedDone] = useState(false);

  if (!mode || !bilan || !eleve) return null;

  const spiText = buildSpiClipboardText(bilan, eleve, vault, discreetMode);
  const matches = detectThirdPartyNames(collectBilanShareableText(bilan), eleve.id, vault.eleves);
  const blockedByAntiTiers = matches.length > 0 && !overrideAntiTiers;

  const handleCopySpi = async () => {
    try {
      await navigator.clipboard.writeText(spiText);
    } catch {
      const area = document.createElement('textarea');
      area.value = spiText;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    setCopiedDone(true);
    onCopied();
    window.setTimeout(() => setCopiedDone(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="print-modal-root fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-xs">
      <div className="print-modal-card flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
        {/* En-tête (masqué à l'impression) */}
        <div className="no-print flex items-center justify-between border-b border-slate-200 px-5 py-3 dark:border-slate-800">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            {mode === 'spi' ? (
              <><Copy className="h-4 w-4 text-emerald-600" /> Copier pour SPI / PI</>
            ) : (
              <><Printer className="h-4 w-4 text-emerald-600" /> Aperçu & Impression PDF</>
            )}
          </h2>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Rappels déontologiques Loi 25 + Contrôle anti-tiers */}
        <div className="no-print space-y-2 border-b border-slate-200 bg-slate-50 px-5 py-3 dark:border-slate-800 dark:bg-slate-950">
          <div className="flex items-start gap-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
            <span>{LOI_25_EXPORT_WARNING}</span>
          </div>

          <AntiTiersBanner matches={matches} discreetMode={discreetMode} />

          {matches.length > 0 && (
            <label className="flex cursor-pointer items-center gap-2 text-xs text-rose-800 dark:text-rose-300">
              <input
                type="checkbox"
                checked={overrideAntiTiers}
                onChange={(e) => setOverrideAntiTiers(e.target.checked)}
                className="rounded border-rose-400 text-rose-600"
              />
              Je confirme avoir vérifié qu’aucun autre élève n’est identifié dans ce texte.
            </label>
          )}
        </div>

        {/* Aperçu du livrable */}
        <div className="print-modal-scroll flex-1 overflow-y-auto p-5">
          {mode === 'spi' ? (
            <pre className="whitespace-pre-wrap rounded-md border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
              {spiText}
            </pre>
          ) : (
            <PrintableDeliverable
              bilan={bilan}
              eleve={eleve}
              vault={vault}
              discreetMode={discreetMode}
            />
          )}
        </div>

        {/* Pied d'actions (masqué à l'impression) */}
        <div className="no-print flex items-center justify-between border-t border-slate-200 px-5 py-3 dark:border-slate-800">
          <span className="text-[11px] text-emerald-700 dark:text-emerald-400">
            Zone Partageable uniquement — zéro note brute Zone Bleue ni protocole normalisé.
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              Fermer
            </button>
            {mode === 'spi' ? (
              <button
                type="button"
                disabled={blockedByAntiTiers}
                onClick={() => void handleCopySpi()}
                className="inline-flex items-center gap-1.5 rounded-md bg-emerald-700 px-4 py-1.5 text-xs font-medium text-white hover:bg-emerald-800 disabled:opacity-50"
              >
                {copiedDone ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedDone ? 'Copié pour SPI' : 'Copier pour SPI'}
              </button>
            ) : (
              <button
                type="button"
                disabled={blockedByAntiTiers}
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 rounded-md bg-emerald-700 px-4 py-1.5 text-xs font-medium text-white hover:bg-emerald-800 disabled:opacity-50"
              >
                <Printer className="h-3.5 w-3.5" />
                Imprimer / Enregistrer PDF
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
