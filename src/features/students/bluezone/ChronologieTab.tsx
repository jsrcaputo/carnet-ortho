import { useState, type FormEvent } from 'react';
import { GitBranch, Layers, Plus } from 'lucide-react';
import type {
  DomaineOrtho,
  Eleve,
  HistoriquePalier,
  PalierRAI,
} from '../../../types/schema';
import { DOMAINES_ORTHO } from '../../../data/defaultsQuebec';
import {
  formatDateFrCa,
  todayIsoDate,
  VERDICT_SORTIE_LABELS,
} from '../../../services/sessionSelectors';
import { useVaultStore } from '../../../store/useVaultStore';
import { ExternalInfoPanel } from './ExternalInfoPanel';

type TierDomaine = Exclude<DomaineOrtho, 'aides_techno'>;

const TIER_DOMAINS = DOMAINES_ORTHO.filter(
  (d): d is { id: TierDomaine; libelle: string; libelleCourt: string } => d.id !== 'aides_techno',
);

interface ChronologieTabProps {
  eleve: Eleve;
}

export function ChronologieTab({ eleve }: ChronologieTabProps) {
  const vault = useVaultStore((s) => s.vault);
  const updateVault = useVaultStore((s) => s.updateVault);
  const showToast = useVaultStore((s) => s.showToast);

  const [domaine, setDomaine] = useState<TierDomaine>('lecture');
  const [palier, setPalier] = useState<PalierRAI>(2);
  const [dateDebut, setDateDebut] = useState(todayIsoDate());
  const [motif, setMotif] = useState('');

  if (!vault) return null;

  const paliers = vault.historiquesPaliers
    .filter((h) => h.eleveId === eleve.id)
    .sort((a, b) => b.dateDebut.localeCompare(a.dateDebut));

  const dispById = new Map(vault.dispositifs.map((d) => [d.id, d]));
  const inscriptions = vault.inscriptions
    .filter((i) => i.eleveId === eleve.id)
    .sort((a, b) => b.dateEntree.localeCompare(a.dateEntree));

  const handleTransitionPalier = (e: FormEvent) => {
    e.preventDefault();
    if (!motif.trim()) return;
    const newEntry: HistoriquePalier = {
      id: `hp-${crypto.randomUUID().slice(0, 8)}`,
      eleveId: eleve.id,
      domaine,
      palier,
      dateDebut,
      dateFin: null,
      motifTransition: motif.trim(),
    };

    updateVault((curr) => ({
      ...curr,
      historiquesPaliers: [
        ...curr.historiquesPaliers.map((h) =>
          h.eleveId === eleve.id && h.domaine === domaine && h.dateFin === null
            ? { ...h, dateFin: dateDebut }
            : h,
        ),
        newEntry,
      ],
    }));
    setMotif('');
    showToast(`Transition vers le Palier ${palier} enregistrée (entrée précédente clôturée).`, 'success');
  };

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
          <GitBranch className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          Chronologie des paliers RàI par domaine
        </h3>

        <form
          onSubmit={handleTransitionPalier}
          className="mt-3 grid gap-2 rounded-md border border-slate-200 bg-slate-50 p-3 sm:grid-cols-12 dark:border-slate-800 dark:bg-slate-950"
        >
          <select
            value={domaine}
            onChange={(e) => setDomaine(e.target.value as TierDomaine)}
            className="rounded border border-slate-300 bg-white px-2 py-1.5 text-xs sm:col-span-3 dark:border-slate-700 dark:bg-slate-900"
          >
            {TIER_DOMAINS.map((d) => <option key={d.id} value={d.id}>{d.libelle}</option>)}
          </select>
          <select
            value={palier}
            onChange={(e) => setPalier(Number(e.target.value) as PalierRAI)}
            className="rounded border border-slate-300 bg-white px-2 py-1.5 text-xs sm:col-span-2 dark:border-slate-700 dark:bg-slate-900"
          >
            <option value={1}>Palier 1</option>
            <option value={2}>Palier 2</option>
            <option value={3}>Palier 3</option>
          </select>
          <input
            type="date"
            value={dateDebut}
            onChange={(e) => setDateDebut(e.target.value)}
            className="rounded border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs sm:col-span-2 dark:border-slate-700 dark:bg-slate-900"
          />
          <input
            type="text"
            required
            value={motif}
            onChange={(e) => setMotif(e.target.value)}
            placeholder="Motif de transition (clôture auto du palier actif)"
            className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs sm:col-span-3 dark:border-slate-700 dark:bg-slate-900"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 rounded bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 sm:col-span-2"
          >
            <Plus className="h-3.5 w-3.5" /> Enregistrer
          </button>
        </form>

        <div className="mt-3 space-y-1.5">
          {paliers.length === 0 ? (
            <p className="text-xs text-slate-500">Aucun historique de palier consigné.</p>
          ) : (
            paliers.map((h) => {
              const dom = DOMAINES_ORTHO.find((d) => d.id === h.domaine)?.libelle ?? h.domaine;
              return (
                <div
                  key={h.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 px-3 py-2 text-xs dark:border-slate-800"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded px-1.5 py-0.5 font-semibold ${h.dateFin === null ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}>
                      Palier {h.palier}
                    </span>
                    <span className="font-medium text-slate-900 dark:text-slate-100">{dom}</span>
                    <span className="text-slate-600 dark:text-slate-400">— {h.motifTransition}</span>
                  </div>
                  <span className="font-mono text-[11px] text-slate-500">
                    {formatDateFrCa(h.dateDebut)} → {h.dateFin ? formatDateFrCa(h.dateFin) : 'Actif'}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
          <Layers className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          Historique des dispositifs ({inscriptions.length})
        </h3>
        <div className="mt-2.5 space-y-1.5">
          {inscriptions.length === 0 ? (
            <p className="text-xs text-slate-500">Aucune inscription à un dispositif.</p>
          ) : (
            inscriptions.map((ins) => {
              const disp = dispById.get(ins.dispositifId);
              return (
                <div key={ins.id} className="flex flex-wrap items-center justify-between gap-2 rounded border border-slate-200 px-3 py-2 text-xs dark:border-slate-800">
                  <div>
                    <span className="font-medium text-slate-900 dark:text-slate-100">{disp?.nom ?? 'Dispositif'}</span>
                    {disp && <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">Palier {disp.palier}</span>}
                    {ins.verdictSortie && (
                      <span className="ml-2 rounded bg-amber-50 px-1.5 py-0.5 text-[11px] text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                        {VERDICT_SORTIE_LABELS[ins.verdictSortie]}
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-[11px] text-slate-500">
                    {formatDateFrCa(ins.dateEntree)} → {ins.dateSortie ? formatDateFrCa(ins.dateSortie) : 'Actif'}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      <ExternalInfoPanel eleve={eleve} />
    </div>
  );
}
