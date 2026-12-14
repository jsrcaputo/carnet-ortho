import { useState, type FormEvent } from 'react';
import { Lock, LogOut, ShieldAlert } from 'lucide-react';
import { DEMO_PIN, useVaultStore } from '../../store/useVaultStore';

export function LockScreen() {
  const lockedBlob = useVaultStore((s) => s.lockedBlob);
  const isDemo = useVaultStore((s) => s.isDemo);
  const fileName = useVaultStore((s) => s.fileName);
  const unlockVault = useVaultStore((s) => s.unlockVault);
  const closeVault = useVaultStore((s) => s.closeVault);

  const [secret, setSecret] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const usesPin = lockedBlob?.usesPin ?? false;

  const handleUnlock = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await unlockVault(secret);
      setSecret('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Échec du déverrouillage.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <form
        onSubmit={(e) => void handleUnlock(e)}
        className="w-full max-w-sm rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-indigo-600 text-white">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-semibold">Session verrouillée</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {fileName ?? 'Coffre .ortholock'}
            </p>
          </div>
        </div>

        <p className="mt-3 rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-800 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300">
          <ShieldAlert className="mr-1.5 inline h-3.5 w-3.5" />
          La clé de déchiffrement et les données en clair ont été purgées de la mémoire vive.
        </p>

        {isDemo && (
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            NIP de démonstration : <code className="font-mono font-semibold">{DEMO_PIN}</code>
          </p>
        )}

        <label className="mt-4 block text-xs font-medium text-slate-600 dark:text-slate-400">
          {usesPin ? 'Saisir votre NIP' : 'Saisir votre phrase de passe'}
          <input
            type="password"
            inputMode={usesPin ? 'numeric' : 'text'}
            autoFocus
            required
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950"
          />
        </label>

        {error && <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">{error}</p>}

        <div className="mt-5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={closeVault}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <LogOut className="h-3.5 w-3.5" />
            Fermer
          </button>
          <button
            type="submit"
            disabled={busy || secret.length < 4}
            className="rounded-md bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {busy ? 'Déchiffrement…' : 'Déverrouiller'}
          </button>
        </div>
      </form>
    </div>
  );
}
