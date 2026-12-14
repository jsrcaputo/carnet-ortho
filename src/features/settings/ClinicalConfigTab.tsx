import { useState, type FormEvent } from 'react';
import { Plus, Sliders, Trash2 } from 'lucide-react';
import type { ModeOrganisation, NiveauEtayageConfig } from '../../types/schema';
import {
  ECHELLE_ETAYAGE_3_NIVEAUX,
  ECHELLE_ETAYAGE_4_NIVEAUX,
} from '../../data/defaultsQuebec';
import { useVaultStore } from '../../store/useVaultStore';

export function ClinicalConfigTab() {
  const vault = useVaultStore((s) => s.vault);
  const updateVault = useVaultStore((s) => s.updateVault);
  const showToast = useVaultStore((s) => s.showToast);

  const [code, setCode] = useState('');
  const [libelle, setLibelle] = useState('');
  const [libelleCourt, setLibelleCourt] = useState('');
  const [couleur, setCouleur] = useState('indigo');

  if (!vault) return null;

  const p = vault.parametres;

  const patchParams = (patch: Partial<typeof p>) => {
    updateVault((curr) => ({ ...curr, parametres: { ...curr.parametres, ...patch } }));
  };

  const handleAddLevel = (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !libelle.trim() || !libelleCourt.trim()) return;
    const item: NiveauEtayageConfig = {
      code: code.trim().toUpperCase(),
      libelle: libelle.trim(),
      libelleCourt: libelleCourt.trim(),
      couleur,
    };
    patchParams({ echelleEtayage: [...p.echelleEtayage, item] });
    setCode('');
    setLibelle('');
    setLibelleCourt('');
    showToast('Niveau d’étayage personnalisé ajouté.', 'success');
  };

  const handleRemoveLevel = (targetCode: string) => {
    if (p.echelleEtayage.length <= 2) {
      showToast('L’échelle d’étayage doit comporter au moins 2 niveaux.', 'warning');
      return;
    }
    patchParams({ echelleEtayage: p.echelleEtayage.filter((n) => n.code !== targetCode) });
  };

  return (
    <div className="space-y-4">
      {/* Mode d'organisation, libellé cycle & seuils pistage */}
      <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="flex items-center gap-1.5 text-sm font-semibold">
          <Sliders className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          Organisation RàI, cycle et seuils d’alerte
        </h2>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
            Mode d’organisation (renomme dynamiquement le menu)
            <select
              value={p.modeOrganisation}
              onChange={(e) => {
                const mode = e.target.value as ModeOrganisation;
                patchParams({ modeOrganisation: mode });
                showToast(
                  mode === 'continu_retrait'
                    ? 'Mode continu activé — vue renommée « Suivis & Groupes ».'
                    : 'Mode par vagues / hybride activé (« Vagues & Groupes »).',
                  'info',
                );
              }}
              className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="rai_vagues">RàI par vagues / blocs (Vagues & Groupes)</option>
              <option value="continu_retrait">Suivi continu en retrait (Suivis & Groupes)</option>
              <option value="hybride">Mode hybride (Vagues & Groupes)</option>
            </select>
          </label>

          <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
            Libellé du cycle d’intervention
            <select
              value={p.libelleCycle}
              onChange={(e) => patchParams({ libelleCycle: e.target.value as 'Vague' | 'Bloc' | 'Cycle' })}
              className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="Bloc">Bloc</option>
              <option value="Vague">Vague</option>
              <option value="Cycle">Cycle</option>
            </select>
          </label>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
            Seuil d’alerte pistage en retard — Palier 2 (jours)
            <input
              type="number"
              min={3}
              max={60}
              value={p.seuilsAlertePistageJours.P2}
              onChange={(e) =>
                patchParams({
                  seuilsAlertePistageJours: {
                    ...p.seuilsAlertePistageJours,
                    P2: Math.max(3, Number(e.target.value) || 14),
                  },
                })
              }
              className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs tabular-nums dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
          <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
            Seuil d’alerte pistage en retard — Palier 3 (jours)
            <input
              type="number"
              min={3}
              max={30}
              value={p.seuilsAlertePistageJours.P3}
              onChange={(e) =>
                patchParams({
                  seuilsAlertePistageJours: {
                    ...p.seuilsAlertePistageJours,
                    P3: Math.max(3, Number(e.target.value) || 7),
                  },
                })
              }
              className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs tabular-nums dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
        </div>
      </div>

      {/* Échelle d'étayage configurable */}
      <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold">Échelle d’étayage (Mode « À chaud »)</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Utilisée en 1 tap lors de la consignation rapide des séances.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                patchParams({ echelleEtayage: structuredClone(ECHELLE_ETAYAGE_4_NIVEAUX) });
                showToast('Échelle 4 niveaux explicites appliquée.', 'info');
              }}
              className="rounded border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
            >
              Préréglage 4 niveaux
            </button>
            <button
              type="button"
              onClick={() => {
                patchParams({ echelleEtayage: structuredClone(ECHELLE_ETAYAGE_3_NIVEAUX) });
                showToast('Échelle 3 niveaux simplifiés appliquée.', 'info');
              }}
              className="rounded border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
            >
              Préréglage 3 niveaux
            </button>
          </div>
        </div>

        <div className="mt-3 divide-y divide-slate-100 text-xs dark:divide-slate-800">
          {p.echelleEtayage.map((n) => (
            <div key={n.code} className="flex items-center justify-between gap-2 py-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold dark:bg-slate-800">
                  {n.code}
                </span>
                <strong className="text-slate-900 dark:text-slate-100">{n.libelleCourt}</strong>
                <span className="text-slate-500">— {n.libelle}</span>
              </div>
              <button type="button" onClick={() => handleRemoveLevel(n.code)} className="text-slate-400 hover:text-rose-600" title="Retirer">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddLevel} className="mt-3 grid gap-2 sm:grid-cols-12">
          <input type="text" required value={code} onChange={(e) => setCode(e.target.value)} placeholder="Code (ex. IND)" className="rounded border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs sm:col-span-2 dark:border-slate-700 dark:bg-slate-950" />
          <input type="text" required value={libelleCourt} onChange={(e) => setLibelleCourt(e.target.value)} placeholder="Libellé court" className="rounded border border-slate-300 bg-white px-2 py-1.5 text-xs sm:col-span-3 dark:border-slate-700 dark:bg-slate-950" />
          <input type="text" required value={libelle} onChange={(e) => setLibelle(e.target.value)} placeholder="Libellé complet" className="rounded border border-slate-300 bg-white px-2 py-1.5 text-xs sm:col-span-3 dark:border-slate-700 dark:bg-slate-950" />
          <select value={couleur} onChange={(e) => setCouleur(e.target.value)} className="rounded border border-slate-300 bg-white px-2 py-1.5 text-xs sm:col-span-2 dark:border-slate-700 dark:bg-slate-950">
            <option value="slate">Neutre</option>
            <option value="indigo-soft">Indigo clair</option>
            <option value="indigo">Indigo</option>
            <option value="emerald">Émeraude</option>
          </select>
          <button type="submit" className="inline-flex items-center justify-center gap-1 rounded bg-indigo-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 sm:col-span-2">
            <Plus className="h-3.5 w-3.5" /> Ajouter
          </button>
        </form>
      </div>
    </div>
  );
}
