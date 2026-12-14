import { useState, type FormEvent } from 'react';
import { Layers, X } from 'lucide-react';
import type { VagueIntervention } from '../../types/schema';
import { todayIsoDate } from '../../services/sessionSelectors';
import { useVaultStore } from '../../store/useVaultStore';

interface WaveFormModalProps {
  open: boolean;
  onClose: () => void;
  onCreated?: (vagueId: string) => void;
}

function addDaysIso(startIso: string, days: number): string {
  const d = new Date(`${startIso}T12:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function WaveFormModal({ open, onClose, onCreated }: WaveFormModalProps) {
  const vault = useVaultStore((s) => s.vault);
  const selectedEcoleId = useVaultStore((s) => s.selectedEcoleId);
  const updateVault = useVaultStore((s) => s.updateVault);
  const showToast = useVaultStore((s) => s.showToast);

  const defaultEcoleId =
    selectedEcoleId !== 'toutes' ? selectedEcoleId : (vault?.ecoles[0]?.id ?? '');
  const defaultStart = todayIsoDate();

  const [nom, setNom] = useState('');
  const [ecoleId, setEcoleId] = useState(defaultEcoleId);
  const [dateDebut, setDateDebut] = useState(defaultStart);
  const [dureeSemaines, setDureeSemaines] = useState(8);
  const [statut, setStatut] = useState<VagueIntervention['statut']>('en_cours');

  if (!open || !vault) return null;

  const cycleLabel = vault.parametres.libelleCycle;
  const dateFin = addDaysIso(dateDebut, dureeSemaines * 7);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!nom.trim()) return;
    const targetEcoleId = ecoleId || vault.ecoles[0]?.id || '';
    const anneeId = vault.anneesScolaires[0]?.id ?? '2026-2027';
    const newWave: VagueIntervention = {
      id: `vag-${crypto.randomUUID().slice(0, 8)}`,
      ecoleId: targetEcoleId,
      anneeId,
      nom: nom.trim(),
      dateDebut,
      dateFin,
      dureeSemaines,
      statut,
    };
    updateVault((curr) => ({
      ...curr,
      vagues: [newWave, ...curr.vagues],
    }));
    showToast(`${cycleLabel} « ${newWave.nom} » créé(e).`, 'success');
    onCreated?.(newWave.id);
    setNom('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Layers className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            Nouveau {cycleLabel.toLowerCase()} d’intervention
          </h2>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Nom du {cycleLabel.toLowerCase()}
            <input
              type="text"
              autoFocus
              required
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              placeholder={`Ex. ${cycleLabel} 2 — Hiver`}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </label>

          {vault.ecoles.length >= 2 && (
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              École principale
              <select
                value={ecoleId || defaultEcoleId}
                onChange={(e) => setEcoleId(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {vault.ecoles.map((ec) => (
                  <option key={ec.id} value={ec.id}>
                    {ec.nom}
                  </option>
                ))}
              </select>
            </label>
          )}

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Date de début
              <input
                type="date"
                required
                value={dateDebut}
                onChange={(e) => setDateDebut(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </label>

            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Durée (semaines)
              <input
                type="number"
                min={2}
                max={40}
                value={dureeSemaines}
                onChange={(e) => setDureeSemaines(Math.max(2, Number(e.target.value) || 8))}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm tabular-nums dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
          </div>

          <div className="flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
            <span>Fin estimée</span>
            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{dateFin}</span>
          </div>

          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Statut initial
            <select
              value={statut}
              onChange={(e) => setStatut(e.target.value as VagueIntervention['statut'])}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="en_cours">En cours</option>
              <option value="planifiee">Planifiée</option>
            </select>
          </label>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
          >
            Annuler
          </button>
          <button
            type="submit"
            className="rounded-md bg-indigo-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
          >
            Créer
          </button>
        </div>
      </form>
    </div>
  );
}
