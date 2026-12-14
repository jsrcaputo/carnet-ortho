import { useMemo, useState } from 'react';
import { Archive, CheckCircle2, Layers, Plus } from 'lucide-react';
import type { DispositifIntervention, VagueIntervention } from '../../types/schema';
import { computeDispositifDose } from '../../services/doseAndAlerts';
import { formatDateFrCa, getDispositifActiveStudents } from '../../services/sessionSelectors';
import { useVaultStore } from '../../store/useVaultStore';
import { DispositifCard } from './DispositifCard';
import { DispositifFormModal } from './DispositifFormModal';
import { InscriptionsModal } from './InscriptionsModal';
import { WaveFormModal } from './WaveFormModal';

export function WavesView() {
  const vault = useVaultStore((s) => s.vault);
  const selectedEcoleId = useVaultStore((s) => s.selectedEcoleId);
  const discreetMode = useVaultStore((s) => s.discreetMode);
  const openHotSession = useVaultStore((s) => s.openHotSession);
  const updateVault = useVaultStore((s) => s.updateVault);
  const showToast = useVaultStore((s) => s.showToast);

  const [selectedVagueId, setSelectedVagueId] = useState<string>('');
  const [waveModalOpen, setWaveModalOpen] = useState(false);
  const [dispModalOpen, setDispModalOpen] = useState(false);
  const [editingDispositif, setEditingDispositif] = useState<DispositifIntervention | null>(null);
  const [managingInsDispositif, setManagingInsDispositif] =
    useState<DispositifIntervention | null>(null);

  const visibleVagues = useMemo(() => {
    if (!vault) return [];
    if (selectedEcoleId === 'toutes') return vault.vagues;
    const waveIdsWithSchoolDisp = new Set(
      vault.dispositifs.filter((d) => d.ecoleId === selectedEcoleId).map((d) => d.vagueId),
    );
    return vault.vagues.filter(
      (v) => v.ecoleId === selectedEcoleId || waveIdsWithSchoolDisp.has(v.id),
    );
  }, [vault, selectedEcoleId]);

  if (!vault) return null;

  const isContinuous = vault.parametres.modeOrganisation === 'continu_retrait';
  const cycleLabel = vault.parametres.libelleCycle;
  const pageTitle = isContinuous ? 'Suivis & Groupes' : 'Vagues & Groupes';

  const activeWave: VagueIntervention | undefined =
    visibleVagues.find((v) => v.id === selectedVagueId) ??
    visibleVagues.find((v) => v.statut === 'en_cours') ??
    visibleVagues[0];

  const visibleDispositifs = vault.dispositifs.filter((d) => {
    const matchSchool = selectedEcoleId === 'toutes' || d.ecoleId === selectedEcoleId;
    if (!matchSchool) return false;
    if (isContinuous || !activeWave) return true;
    return d.vagueId === activeWave.id;
  });

  const ecoleById = new Map(vault.ecoles.map((e) => [e.id, e]));
  const cibleById = new Map(vault.cibles.map((c) => [c.id, c]));

  const handleCloseWave = (vague: VagueIntervention) => {
    updateVault((curr) => ({
      ...curr,
      vagues: curr.vagues.map((v) => (v.id === vague.id ? { ...v, statut: 'cloturee' } : v)),
    }));
    showToast(`${cycleLabel} « ${vague.nom} » clôturé(e).`, 'info');
  };

  const handleOpenCreateDispositif = () => {
    // En mode continu sans vague existante, crée une vague annuelle unifiée automatiquement
    if (!activeWave && vault.vagues.length === 0) {
      const annee = vault.anneesScolaires[0];
      const autoWave: VagueIntervention = {
        id: `vag-${crypto.randomUUID().slice(0, 8)}`,
        ecoleId:
          selectedEcoleId !== 'toutes' ? selectedEcoleId : (vault.ecoles[0]?.id ?? ''),
        anneeId: annee?.id ?? '2026-2027',
        nom: `Suivi annuel ${annee?.libelle ?? '2026-2027'}`,
        dateDebut: annee?.etapes[0]?.dateDebut ?? '2026-09-01',
        dateFin: annee?.etapes[2]?.dateFin ?? '2027-06-23',
        dureeSemaines: 36,
        statut: 'en_cours',
      };
      updateVault((curr) => ({ ...curr, vagues: [autoWave, ...curr.vagues] }));
      setSelectedVagueId(autoWave.id);
    }
    setEditingDispositif(null);
    setDispModalOpen(true);
  };

  return (
    <section className="space-y-4">
      {/* En-tête */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">{pageTitle}</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {isContinuous
              ? 'Organisation continue des sous-groupes, suivis individuels et coenseignements.'
              : `Pilotage des ${cycleLabel.toLowerCase()}s d’intervention, dispositifs et doses réelles.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isContinuous && (
            <button
              type="button"
              onClick={() => setWaveModalOpen(true)}
              className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Layers className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              Nouveau {cycleLabel.toLowerCase()}
            </button>
          )}
          <button
            type="button"
            onClick={handleOpenCreateDispositif}
            className="inline-flex h-8 items-center gap-1 rounded-md bg-indigo-600 px-3 text-xs font-medium text-white hover:bg-indigo-700"
          >
            <Plus className="h-3.5 w-3.5" />
            Nouveau dispositif
          </button>
        </div>
      </div>

      {/* Sélecteur de vague/bloc (mode RàI ou hybride) */}
      {!isContinuous && visibleVagues.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center gap-1.5">
            {visibleVagues.map((v) => {
              const isSelected = activeWave?.id === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVagueId(v.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-950/60 dark:text-indigo-300'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'
                  }`}
                >
                  <span>{v.nom}</span>
                  <span className="font-mono text-[10px] opacity-75">
                    {v.statut === 'en_cours'
                      ? 'En cours'
                      : v.statut === 'cloturee'
                        ? 'Clôturée'
                        : 'Planifiée'}
                  </span>
                </button>
              );
            })}
          </div>

          {activeWave && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono text-[11px] tabular-nums">
                {formatDateFrCa(activeWave.dateDebut)} → {formatDateFrCa(activeWave.dateFin)} ({activeWave.dureeSemaines} sem.)
              </span>
              {activeWave.statut === 'en_cours' ? (
                <button
                  type="button"
                  onClick={() => handleCloseWave(activeWave)}
                  className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-600 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-800 dark:border-slate-700 dark:text-slate-300"
                >
                  <Archive className="h-3 w-3" />
                  Clôturer
                </button>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {activeWave.statut === 'cloturee' ? 'Clôturée' : 'Planifiée'}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Grille des dispositifs */}
      {visibleDispositifs.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
          Aucun dispositif dans cette sélection. Cliquez sur <strong>Nouveau dispositif</strong> pour créer un sous-groupe, un suivi individuel ou un coenseignement.
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {visibleDispositifs.map((disp) => {
            const wave = vault.vagues.find((v) => v.id === disp.vagueId);
            const eleves = getDispositifActiveStudents(disp.id, vault.inscriptions, vault.eleves);
            const cibles = disp.ciblesIds
              .map((id) => cibleById.get(id))
              .filter((c): c is NonNullable<typeof c> => Boolean(c));
            const dose = computeDispositifDose(disp, wave, vault.seances, vault.participations);

            return (
              <DispositifCard
                key={disp.id}
                dispositif={disp}
                ecoleNom={selectedEcoleId === 'toutes' ? ecoleById.get(disp.ecoleId)?.nom : undefined}
                eleves={eleves}
                cibles={cibles}
                dose={dose}
                discreetMode={discreetMode}
                onStartSession={(id) => openHotSession(id)}
                onEdit={(d) => {
                  setEditingDispositif(d);
                  setDispModalOpen(true);
                }}
                onManageStudents={(d) => setManagingInsDispositif(d)}
              />
            );
          })}
        </div>
      )}

      <WaveFormModal
        open={waveModalOpen}
        onClose={() => setWaveModalOpen(false)}
        onCreated={(id) => setSelectedVagueId(id)}
      />

      <DispositifFormModal
        open={dispModalOpen}
        editing={editingDispositif}
        defaultVagueId={activeWave?.id ?? vault.vagues[0]?.id ?? ''}
        onClose={() => {
          setDispModalOpen(false);
          setEditingDispositif(null);
        }}
      />

      <InscriptionsModal
        dispositif={managingInsDispositif}
        onClose={() => setManagingInsDispositif(null)}
      />
    </section>
  );
}
