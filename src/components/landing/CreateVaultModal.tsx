import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { ModeOrganisation, SessionPosteMode } from '../../types/schema';
import { useVaultStore } from '../../store/useVaultStore';

interface CreateVaultModalProps {
  posteMode: SessionPosteMode;
  onClose: () => void;
}

export function CreateVaultModal({ posteMode, onClose }: CreateVaultModalProps) {
  const createNewEncryptedVault = useVaultStore((s) => s.createNewEncryptedVault);
  const [ecoleNom, setEcoleNom] = useState('');
  const [cycle, setCycle] = useState<5 | 9 | 10>(5);
  const [modeOrg, setModeOrg] = useState<ModeOrganisation>('rai_vagues');
  const [passphrase, setPassphrase] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (passphrase.length < 8) {
      setError('La phrase de passe doit contenir au moins 8 caractères.');
      return;
    }
    if (passphrase !== confirmPass) {
      setError('Les deux phrases de passe ne correspondent pas.');
      return;
    }
    if (pin.trim() && !/^\d{4,6}$/.test(pin.trim())) {
      setError('Le NIP optionnel doit contenir entre 4 et 6 chiffres.');
      return;
    }

    setBusy(true);
    try {
      await createNewEncryptedVault({
        ecoleNom,
        cycleHoraireJours: cycle,
        modeOrganisation: modeOrg,
        passphrase,
        pin: pin.trim() || undefined,
        posteMode,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la création.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-5 shadow-lg dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Nouveau coffre chiffré (.ortholock)</h2>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Nom de l’école principale
            <input
              type="text"
              required
              placeholder="Ex. École primaire des Érables"
              value={ecoleNom}
              onChange={(e) => setEcoleNom(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </label>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Cycle horaire
              <select
                value={cycle}
                onChange={(e) => setCycle(Number(e.target.value) as 5 | 9 | 10)}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value={5}>Cycle de 5 jours</option>
                <option value={9}>Cycle de 9 jours</option>
                <option value={10}>Cycle de 10 jours</option>
              </select>
            </label>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Mode d’organisation
              <select
                value={modeOrg}
                onChange={(e) => setModeOrg(e.target.value as ModeOrganisation)}
                className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="rai_vagues">RàI par vagues</option>
                <option value="continu_retrait">Suivi continu en retrait</option>
                <option value="hybride">Hybride</option>
              </select>
            </label>
          </div>

          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Phrase de passe (min. 8 caractères)
            <input
              type="password"
              required
              value={passphrase}
              onChange={(e) => setPassphrase(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </label>

          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Confirmer la phrase de passe
            <input
              type="password"
              required
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </label>

          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            NIP de verrouillage rapide (optionnel, 4 à 6 chiffres)
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              placeholder="Ex. 4820"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
        </div>

        {error && <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">{error}</p>}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={busy}
            className="rounded-md bg-indigo-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {busy ? 'Chiffrement…' : 'Créer et enregistrer'}
          </button>
        </div>
      </form>
    </div>
  );
}
