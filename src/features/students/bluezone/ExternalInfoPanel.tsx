import { useMemo, useState, type FormEvent } from 'react';
import { ShieldAlert, Trash2 } from 'lucide-react';
import type { Eleve, InfoExterneRecue } from '../../../types/schema';
import { formatDateFrCa, todayIsoDate } from '../../../services/sessionSelectors';
import { useVaultStore } from '../../../store/useVaultStore';
import { detectThirdPartyNames } from '../../../utils/antiTiers';
import { AntiTiersBanner } from '../../../components/common/AntiTiersBanner';

interface ExternalInfoPanelProps {
  eleve: Eleve;
}

/**
 * Verrou Loi 21 strict : champ isolé exclusivement réservé aux conclusions reçues
 * d'un professionnel habilité (orthophoniste, neuropsychologue, médecin, psychologue).
 */
export function ExternalInfoPanel({ eleve }: ExternalInfoPanelProps) {
  const vault = useVaultStore((s) => s.vault);
  const discreetMode = useVaultStore((s) => s.discreetMode);
  const updateVault = useVaultStore((s) => s.updateVault);
  const showToast = useVaultStore((s) => s.showToast);

  const [extSource, setExtSource] = useState('');
  const [extDate, setExtDate] = useState(todayIsoDate());
  const [extResume, setExtResume] = useState('');

  const antiTiers = useMemo(
    () => detectThirdPartyNames(extResume, eleve.id, vault?.eleves ?? []),
    [extResume, eleve.id, vault?.eleves],
  );

  if (!vault) return null;

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!extSource.trim() || !extResume.trim()) return;
    const info: InfoExterneRecue = {
      id: `ext-${crypto.randomUUID().slice(0, 8)}`,
      sourceProfessionnelle: extSource.trim(),
      dateDocument: extDate,
      resume: extResume.trim(),
    };
    updateVault((curr) => ({
      ...curr,
      eleves: curr.eleves.map((el) =>
        el.id === eleve.id
          ? { ...el, infosExternesRecues: [info, ...el.infosExternesRecues] }
          : el,
      ),
    }));
    setExtSource('');
    setExtResume('');
    showToast('Conclusion externe consignée (source professionnelle).', 'success');
  };

  const handleRemove = (infoId: string) => {
    updateVault((curr) => ({
      ...curr,
      eleves: curr.eleves.map((el) =>
        el.id === eleve.id
          ? { ...el, infosExternesRecues: el.infosExternesRecues.filter((i) => i.id !== infoId) }
          : el,
      ),
    }));
  };

  return (
    <div className="rounded-lg border border-blue-200 bg-blue-50/40 p-4 dark:border-blue-900 dark:bg-blue-950/30">
      <h3 className="flex items-center gap-1.5 text-sm font-semibold text-blue-900 dark:text-blue-200">
        <ShieldAlert className="h-4 w-4 text-blue-700 dark:text-blue-400" />
        Conclusion/diagnostic externe (source professionnelle)
      </h3>
      <p className="mt-1 text-[11px] text-blue-800/80 dark:text-blue-300/80">
        Verrou Loi 21 : l’orthopédagogue ne pose aucun diagnostic. Consigner ici uniquement les conclusions reçues d’un professionnel habilité (source obligatoire).
      </p>

      <form onSubmit={handleAdd} className="mt-3 space-y-2">
        <div className="grid gap-2 sm:grid-cols-3">
          <input
            type="text"
            required
            value={extSource}
            onChange={(e) => setExtSource(e.target.value)}
            placeholder="Source pro (ex. Orthophoniste OOAQ, Neuropsychologue)"
            className="rounded border border-blue-200 bg-white px-2.5 py-1.5 text-xs sm:col-span-2 dark:border-blue-900 dark:bg-slate-950"
          />
          <input
            type="date"
            required
            value={extDate}
            onChange={(e) => setExtDate(e.target.value)}
            className="rounded border border-blue-200 bg-white px-2.5 py-1.5 font-mono text-xs dark:border-blue-900 dark:bg-slate-950"
          />
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            required
            value={extResume}
            onChange={(e) => setExtResume(e.target.value)}
            placeholder="Résumé factuel des recommandations ou conclusions externes reçues…"
            className="flex-1 rounded border border-blue-200 bg-white px-2.5 py-1.5 text-xs dark:border-blue-900 dark:bg-slate-950"
          />
          <button
            type="submit"
            className="rounded bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
          >
            Ajouter
          </button>
        </div>
        <AntiTiersBanner matches={antiTiers} discreetMode={discreetMode} />
      </form>

      {eleve.infosExternesRecues.length > 0 && (
        <div className="mt-3 space-y-1.5">
          {eleve.infosExternesRecues.map((info) => (
            <div
              key={info.id}
              className="flex items-start justify-between gap-2 rounded border border-blue-200 bg-white p-2.5 text-xs dark:border-blue-900 dark:bg-slate-900"
            >
              <div>
                <div className="font-semibold text-blue-900 dark:text-blue-200">
                  {info.sourceProfessionnelle} ·{' '}
                  <span className="font-mono font-normal text-slate-500">
                    {formatDateFrCa(info.dateDocument)}
                  </span>
                </div>
                <p className="mt-0.5 text-slate-700 dark:text-slate-300">{info.resume}</p>
              </div>
              <button
                type="button"
                onClick={() => handleRemove(info.id)}
                className="text-slate-400 hover:text-rose-600"
                title="Retirer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
