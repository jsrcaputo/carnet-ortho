import { useState, type FormEvent } from 'react';
import { Lock, X } from 'lucide-react';
import type { SessionPosteMode } from '../../types/schema';
import type { OpenVaultFileResult } from '../../crypto/fileAccess';
import { useVaultStore } from '../../store/useVaultStore';

interface OpenVaultModalProps {
  file: OpenVaultFileResult;
  posteMode: SessionPosteMode;
  onClose: () => void;
}

export function OpenVaultModal({ file, posteMode, onClose }: OpenVaultModalProps) {
  const openEncryptedVault = useVaultStore((s) => s.openEncryptedVault);
  const [passphrase, setPassphrase] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await openEncryptedVault({
        rawJson: file.content,
        passphrase,
        fileName: file.fileName,
        handle: file.handle,
        posteMode,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de déchiffrement.');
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
            <Lock className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            Déverrouiller {file.fileName}
          </h2>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="h-4 w-4" />
          </button>
        </div>

        <label className="mt-4 block text-xs font-medium text-slate-600 dark:text-slate-400">
          Phrase de passe du carnet
          <input
            type="password"
            autoFocus
            required
            value={passphrase}
            onChange={(e) => setPassphrase(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </label>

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
            disabled={busy || passphrase.length < 4}
            className="rounded-md bg-indigo-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {busy ? 'Déchiffrement…' : 'Ouvrir le carnet'}
          </button>
        </div>
      </form>
    </div>
  );
}
