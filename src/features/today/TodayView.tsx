import { useMemo, useState } from 'react';
import { CalendarDays, ChevronDown, ChevronRight, Plus } from 'lucide-react';
import type { DispositifIntervention } from '../../types/schema';
import { computeTodayAlerts } from '../../services/doseAndAlerts';
import {
  buildCancelledSession,
  formatLongTodayFrCa,
  getDefaultCycleDay,
  getDispositifActiveStudents,
  getDispositifLastNextStep,
  getPlannedTodayDispositifs,
  todayIsoDate,
  type CancelMotifId,
} from '../../services/sessionSelectors';
import { useVaultStore } from '../../store/useVaultStore';
import { TodayAlertsPanel } from './TodayAlertsPanel';
import { TodaySessionCard } from './TodaySessionCard';

export function TodayView() {
  const vault = useVaultStore((s) => s.vault);
  const selectedEcoleId = useVaultStore((s) => s.selectedEcoleId);
  const discreetMode = useVaultStore((s) => s.discreetMode);
  const openHotSession = useVaultStore((s) => s.openHotSession);
  const openQuickProbe = useVaultStore((s) => s.openQuickProbe);
  const setActiveView = useVaultStore((s) => s.setActiveView);
  const setSelectedEleveId = useVaultStore((s) => s.setSelectedEleveId);
  const updateVault = useVaultStore((s) => s.updateVault);
  const showToast = useVaultStore((s) => s.showToast);

  const maxCycleDays = useMemo(() => {
    if (!vault) return 5;
    if (selectedEcoleId !== 'toutes') {
      return vault.ecoles.find((e) => e.id === selectedEcoleId)?.cycleHoraireJours ?? 5;
    }
    return Math.max(...vault.ecoles.map((e) => e.cycleHoraireJours), 5) as 5 | 9 | 10;
  }, [vault, selectedEcoleId]);

  const [cycleDay, setCycleDay] = useState<number>(() => getDefaultCycleDay(5));
  const [showOthers, setShowOthers] = useState(false);

  const alerts = useMemo(
    () => (vault ? computeTodayAlerts(vault, selectedEcoleId) : null),
    [vault, selectedEcoleId],
  );

  const planned = useMemo(
    () => (vault ? getPlannedTodayDispositifs(vault, selectedEcoleId, cycleDay) : []),
    [vault, selectedEcoleId, cycleDay],
  );

  const otherActiveDispositifs = useMemo(() => {
    if (!vault) return [];
    const plannedIds = new Set(planned.map((p) => p.dispositif.id));
    const activeWaveIds = new Set(vault.vagues.filter((v) => v.statut === 'en_cours').map((v) => v.id));
    return vault.dispositifs.filter(
      (d) =>
        !plannedIds.has(d.id) &&
        (selectedEcoleId === 'toutes' || d.ecoleId === selectedEcoleId) &&
        (activeWaveIds.size === 0 || activeWaveIds.has(d.vagueId)),
    );
  }, [vault, planned, selectedEcoleId]);

  if (!vault || !alerts) return null;

  const today = todayIsoDate();
  const ecoleById = new Map(vault.ecoles.map((e) => [e.id, e]));

  const handleCancelToday = (dispositif: DispositifIntervention, motifId: CancelMotifId) => {
    const cancelled = buildCancelledSession(dispositif, vault.seances, motifId, today);
    updateVault((curr) => ({
      ...curr,
      seances: [...curr.seances, cancelled],
    }));
    showToast(
      `Séance non tenue (${cancelled.motifAnnulation}) — prochaine étape reportée automatiquement.`,
      'warning',
    );
  };

  return (
    <section className="space-y-5">
      {/* En-tête Aujourd'hui + sélecteur Jour du cycle */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">Aujourd’hui</h1>
          <p className="text-xs capitalize text-slate-500 dark:text-slate-400">
            {formatLongTodayFrCa()}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
            <CalendarDays className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Horaire :</span>
            <select
              aria-label="Jour du cycle horaire"
              value={Math.min(cycleDay, maxCycleDays)}
              onChange={(e) => setCycleDay(Number(e.target.value))}
              className="bg-transparent font-mono font-semibold text-slate-900 focus:outline-none dark:text-slate-100"
            >
              {Array.from({ length: maxCycleDays }, (_, i) => i + 1).map((day) => (
                <option key={day} value={day} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
                  Jour {day}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={() => openHotSession(null)}
            className="inline-flex h-8 items-center gap-1 rounded-md bg-indigo-600 px-3 text-xs font-medium text-white hover:bg-indigo-700 lg:hidden"
          >
            <Plus className="h-3.5 w-3.5" />
            Séance
          </button>
        </div>
      </div>

      {/* Section 1 : Séances planifiées du jour */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Séances planifiées du jour ({planned.length})
          </h2>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            1 clic : Mode « À chaud » · 2 clics : Séance non tenue
          </span>
        </div>

        {planned.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-white p-4 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
            Aucune plage prévue au Jour {Math.min(cycleDay, maxCycleDays)} pour cette école. Changez le jour du cycle ci-dessus ou consignez une séance hors horaire ci-dessous.
          </div>
        ) : (
          <div className="space-y-2.5">
            {planned.map(({ dispositif, heureDebut, jourCycle, todaySession }) => (
              <TodaySessionCard
                key={dispositif.id}
                dispositif={dispositif}
                ecoleNom={
                  selectedEcoleId === 'toutes' ? ecoleById.get(dispositif.ecoleId)?.nom : undefined
                }
                heureDebut={heureDebut}
                jourCycle={jourCycle}
                eleves={getDispositifActiveStudents(dispositif.id, vault.inscriptions, vault.eleves)}
                previousNextStep={getDispositifLastNextStep(dispositif.id, vault.seances)}
                todaySession={todaySession}
                discreetMode={discreetMode}
                onOpenHotSession={(id) => openHotSession(id)}
                onCancelToday={handleCancelToday}
              />
            ))}
          </div>
        )}

        {/* Autres dispositifs actifs (saisie hors plage prévue) */}
        {otherActiveDispositifs.length > 0 && (
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowOthers((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
            >
              {showOthers ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
              Autres dispositifs actifs ({otherActiveDispositifs.length})
            </button>
            {showOthers && (
              <div className="mt-2 space-y-2">
                {otherActiveDispositifs.map((dispositif) => {
                  const todaySession = vault.seances
                    .filter((s) => s.dispositifId === dispositif.id && s.date === today)
                    .at(-1);
                  return (
                    <TodaySessionCard
                      key={dispositif.id}
                      dispositif={dispositif}
                      ecoleNom={
                        selectedEcoleId === 'toutes'
                          ? ecoleById.get(dispositif.ecoleId)?.nom
                          : undefined
                      }
                      eleves={getDispositifActiveStudents(
                        dispositif.id,
                        vault.inscriptions,
                        vault.eleves,
                      )}
                      previousNextStep={getDispositifLastNextStep(dispositif.id, vault.seances)}
                      todaySession={todaySession}
                      discreetMode={discreetMode}
                      onOpenHotSession={(id) => openHotSession(id)}
                      onCancelToday={handleCancelToday}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Section 2 : 4 alertes opérationnelles conditionnelles */}
      <div className="space-y-2.5">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Alertes opérationnelles
        </h2>
        <TodayAlertsPanel
          alerts={alerts}
          discreetMode={discreetMode}
          onOpenProbeForStudent={(eleveId) => openQuickProbe({ eleveId })}
          onOpenStudent={(eleveId) => {
            setSelectedEleveId(eleveId);
            setActiveView('eleves');
          }}
          onOpenBilans={() => setActiveView('bilans')}
        />
      </div>
    </section>
  );
}
