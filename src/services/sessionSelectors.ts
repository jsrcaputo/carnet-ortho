import type {
  DispositifIntervention,
  Eleve,
  InscriptionDispositif,
  ParticipationSeance,
  Seance,
  StatutSeance,
  VaultPayload,
} from '../types/schema';

export type CancelMotifId = 'sortie' | 'pedago' | 'absence_ortho' | 'imprevu';

export const CANCEL_MOTIFS: Array<{
  id: CancelMotifId;
  label: string;
  statut: Exclude<StatutSeance, 'tenue'>;
}> = [
  { id: 'sortie', label: 'Sortie / Activité', statut: 'annulee_ecole' },
  { id: 'pedago', label: 'Pédago / Congé', statut: 'conge_pedago' },
  { id: 'absence_ortho', label: 'Absence ortho', statut: 'annulee_ortho' },
  { id: 'imprevu', label: 'Imprévu', statut: 'annulee_ecole' },
];

export const VERDICT_SORTIE_LABELS: Record<
  NonNullable<InscriptionDispositif['verdictSortie']>,
  string
> = {
  objectif_atteint_P1: 'Objectif atteint — Retour Palier 1',
  maintien_P2: 'Maintien Palier 2',
  intensification_P3: 'Intensification Palier 3',
  changement_groupe: 'Changement de groupe',
  depart_ecole: 'Départ de l’école',
};

export function todayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDateFrCa(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  const year = parts[0] ?? 2026;
  const month = (parts[1] ?? 1) - 1;
  const day = parts[2] ?? 1;
  const date = new Date(year, month, day);
  return new Intl.DateTimeFormat('fr-CA', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatLongTodayFrCa(): string {
  return new Intl.DateTimeFormat('fr-CA', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());
}

export function daysBetweenIso(fromIso: string, toIso: string): number {
  const from = new Date(`${fromIso}T12:00:00`).getTime();
  const to = new Date(`${toIso}T12:00:00`).getTime();
  return Math.round((to - from) / (1000 * 60 * 60 * 24));
}

export function getStudentDisplayName(eleve: Eleve, discreetMode: boolean): string {
  return discreetMode ? eleve.codeDiscret : `${eleve.prenom} ${eleve.nom}`;
}

/** Retourne la prochaine étape la plus récente pour assurer la continuité après tenue ou annulation */
export function getDispositifLastNextStep(
  dispositifId: string,
  seances: Seance[],
): string {
  const matching = seances
    .filter((s) => s.dispositifId === dispositifId && s.prochaineEtape.trim().length > 0)
    .sort((a, b) => (a.date === b.date ? 0 : b.date.localeCompare(a.date)));
  return matching[0]?.prochaineEtape ?? '';
}

export function getDispositifActiveStudents(
  dispositifId: string,
  inscriptions: InscriptionDispositif[],
  eleves: Eleve[],
): Eleve[] {
  const activeIds = new Set(
    inscriptions
      .filter((ins) => ins.dispositifId === dispositifId && ins.dateSortie === null)
      .map((ins) => ins.eleveId),
  );
  return eleves.filter((e) => !e.statutArchive && activeIds.has(e.id));
}

export function getDefaultCycleDay(cycleJours: 5 | 9 | 10): number {
  const dayOfWeek = new Date().getDay(); // 0 = dim, 1 = lun .. 5 = ven
  if (dayOfWeek >= 1 && dayOfWeek <= 5) {
    return ((dayOfWeek - 1) % cycleJours) + 1;
  }
  return 1;
}

export function getModaliteLabel(modalite: DispositifIntervention['typeModalite']): string {
  switch (modalite) {
    case 'sous_groupe':
      return 'Sous-groupe';
    case 'individuel':
      return 'Individuel';
    case 'coenseignement':
      return 'Coenseignement';
  }
}

/**
 * Crée une séance annulée en reportant automatiquement la prochaine étape précédente
 * afin de préserver la continuité pédagogique et l'exactitude de la dose réelle.
 */
export function buildCancelledSession(
  dispositif: DispositifIntervention,
  seances: Seance[],
  motifId: CancelMotifId,
  date: string = todayIsoDate(),
): Seance {
  const motif = CANCEL_MOTIFS.find((m) => m.id === motifId) ?? CANCEL_MOTIFS[0]!;
  const reportedStep = getDispositifLastNextStep(dispositif.id, seances);

  return {
    id: `sea-${crypto.randomUUID().slice(0, 8)}`,
    dispositifId: dispositif.id,
    date,
    dureeReelleMin: 0,
    statut: motif.statut,
    motifAnnulation: motif.label,
    ciblesIds: [...dispositif.ciblesIds],
    prochaineEtape: reportedStep,
  };
}

/**
 * Projection individuelle d'une séance de sous-groupe sans jamais exposer les noms des pairs.
 * Utilisée pour garantir l'éclatement strict des micro-notes Zone Bleue par élève.
 */
export function getStudentSessionTimeline(
  eleveId: string,
  seances: Seance[],
  participations: ParticipationSeance[],
): Array<{ seance: Seance; participation: ParticipationSeance }> {
  const seanceById = new Map(seances.map((s) => [s.id, s]));
  return participations
    .filter((p) => p.eleveId === eleveId)
    .flatMap((participation) => {
      const seance = seanceById.get(participation.seanceId);
      return seance ? [{ seance, participation }] : [];
    })
    .sort((a, b) => b.seance.date.localeCompare(a.seance.date));
}

export function getPlannedTodayDispositifs(
  vault: VaultPayload,
  selectedEcoleId: string | 'toutes',
  cycleDayOverride?: number,
): Array<{
  dispositif: DispositifIntervention;
  heureDebut: string;
  jourCycle: number;
  todaySession?: Seance;
}> {
  const today = todayIsoDate();
  const activeWaveIds = new Set(
    vault.vagues.filter((v) => v.statut === 'en_cours').map((v) => v.id),
  );
  const ecoleById = new Map(vault.ecoles.map((e) => [e.id, e]));

  const planned: Array<{
    dispositif: DispositifIntervention;
    heureDebut: string;
    jourCycle: number;
    todaySession?: Seance;
  }> = [];

  for (const disp of vault.dispositifs) {
    if (selectedEcoleId !== 'toutes' && disp.ecoleId !== selectedEcoleId) continue;
    if (activeWaveIds.size > 0 && !activeWaveIds.has(disp.vagueId)) continue;

    const ecole = ecoleById.get(disp.ecoleId);
    const cycleMax = ecole?.cycleHoraireJours ?? 5;
    const effectiveDay = cycleDayOverride
      ? ((cycleDayOverride - 1) % cycleMax) + 1
      : getDefaultCycleDay(cycleMax);

    const slot = disp.plagesHoraires.find((p) => p.jourCycle === effectiveDay);
    if (!slot) continue;

    const todaySession = vault.seances
      .filter((s) => s.dispositifId === disp.id && s.date === today)
      .at(-1);

    planned.push({
      dispositif: disp,
      heureDebut: slot.heureDebut,
      jourCycle: effectiveDay,
      todaySession,
    });
  }

  return planned.sort((a, b) => a.heureDebut.localeCompare(b.heureDebut));
}
