import { useState, type FormEvent } from 'react';
import { HardDrive, KeyRound, Laptop, Lock, LogOut, Save, ShieldCheck } from 'lucide-react';
import { useVaultStore } from '../../store/useVaultStore';
import { AnnualArchiveSection } from './AnnualArchiveSection';

export function VaultSecurityTab() {
  const vault = useVaultStore((s) => s.vault);
  const isDemo = useVaultStore((s) => s.isDemo);
  const fileName = useVaultStore((s) => s.fileName);
  const dirtyCount = useVaultStore((s) => s.dirtyCount);
  const lastSavedAt = useVaultStore((s) => s.lastSavedAt);
  const sessionPosteMode = useVaultStore((s) => s.sessionPosteMode);
  const setSessionPosteMode = useVaultStore((s) => s.setSessionPosteMode);
  const setSaveModalOpen = useVaultStore((s) => s.setSaveModalOpen);
  const saveVaultWithPassphrase = useVaultStore((s) => s.saveVaultWithPassphrase);
  const updateSessionPin = useVaultStore((s) => s.updateSessionPin);
  const updateVault = useVaultStore((s) => s.updateVault);
  const lockVault = useVaultStore((s) => s.lockVault);
  const closeVault = useVaultStore((s) => s.closeVault);
  const showToast = useVaultStore((s) => s.showToast);

  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [busyPass, setBusyPass] = useState(false);
  const [newPin, setNewPin] = useState('');

  if (!vault) return null;

  const handleChangePassphrase = async (e: FormEvent) => {
    e.preventDefault();
    if (newPass.length < 8) {
      showToast('La nouvelle phrase de passe doit contenir au moins 8 caractères.', 'warning');
      return;
    }
    if (newPass !== confirmPass) {
      showToast('Les deux phrases de passe ne correspondent pas.', 'warning');
      return;
    }
    setBusyPass(true);
    try {
      await saveVaultWithPassphrase(newPass, fileName ?? 'carnet-ortho.ortholock');
      setNewPass('');
      setConfirmPass('');
      showToast('Phrase de passe changée et nouveau fichier .ortholock chiffré.', 'success');
    } catch (err) {
      if (err instanceof Error && err.message !== 'Sauvegarde annulée.') {
        showToast(err.message, 'error');
      }
    } finally {
      setBusyPass(false);
    }
  };

  const handleSavePin = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = newPin.trim();
    if (!/^\d{4,6}$/.test(cleaned)) {
      showToast('Le NIP doit contenir entre 4 et 6 chiffres.', 'warning');
      return;
    }
    await updateSessionPin(cleaned);
    setNewPin('');
  };

  return (
    <div className="space-y-4">
      {/* Statut du fichier du carnet .ortholock */}
      <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-1.5 text-sm font-semibold">
              <ShieldCheck className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              Fichier du carnet & sécurité (.ortholock)
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Fichier : <code className="font-mono">{fileName ?? 'Non enregistré'}</code> ·{' '}
              {dirtyCount > 0
                ? `${dirtyCount} modification(s) non enregistrée(s)`
                : 'Toutes les modifications sont enregistrées'}
              {lastSavedAt ? ` · Dernier enregistrement : ${lastSavedAt.slice(0, 16).replace('T', ' ')}` : ''}
            </p>
            {isDemo && (
              <p className="mt-1 text-xs font-medium text-indigo-700 dark:text-indigo-300">
                Mode démo actif (données fictives). Enregistrez en .ortholock pour en faire votre carnet ou quittez la démo pour créer un nouveau carnet vierge.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSaveModalOpen(true)}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-indigo-600 px-3 text-xs font-medium text-white hover:bg-indigo-700"
            >
              <Save className="h-3.5 w-3.5" /> Enregistrer / Télécharger .ortholock
            </button>
            <button
              type="button"
              onClick={() => void lockVault('Carnet verrouillé manuellement (clé purgée).')}
              className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-300 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
            >
              <Lock className="h-3.5 w-3.5" /> Verrouiller le carnet
            </button>
            <button
              type="button"
              onClick={closeVault}
              className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-300 px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              <LogOut className="h-3.5 w-3.5" /> {isDemo ? 'Quitter la démo' : 'Fermer le carnet'}
            </button>
          </div>
        </div>
      </div>

      {/* Mode de poste + Verrouillage auto + NIP */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold">Poste de travail & délai d’inactivité</h3>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSessionPosteMode('partage_ram')}
              className={`flex items-center gap-2 rounded-md border px-2.5 py-2 text-left text-xs ${
                sessionPosteMode === 'partage_ram'
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-800 dark:border-indigo-400 dark:bg-indigo-950/60 dark:text-indigo-200'
                  : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-400'
              }`}
            >
              <Laptop className="h-4 w-4 shrink-0" />
              <span><strong>Poste partagé</strong><br />RAM uniquement</span>
            </button>
            <button
              type="button"
              onClick={() => setSessionPosteMode('personnel')}
              className={`flex items-center gap-2 rounded-md border px-2.5 py-2 text-left text-xs ${
                sessionPosteMode === 'personnel'
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-800 dark:border-indigo-400 dark:bg-indigo-950/60 dark:text-indigo-200'
                  : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-400'
              }`}
            >
              <HardDrive className="h-4 w-4 shrink-0" />
              <span><strong>Poste personnel</strong><br />Carnet local</span>
            </button>
          </div>

          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Verrouillage automatique après inactivité (purge de la clé en RAM)
            <select
              value={vault.parametres.delaiVerrouillageMin}
              onChange={(e) => {
                const delai = Number(e.target.value) as 5 | 10 | 15;
                updateVault((curr) => ({
                  ...curr,
                  parametres: { ...curr.parametres, delaiVerrouillageMin: delai },
                }));
              }}
              className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
            >
              <option value={5}>5 minutes</option>
              <option value={10}>10 minutes</option>
              <option value={15}>15 minutes</option>
            </select>
          </label>

          <form onSubmit={(e) => void handleSavePin(e)} className="flex items-end gap-2 pt-1">
            <label className="flex-1 text-xs font-medium text-slate-600 dark:text-slate-400">
              Configurer / changer le NIP (4 à 6 chiffres)
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                placeholder="Ex. 4820"
                className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
            <button type="submit" className="h-8 rounded-md bg-indigo-600 px-3 text-xs font-medium text-white hover:bg-indigo-700">
              Enregistrer NIP
            </button>
          </form>
        </div>

        {/* Changement de phrase de passe */}
        <form
          onSubmit={(e) => void handleChangePassphrase(e)}
          className="space-y-3 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
        >
          <h3 className="flex items-center gap-1.5 text-sm font-semibold">
            <KeyRound className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            Changer la phrase de passe du carnet
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Re-chiffre intégralement votre carnet en AES-256-GCM (PBKDF2 310 000 itérations, sel et IV neufs).
          </p>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Nouvelle phrase de passe (min. 8 caractères)
            <input type="password" required value={newPass} onChange={(e) => setNewPass(e.target.value)} className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
          </label>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Confirmer la nouvelle phrase de passe
            <input type="password" required value={confirmPass} onChange={(e) => setConfirmPass(e.target.value)} className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950" />
          </label>
          <button type="submit" disabled={busyPass} className="h-8 rounded-md bg-indigo-600 px-3 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50">
            {busyPass ? 'Re-chiffrement…' : 'Changer et enregistrer .ortholock'}
          </button>
        </form>
      </div>

      <AnnualArchiveSection />
    </div>
  );
}
