import { useMemo, useState, type FormEvent } from 'react';
import { CheckSquare, FileText, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import type { AdaptationPI, Eleve, TypeBilan } from '../../../types/schema';
import { todayIsoDate } from '../../../services/sessionSelectors';
import { useNavContextStore } from '../../../store/useNavContextStore';
import { useVaultStore } from '../../../store/useVaultStore';
import { detectThirdPartyNames } from '../../../utils/antiTiers';
import { AntiTiersBanner } from '../../../components/common/AntiTiersBanner';
import { AidesTechnoSection } from './AidesTechnoSection';
import { PortraitShareableSection } from './PortraitShareableSection';

interface ShareableTabProps {
  eleve: Eleve;
}

const CAT_LABELS: Record<AdaptationPI['categorie'], string> = {
  flexibilite: 'Flexibilité (universelle)',
  adaptation: 'Adaptation (au PI)',
  modification: 'Modification (exigences)',
};

export function ShareableTab({ eleve }: ShareableTabProps) {
  const vault = useVaultStore((s) => s.vault);
  const discreetMode = useVaultStore((s) => s.discreetMode);
  const updateVault = useVaultStore((s) => s.updateVault);
  const setActiveView = useVaultStore((s) => s.setActiveView);
  const showToast = useVaultStore((s) => s.showToast);
  const requestOpenBilan = useNavContextStore((s) => s.requestOpenBilan);

  const [adaptCat, setAdaptCat] = useState<AdaptationPI['categorie']>('flexibilite');
  const [adaptLabel, setAdaptLabel] = useState('');

  const antiTiersAdapt = useMemo(
    () => detectThirdPartyNames(adaptLabel, eleve.id, vault?.eleves ?? []),
    [adaptLabel, eleve.id, vault?.eleves],
  );

  if (!vault) return null;

  const openDeliverable = (type: TypeBilan) => {
    requestOpenBilan({ eleveId: eleve.id, type });
    setActiveView('bilans');
  };

  const patchEleve = (patch: Partial<Eleve>) => {
    updateVault((curr) => ({
      ...curr,
      eleves: curr.eleves.map((el) => (el.id === eleve.id ? { ...el, ...patch } : el)),
    }));
  };

  const handleAddAdaptation = (e: FormEvent) => {
    e.preventDefault();
    if (!adaptLabel.trim()) return;
    const item: AdaptationPI = {
      id: `ad-${crypto.randomUUID().slice(0, 8)}`,
      categorie: adaptCat,
      libelle: adaptLabel.trim(),
    };
    patchEleve({ adaptationsPI: [...eleve.adaptationsPI, item] });
    setAdaptLabel('');
    showToast('Mesure ajoutée au profil de différenciation.', 'success');
  };

  return (
    <div className="space-y-4">
      {/* Accès direct vers l'éditeur Bilans & Exports pré-rempli */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50/50 p-3 dark:border-emerald-900 dark:bg-emerald-950/30">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-900 dark:text-emerald-200">
          <FileText className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
          Produire un document partageable pré-rempli :
        </span>
        <div className="flex flex-wrap gap-1.5">
          {([
            ['fin_vague', 'Bilan fin de vague'],
            ['avis_aide_techno', 'Avis aides techno'],
            ['fiche_titulaire', 'Fiche titulaire'],
            ['prep_PI', 'Contribution PI / SPI'],
          ] as const).map(([type, label]) => (
            <button
              key={type}
              type="button"
              onClick={() => openDeliverable(type)}
              className="rounded-md border border-emerald-600 bg-white px-2.5 py-1 text-xs font-medium text-emerald-800 hover:bg-emerald-100 dark:border-emerald-600 dark:bg-slate-900 dark:text-emerald-300 dark:hover:bg-emerald-950"
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Consentement éclairé & Plan d'intervention (PI) */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-emerald-200 bg-white p-4 dark:border-emerald-900 dark:bg-slate-900">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-emerald-900 dark:text-emerald-200">
            <ShieldCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            Consentement éclairé parental
          </h3>
          <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Statut
              <select
                value={eleve.consentementEclaire.statut}
                onChange={(e) => {
                  const statut = e.target.value as Eleve['consentementEclaire']['statut'];
                  patchEleve({
                    consentementEclaire: {
                      statut,
                      date: statut === 'signe' ? (eleve.consentementEclaire.date ?? todayIsoDate()) : eleve.consentementEclaire.date,
                    },
                  });
                }}
                className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="non_demande">Non demandé</option>
                <option value="en_attente">En attente</option>
                <option value="signe">Signé</option>
                <option value="refuse">Refusé</option>
              </select>
            </label>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Date (si signé / reçu)
              <input
                type="date"
                value={eleve.consentementEclaire.date ?? ''}
                onChange={(e) =>
                  patchEleve({
                    consentementEclaire: {
                      ...eleve.consentementEclaire,
                      date: e.target.value || undefined,
                    },
                  })
                }
                className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
          </div>
        </div>

        <div className="rounded-lg border border-emerald-200 bg-white p-4 dark:border-emerald-900 dark:bg-slate-900">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-emerald-900 dark:text-emerald-200">
            <CheckSquare className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
            Plan d’intervention (PI — LIP art. 96.14)
          </h3>
          <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
            <label className="flex cursor-pointer items-center gap-2 rounded border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium dark:border-slate-700 dark:bg-slate-950">
              <input
                type="checkbox"
                checked={eleve.aPlanIntervention}
                onChange={(e) => patchEleve({ aPlanIntervention: e.target.checked })}
                className="rounded border-slate-300 text-emerald-600"
              />
              PI actif pour cet élève
            </label>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Prochaine révision du PI
              <input
                type="date"
                disabled={!eleve.aPlanIntervention}
                value={eleve.dateRevisionPI ?? ''}
                onChange={(e) => patchEleve({ dateRevisionPI: e.target.value || undefined })}
                className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Flexibilités / Adaptations / Modifications */}
      <div className="rounded-lg border border-emerald-200 bg-white p-4 dark:border-emerald-900 dark:bg-slate-900">
        <h3 className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">
          Différenciation : Flexibilités, Adaptations et Modifications
        </h3>
        <form onSubmit={handleAddAdaptation} className="mt-2.5 space-y-1.5">
          <div className="flex flex-wrap gap-2">
            <select
              value={adaptCat}
              onChange={(e) => setAdaptCat(e.target.value as AdaptationPI['categorie'])}
              className="rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="flexibilite">Flexibilité</option>
              <option value="adaptation">Adaptation (PI)</option>
              <option value="modification">Modification</option>
            </select>
            <input
              type="text"
              required
              value={adaptLabel}
              onChange={(e) => setAdaptLabel(e.target.value)}
              placeholder="Ex. Temps supplémentaire (jusqu’au tiers), règle de lecture, consignes segmentées…"
              className="min-w-[200px] flex-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
            <button type="submit" className="inline-flex items-center gap-1 rounded bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-800">
              <Plus className="h-3.5 w-3.5" /> Ajouter
            </button>
          </div>
          <AntiTiersBanner matches={antiTiersAdapt} discreetMode={discreetMode} />
        </form>

        {eleve.adaptationsPI.length > 0 && (
          <div className="mt-3 space-y-1.5">
            {eleve.adaptationsPI.map((ad) => (
              <div key={ad.id} className="flex items-center justify-between gap-2 rounded border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                    ad.categorie === 'modification'
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      : ad.categorie === 'adaptation'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}>
                    {CAT_LABELS[ad.categorie]}
                  </span>
                  <span className="text-slate-800 dark:text-slate-200">{ad.libelle}</span>
                </div>
                <button
                  type="button"
                  onClick={() => patchEleve({ adaptationsPI: eleve.adaptationsPI.filter((i) => i.id !== ad.id) })}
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

      <AidesTechnoSection eleve={eleve} />
      <PortraitShareableSection eleve={eleve} />
    </div>
  );
}
