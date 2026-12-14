import { useEffect, useMemo, useState } from 'react';
import { FilePlus2 } from 'lucide-react';
import type { BilanSynthese, TypeBilan } from '../../types/schema';
import {
  collectBilanShareableText,
  prefillBilanDraft,
  TYPE_BILAN_LABELS,
} from '../../services/bilanExports';
import { formatDateFrCa, getStudentDisplayName } from '../../services/sessionSelectors';
import { useNavContextStore } from '../../store/useNavContextStore';
import { useVaultStore } from '../../store/useVaultStore';
import { detectThirdPartyNames } from '../../utils/antiTiers';
import { BilanEditorPanel } from './BilanEditorPanel';
import { ExportConfirmModal } from './ExportConfirmModal';

const BILAN_TYPES = Object.entries(TYPE_BILAN_LABELS) as Array<[TypeBilan, string]>;

export function BilansTab() {
  const vault = useVaultStore((s) => s.vault);
  const selectedEcoleId = useVaultStore((s) => s.selectedEcoleId);
  const discreetMode = useVaultStore((s) => s.discreetMode);
  const updateVault = useVaultStore((s) => s.updateVault);
  const showToast = useVaultStore((s) => s.showToast);

  const launchRequest = useNavContextStore((s) => s.bilanLaunchRequest);
  const consumeLaunch = useNavContextStore((s) => s.consumeBilanLaunchRequest);

  const [selectedBilanId, setSelectedBilanId] = useState('');
  const [newEleveId, setNewEleveId] = useState('');
  const [newType, setNewType] = useState<TypeBilan>('fin_vague');
  const [exportMode, setExportMode] = useState<'spi' | 'print' | null>(null);

  const schoolEleves = useMemo(
    () =>
      (vault?.eleves ?? []).filter(
        (e) => !e.statutArchive && (selectedEcoleId === 'toutes' || e.ecoleId === selectedEcoleId),
      ),
    [vault?.eleves, selectedEcoleId],
  );

  const visibleBilans = useMemo(() => {
    if (!vault) return [];
    const allowedIds = new Set(schoolEleves.map((e) => e.id));
    return vault.bilansSyntheses
      .filter((b) => allowedIds.has(b.eleveId))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [vault, schoolEleves]);

  useEffect(() => {
    if (!vault || !launchRequest) return;
    if (launchRequest.bilanId) {
      setSelectedBilanId(launchRequest.bilanId);
    } else {
      const created = prefillBilanDraft(vault, launchRequest.eleveId, launchRequest.type ?? 'fin_vague');
      updateVault((curr) => ({ ...curr, bilansSyntheses: [created, ...curr.bilansSyntheses] }));
      setSelectedBilanId(created.id);
      showToast('Bilan pré-rempli automatiquement (dose réelle + Portrait d’habiletés).', 'success');
    }
    consumeLaunch();
  }, [launchRequest, vault]);

  const activeBilan = visibleBilans.find((b) => b.id === selectedBilanId) ?? visibleBilans[0] ?? null;
  const activeEleve = activeBilan ? vault?.eleves.find((e) => e.id === activeBilan.eleveId) ?? null : null;

  const antiTiersMatches = useMemo(() => {
    if (!activeBilan || !vault) return [];
    return detectThirdPartyNames(collectBilanShareableText(activeBilan), activeBilan.eleveId, vault.eleves);
  }, [activeBilan, vault]);

  if (!vault) return null;

  const eleveById = new Map(vault.eleves.map((e) => [e.id, e]));

  const handleCreateBilan = () => {
    const targetEleveId = newEleveId || schoolEleves[0]?.id;
    if (!targetEleveId) return;
    const draft = prefillBilanDraft(vault, targetEleveId, newType);
    updateVault((curr) => ({ ...curr, bilansSyntheses: [draft, ...curr.bilansSyntheses] }));
    setSelectedBilanId(draft.id);
    showToast(`${TYPE_BILAN_LABELS[newType]} pré-rempli avec la dose réelle.`, 'success');
  };

  const patchActive = (patch: Partial<BilanSynthese>) => {
    if (!activeBilan) return;
    updateVault((curr) => ({
      ...curr,
      bilansSyntheses: curr.bilansSyntheses.map((b) => (b.id === activeBilan.id ? { ...b, ...patch } : b)),
    }));
  };

  const handleDeleteBilan = (id: string) => {
    updateVault((curr) => ({
      ...curr,
      bilansSyntheses: curr.bilansSyntheses.filter((b) => b.id !== id),
    }));
    showToast('Document supprimé.', 'info');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/40 p-3 dark:border-emerald-900 dark:bg-emerald-950/20">
        <select
          aria-label="Élève pour le nouveau bilan"
          value={newEleveId || schoolEleves[0]?.id || ''}
          onChange={(e) => setNewEleveId(e.target.value)}
          className="h-8 min-w-[160px] rounded border border-slate-300 bg-white px-2 text-xs dark:border-slate-700 dark:bg-slate-900"
        >
          {schoolEleves.map((el) => (
            <option key={el.id} value={el.id}>{getStudentDisplayName(el, discreetMode)}</option>
          ))}
        </select>
        <select
          aria-label="Type de gabarit"
          value={newType}
          onChange={(e) => setNewType(e.target.value as TypeBilan)}
          className="h-8 flex-1 min-w-[220px] rounded border border-slate-300 bg-white px-2 text-xs dark:border-slate-700 dark:bg-slate-900"
        >
          {BILAN_TYPES.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
        </select>
        <button
          type="button"
          onClick={handleCreateBilan}
          disabled={schoolEleves.length === 0}
          className="inline-flex h-8 items-center gap-1.5 rounded-md bg-emerald-700 px-3 text-xs font-medium text-white hover:bg-emerald-800 disabled:opacity-50"
        >
          <FilePlus2 className="h-3.5 w-3.5" /> Créer & pré-remplir
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-1.5 lg:col-span-4">
          <h3 className="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">
            Documents ({visibleBilans.length})
          </h3>
          {visibleBilans.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-300 bg-white p-4 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900">
              Aucun document pour cette école. Créez un bilan, un avis techno ou une fiche titulaire ci-dessus.
            </p>
          ) : (
            visibleBilans.map((b) => {
              const el = eleveById.get(b.eleveId);
              const selected = activeBilan?.id === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSelectedBilanId(b.id)}
                  className={`flex w-full flex-col rounded-lg border p-2.5 text-left transition ${
                    selected
                      ? 'border-emerald-600 bg-emerald-50/70 dark:border-emerald-500 dark:bg-emerald-950/40'
                      : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {el ? getStudentDisplayName(el, discreetMode) : b.eleveId}
                    </span>
                    <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${b.statut === 'finalise' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'}`}>
                      {b.statut === 'finalise' ? 'Finalisé' : 'Brouillon'}
                    </span>
                  </div>
                  <span className="mt-0.5 truncate text-[11px] text-slate-600 dark:text-slate-400">
                    {TYPE_BILAN_LABELS[b.type]}
                  </span>
                  <span className="mt-0.5 font-mono text-[10px] text-slate-400">{formatDateFrCa(b.date)}</span>
                </button>
              );
            })
          )}
        </div>

        <div className="lg:col-span-8">
          {!activeBilan || !activeEleve ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900">
              Sélectionnez ou créez un document pour l’éditer et l’exporter.
            </div>
          ) : (
            <BilanEditorPanel
              bilan={activeBilan}
              eleve={activeEleve}
              discreetMode={discreetMode}
              antiTiersMatches={antiTiersMatches}
              onPatch={patchActive}
              onExportMode={setExportMode}
              onDelete={handleDeleteBilan}
            />
          )}
        </div>
      </div>

      <ExportConfirmModal
        mode={exportMode}
        bilan={activeBilan}
        eleve={activeEleve}
        vault={vault}
        discreetMode={discreetMode}
        onClose={() => setExportMode(null)}
        onCopied={() => showToast('Contribution SPI copiée dans le presse-papiers.', 'success')}
      />
    </div>
  );
}
