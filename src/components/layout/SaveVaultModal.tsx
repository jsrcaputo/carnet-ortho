import { useState, type FormEvent } from 'react';
import { Save, X } from 'lucide-react';
import { useVaultStore } from '../../store/useVaultStore';

export function SaveVaultModal() {
  const open = useVaultStore((s) => s.saveModalOpen);
  const fileName = useVaultStore((s) => s.fileName);
  const setSaveModalOpen = useVaultStore((s) => s.setSaveModalOpen);
  const saveVaultWithPassphrase = useVaultStore((s) => s.saveVaultWithPassphrase);

  const [passphrase, setPassphrase] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (passphrase.length < 8) {
      setError('Veuillez saisir une phrase de passe d’au moins 8 caractères.');
      return;
    }
    if (passphrase !== confirmPass) {
      setError('La confirmation ne correspond pas.');
      return;
    }
    setBusy(true);
    try {
      await saveVaultWithPassphrase(passphrase, fileName ?? 'carnet-ortho.ortholock');
      setPassphrase('');
      setConfirmPass('');
    } catch (err) {
      if (err instanceof Error && err.message !== 'Sauvegarde annulée.') {
        setError(err.message);
      }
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
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Save className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            Enregistrer le carnet chiffré (.ortholock)
          </h2>
          <button
            type="button"
            onClick={() => setSaveModalOpen(false)}
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Chiffrement AES-256-GCM avec nouveau sel et nouvel IV aléatoires (PBKDF2 310 000 itérations).
        </p>

        <div className="mt-4 space-y-3">
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Phrase de passe de chiffrement
            <input
              type="password"
              autoFocus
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
        </div>

        {error && <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">{error}</p>}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setSaveModalOpen(false)}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={busy}
            className="rounded-md bg-indigo-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {busy ? 'Chiffrement…' : 'Enregistrer .ortholock'}
          </button>
        </div>
      </form>
    </div>
  );
}
