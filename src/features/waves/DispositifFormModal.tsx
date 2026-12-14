import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type {
  DispositifIntervention,
  DomaineOrtho,
  PalierRAI,
  PlageHoraire,
} from '../../types/schema';
import { DOMAINES_ORTHO } from '../../data/defaultsQuebec';
import { useVaultStore } from '../../store/useVaultStore';
import { DispositifScheduleTargets } from './DispositifScheduleTargets';

interface DispositifFormModalProps {
  open: boolean;
  editing: DispositifIntervention | null;
  defaultVagueId: string;
  onClose: () => void;
}

interface DispositifDraft {
  nom: string;
  ecoleId: string;
  vagueId: string;
  typeModalite: DispositifIntervention['typeModalite'];
  palier: PalierRAI;
  domainePrincipal: DomaineOrtho;
  frequenceHebdoPrevue: number;
  dureeMinutesPrevue: number;
  ciblesIds: string[];
  plagesHoraires: PlageHoraire[];
}

const EMPTY_DRAFT: DispositifDraft = {
  nom: '',
  ecoleId: '',
  vagueId: '',
  typeModalite: 'sous_groupe',
  palier: 2,
  domainePrincipal: 'lecture',
  frequenceHebdoPrevue: 2,
  dureeMinutesPrevue: 45,
  ciblesIds: [],
  plagesHoraires: [{ jourCycle: 1, heureDebut: '09:00' }],
};

export function DispositifFormModal({ open, editing, defaultVagueId, onClose }: DispositifFormModalProps) {
  const vault = useVaultStore((s) => s.vault);
  const selectedEcoleId = useVaultStore((s) => s.selectedEcoleId);
  const updateVault = useVaultStore((s) => s.updateVault);
  const showToast = useVaultStore((s) => s.showToast);

  const [form, setForm] = useState<DispositifDraft>(EMPTY_DRAFT);

  useEffect(() => {
    if (!open || !vault) return;
    if (editing) {
      setForm({
        ...editing,
        ciblesIds: [...editing.ciblesIds],
        plagesHoraires:
          editing.plagesHoraires.length > 0
            ? [...editing.plagesHoraires]
            : [{ jourCycle: 1, heureDebut: '09:00' }],
      });
    } else {
      setForm({
        ...EMPTY_DRAFT,
        ecoleId: selectedEcoleId !== 'toutes' ? selectedEcoleId : (vault.ecoles[0]?.id ?? ''),
        vagueId: defaultVagueId || vault.vagues[0]?.id || '',
      });
    }
  }, [open, editing, defaultVagueId, vault, selectedEcoleId]);

  if (!open || !vault) return null;

  const domainCibles = vault.cibles.filter((c) => c.domaine === form.domainePrincipal);
  const activeEcole = vault.ecoles.find((e) => e.id === form.ecoleId) ?? vault.ecoles[0];
  const cycleMax = activeEcole?.cycleHoraireJours ?? 5;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.nom.trim()) return;
    const payload: DispositifDraft = {
      ...form,
      nom: form.nom.trim(),
      plagesHoraires: form.plagesHoraires.map((p) => ({
        jourCycle: Math.min(cycleMax, Math.max(1, p.jourCycle)),
        heureDebut: p.heureDebut || '09:00',
      })),
    };

    if (editing) {
      updateVault((curr) => ({
        ...curr,
        dispositifs: curr.dispositifs.map((d) => (d.id === editing.id ? { ...d, ...payload } : d)),
      }));
      showToast(`Dispositif « ${payload.nom} » mis à jour.`, 'success');
    } else {
      const created: DispositifIntervention = { id: `disp-${crypto.randomUUID().slice(0, 8)}`, ...payload };
      updateVault((curr) => ({ ...curr, dispositifs: [...curr.dispositifs, created] }));
      showToast(`Dispositif « ${created.nom} » créé.`, 'success');
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-xs">
      <form
        onSubmit={handleSubmit}
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3 dark:border-slate-800">
          <h2 className="text-sm font-semibold">
            {editing ? 'Modifier le dispositif' : 'Nouveau dispositif d’intervention'}
          </h2>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Nom du dispositif
            <input
              type="text"
              required
              autoFocus
              value={form.nom}
              onChange={(e) => setForm((f) => ({ ...f, nom: e.target.value }))}
              placeholder="Ex. Sous-groupe Décodage & Fluidité (2e année)"
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              École
              <select
                value={form.ecoleId}
                onChange={(e) => setForm((f) => ({ ...f, ecoleId: e.target.value }))}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {vault.ecoles.map((ec) => <option key={ec.id} value={ec.id}>{ec.nom}</option>)}
              </select>
            </label>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Modalité
              <select
                value={form.typeModalite}
                onChange={(e) => setForm((f) => ({ ...f, typeModalite: e.target.value as DispositifIntervention['typeModalite'] }))}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="sous_groupe">Sous-groupe de besoins</option>
                <option value="individuel">Suivi individuel</option>
                <option value="coenseignement">Coenseignement</option>
              </select>
            </label>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Palier RàI
              <select
                value={form.palier}
                onChange={(e) => setForm((f) => ({ ...f, palier: Number(e.target.value) as PalierRAI }))}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value={1}>Palier 1 (Prévention / Classe)</option>
                <option value={2}>Palier 2 (Ciblé)</option>
                <option value={3}>Palier 3 (Intensif / Spécialisé)</option>
              </select>
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Domaine principal
              <select
                value={form.domainePrincipal}
                onChange={(e) => setForm((f) => ({ ...f, domainePrincipal: e.target.value as DomaineOrtho }))}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {DOMAINES_ORTHO.map((d) => <option key={d.id} value={d.id}>{d.libelle}</option>)}
              </select>
            </label>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Fréquence / semaine
              <input
                type="number"
                min={1}
                max={10}
                value={form.frequenceHebdoPrevue}
                onChange={(e) => setForm((f) => ({ ...f, frequenceHebdoPrevue: Math.max(1, Number(e.target.value) || 1) }))}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm tabular-nums dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Durée standard (min)
              <select
                value={form.dureeMinutesPrevue}
                onChange={(e) => setForm((f) => ({ ...f, dureeMinutesPrevue: Number(e.target.value) }))}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value={30}>30 min</option>
                <option value={45}>45 min</option>
                <option value={60}>60 min</option>
              </select>
            </label>
          </div>

          <DispositifScheduleTargets
            cycleMax={cycleMax}
            plages={form.plagesHoraires}
            domainCibles={domainCibles}
            ciblesIds={form.ciblesIds}
            onPlagesChange={(next) => setForm((f) => ({ ...f, plagesHoraires: next }))}
            onToggleCible={(id) =>
              setForm((f) => ({
                ...f,
                ciblesIds: f.ciblesIds.includes(id)
                  ? f.ciblesIds.filter((c) => c !== id)
                  : [...f.ciblesIds, id],
              }))
            }
          />
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3 dark:border-slate-800">
          <button type="button" onClick={onClose} className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300">
            Annuler
          </button>
          <button type="submit" className="rounded-md bg-indigo-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-indigo-700">
            {editing ? 'Enregistrer' : 'Créer le dispositif'}
          </button>
        </div>
      </form>
    </div>
  );
}
