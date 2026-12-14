import { useState, type FormEvent } from 'react';
import { Archive, ShieldAlert, Trash2 } from 'lucide-react';
import { encryptVaultWithPassphrase } from '../../crypto/vaultCrypto';
import { saveOrtholockFile } from '../../crypto/fileAccess';
import { getStudentDisplayName, todayIsoDate } from '../../services/sessionSelectors';
import { useVaultStore } from '../../store/useVaultStore';

/**
 * Archivage annuel manuel et suppression avec double confirmation explicite
 * (Règle BAnQ 07-0800 : zéro purge automatique).
 */
export function AnnualArchiveSection() {
  const vault = useVaultStore((s) => s.vault);
  const discreetMode = useVaultStore((s) => s.discreetMode);
  const updateVault = useVaultStore((s) => s.updateVault);
  const showToast = useVaultStore((s) => s.showToast);

  const [archivePass, setArchivePass] = useState('');
  const [markAllArchived, setMarkAllArchived] = useState(false);
  const [busyArchive, setBusyArchive] = useState(false);

  const [deleteEleveId, setDeleteEleveId] = useState('');
  const [confirmCheck, setConfirmCheck] = useState(false);
  const [confirmWord, setConfirmWord] = useState('');

  if (!vault) return null;

  const archivedStudents = vault.eleves.filter((e) => e.statutArchive);
  const targetDeleteId = deleteEleveId || archivedStudents[0]?.id || '';

  const handleManualArchive = async (e: FormEvent) => {
    e.preventDefault();
    if (archivePass.length < 8) {
      showToast('Saisissez une phrase de passe d’au moins 8 caractères pour l’archive.', 'warning');
      return;
    }
    setBusyArchive(true);
    try {
      const { serialized } = await encryptVaultWithPassphrase(vault, archivePass);
      const name = `archive-carnet-ortho-${todayIsoDate()}.ortholock`;
      await saveOrtholockFile(serialized, name);
      if (markAllArchived) {
        updateVault((curr) => ({
          ...curr,
          eleves: curr.eleves.map((el) => ({ ...el, statutArchive: true })),
        }));
      }
      setArchivePass('');
      showToast(`Archive annuelle chiffrée créée (${name}).`, 'success');
    } catch (err) {
      if (err instanceof Error && err.message !== 'Sauvegarde annulée.') {
        showToast(err.message, 'error');
      }
    } finally {
      setBusyArchive(false);
    }
  };

  const handlePermanentDelete = (e: FormEvent) => {
    e.preventDefault();
    if (!targetDeleteId || !confirmCheck || confirmWord.trim() !== 'SUPPRIMER') return;

    updateVault((curr) => ({
      ...curr,
      eleves: curr.eleves.filter((el) => el.id !== targetDeleteId),
      historiquesPaliers: curr.historiquesPaliers.filter((h) => h.eleveId !== targetDeleteId),
      inscriptions: curr.inscriptions.filter((i) => i.eleveId !== targetDeleteId),
      participations: curr.participations.filter((p) => p.eleveId !== targetDeleteId),
      mesuresEleves: curr.mesuresEleves.filter((m) => m.eleveId !== targetDeleteId),
      objectifsMonitorage: curr.objectifsMonitorage.filter((o) => o.eleveId !== targetDeleteId),
      instantanesHabiletes: curr.instantanesHabiletes.filter((s) => s.eleveId !== targetDeleteId),
      bilansSyntheses: curr.bilansSyntheses.filter((b) => b.eleveId !== targetDeleteId),
      journalCollaboration: curr.journalCollaboration.filter((j) => j.eleveId !== targetDeleteId),
    }));
    setDeleteEleveId('');
    setConfirmCheck(false);
    setConfirmWord('');
    showToast('Dossier archivé supprimé définitivement après double confirmation.', 'warning');
  };

  return (
    <div className="space-y-4">
      {/* Archivage annuel manuel BAnQ 07-0800 */}
      <form
        onSubmit={(e) => void handleManualArchive(e)}
        className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
      >
        <h3 className="flex items-center gap-1.5 text-sm font-semibold">
          <Archive className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          Archivage annuel manuel (BAnQ règle 07-0800 — zéro purge automatique)
        </h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Carnet Ortho ne supprime jamais automatiquement vos dossiers. Créez une archive chiffrée datée en fin d’année selon le calendrier de conservation de votre CSS.
        </p>

        <div className="mt-3 flex flex-wrap items-end gap-2">
          <label className="min-w-[220px] flex-1 text-xs font-medium text-slate-600 dark:text-slate-400">
            Phrase de passe de l’archive (min. 8 car.)
            <input
              type="password"
              required
              value={archivePass}
              onChange={(e) => setArchivePass(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-950"
            />
          </label>
          <button
            type="submit"
            disabled={busyArchive}
            className="h-8 rounded-md bg-indigo-600 px-3 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {busyArchive ? 'Chiffrement…' : 'Exporter l’archive annuelle'}
          </button>
        </div>

        <label className="mt-2.5 flex cursor-pointer items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
          <input
            type="checkbox"
            checked={markAllArchived}
            onChange={(e) => setMarkAllArchived(e.target.checked)}
            className="rounded border-slate-300 text-indigo-600"
          />
          Basculer également tous les élèves actifs au statut « Archivé » après export
        </label>
      </form>

      {/* Suppression définitive avec double confirmation explicite */}
      <form
        onSubmit={handlePermanentDelete}
        className="rounded-lg border border-rose-200 bg-rose-50/40 p-4 dark:border-rose-900 dark:bg-rose-950/20"
      >
        <h3 className="flex items-center gap-1.5 text-sm font-semibold text-rose-900 dark:text-rose-200">
          <ShieldAlert className="h-4 w-4 text-rose-600 dark:text-rose-400" />
          Suppression définitive d’un dossier archivé (double confirmation)
        </h3>
        {archivedStudents.length === 0 ? (
          <p className="mt-1 text-xs text-rose-800/80 dark:text-rose-300/80">
            Aucun dossier archivé. Archivez d’abord manuellement un élève depuis sa fiche avant toute suppression définitive.
          </p>
        ) : (
          <div className="mt-3 space-y-2.5">
            <select
              value={targetDeleteId}
              onChange={(e) => setDeleteEleveId(e.target.value)}
              className="w-full rounded border border-rose-200 bg-white px-2.5 py-1.5 text-xs dark:border-rose-900 dark:bg-slate-950"
            >
              {archivedStudents.map((el) => (
                <option key={el.id} value={el.id}>
                  {getStudentDisplayName(el, discreetMode)} ({el.codeDiscret})
                </option>
              ))}
            </select>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-rose-900 dark:text-rose-200">
              <input
                type="checkbox"
                checked={confirmCheck}
                onChange={(e) => setConfirmCheck(e.target.checked)}
                className="rounded border-rose-400 text-rose-600"
              />
              Je confirme que le délai de conservation de mon CSS (BAnQ 07-0800) est expiré et que cette suppression est irréversible.
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={confirmWord}
                onChange={(e) => setConfirmWord(e.target.value)}
                placeholder="Taper SUPPRIMER pour confirmer"
                className="min-w-[200px] flex-1 rounded border border-rose-200 bg-white px-2.5 py-1.5 font-mono text-xs dark:border-rose-900 dark:bg-slate-950"
              />
              <button
                type="submit"
                disabled={!confirmCheck || confirmWord.trim() !== 'SUPPRIMER'}
                className="inline-flex h-8 items-center gap-1 rounded-md bg-rose-700 px-3 text-xs font-medium text-white hover:bg-rose-800 disabled:opacity-40"
              >
                <Trash2 className="h-3.5 w-3.5" /> Supprimer définitivement
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
