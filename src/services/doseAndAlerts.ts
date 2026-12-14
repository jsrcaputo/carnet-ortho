import type {
  BilanSynthese,
  DispositifIntervention,
  Eleve,
  HistoriquePalier,
  InscriptionDispositif,
  PalierRAI,
  ParticipationSeance,
  Seance,
  VagueIntervention,
  VaultPayload,
} from '../types/schema';
import { daysBetweenIso, todayIsoDate } from './sessionSelectors';

export interface DispositifDoseStats {
  seancesPrevues: number;
  seancesTenues: number;
  annulationsScolaires: number;
  annulationsOrtho: number;
  absencesEleves: number;
  presencesEleves: number;
  /** Équivalent séances reçues pondéré par la présence (pour la barre empilée SVG) */
  equivRecues: number;
  /** Équivalent séances perdues par absence élève (pour la barre empilée SVG) */
  equivAbsences: number;
}

export function computeDispositifDose(
  dispositif: DispositifIntervention,
  vague: VagueIntervention | undefined,
  seances: Seance[],
  participations: ParticipationSeance[],
): DispositifDoseStats {
  const dispSeances = seances.filter((s) => s.dispositifId === dispositif.id);
  const heldSeances = dispSeances.filter((s) => s.statut === 'tenue');
  const heldIds = new Set(heldSeances.map((s) => s.id));

  const annulationsScolaires = dispSeances.filter(
    (s) => s.statut === 'annulee_ecole' || s.statut === 'conge_pedago',
  ).length;
  const annulationsOrtho = dispSeances.filter((s) => s.statut === 'annulee_ortho').length;

  const heldParts = participations.filter((p) => heldIds.has(p.seanceId));
  const presencesEleves = heldParts.filter((p) => p.presence === 'P' || p.presence === 'R').length;
  const absencesEleves = heldParts.filter((p) => p.presence === 'A' || p.presence === 'S').length;

  const dureeSemaines = vague?.dureeSemaines ?? 8;
  const basePrevues = Math.max(1, Math.round(dureeSemaines * dispositif.frequenceHebdoPrevue));
  const totalLogged = heldSeances.length + annulationsScolaires + annulationsOrtho;
  const seancesPrevues = Math.max(basePrevues, totalLogged);

  const totalParts = presencesEleves + absencesEleves;
  const presenceRatio = totalParts > 0 ? presencesEleves / totalParts : 1;
  const equivRecues = heldSeances.length * presenceRatio;
  const equivAbsences = heldSeances.length - equivRecues;

  return {
    seancesPrevues,
    seancesTenues: heldSeances.length,
    annulationsScolaires,
    annulationsOrtho,
    absencesEleves,
    presencesEleves,
    equivRecues,
    equivAbsences,
  };
}

export interface OverdueProbeAlert {
  eleve: Eleve;
  palier: 2 | 3;
  joursDepuis: number;
  seuilJours: number;
  jamaisPiste: boolean;
}

export interface ConsentAlert {
  eleve: Eleve;
  statut: Eleve['consentementEclaire']['statut'];
}

export interface DraftBilanAlert {
  bilan: BilanSynthese;
  eleve: Eleve;
}

export interface PiRevisionAlert {
  eleve: Eleve;
  dateRevisionPI: string;
  joursRestants: number;
}

export interface TodayAlertsSummary {
  pistagesEnRetard: OverdueProbeAlert[];
  consentementsManquants: ConsentAlert[];
  bilansACompleter: DraftBilanAlert[];
  revisionsPI: PiRevisionAlert[];
}

function getHighestActiveTier(
  eleveId: string,
  historiques: HistoriquePalier[],
): { palier: PalierRAI; dateDebut: string } | null {
  const actifs = historiques.filter((h) => h.eleveId === eleveId && h.dateFin === null);
  if (actifs.length === 0) return null;
  actifs.sort((a, b) => b.palier - a.palier);
  const top = actifs[0]!;
  return { palier: top.palier, dateDebut: top.dateDebut };
}

export function computeTodayAlerts(
  vault: VaultPayload,
  selectedEcoleId: string | 'toutes',
): TodayAlertsSummary {
  const today = todayIsoDate();
  const eleves = vault.eleves.filter(
    (e) => !e.statutArchive && (selectedEcoleId === 'toutes' || e.ecoleId === selectedEcoleId),
  );
  const eleveById = new Map(eleves.map((e) => [e.id, e]));
  const pistageDefIds = new Set(
    vault.definitionsMesures
      .filter((d) => d.type === 'pistage' || d.type === 'tache_maison')
      .map((d) => d.id),
  );

  // 1. Pistages en retard (>14 j P2, >7 j P3 selon paramètres)
  const pistagesEnRetard: OverdueProbeAlert[] = [];
  for (const eleve of eleves) {
    const tierInfo = getHighestActiveTier(eleve.id, vault.historiquesPaliers);
    if (!tierInfo || (tierInfo.palier !== 2 && tierInfo.palier !== 3)) continue;

    const seuilJours =
      tierInfo.palier === 3
        ? vault.parametres.seuilsAlertePistageJours.P3
        : vault.parametres.seuilsAlertePistageJours.P2;

    const probes = vault.mesuresEleves
      .filter((m) => m.eleveId === eleve.id && pistageDefIds.has(m.definitionId))
      .sort((a, b) => b.date.localeCompare(a.date));

    const lastProbe = probes[0];
    if (!lastProbe) {
      const daysSinceStart = Math.max(0, daysBetweenIso(tierInfo.dateDebut, today));
      if (daysSinceStart > seuilJours) {
        pistagesEnRetard.push({
          eleve,
          palier: tierInfo.palier,
          joursDepuis: daysSinceStart,
          seuilJours,
          jamaisPiste: true,
        });
      }
      continue;
    }

    const daysSince = Math.max(0, daysBetweenIso(lastProbe.date, today));
    if (daysSince > seuilJours) {
      pistagesEnRetard.push({
        eleve,
        palier: tierInfo.palier,
        joursDepuis: daysSince,
        seuilJours,
        jamaisPiste: false,
      });
    }
  }
  pistagesEnRetard.sort((a, b) => b.palier - a.palier || b.joursDepuis - a.joursDepuis);

  // 2. Consentements éclairés manquants / en attente
  const consentementsManquants: ConsentAlert[] = eleves
    .filter((e) => e.consentementEclaire.statut !== 'signe')
    .map((eleve) => ({ eleve, statut: eleve.consentementEclaire.statut }));

  // 3. Bilans de fin de vague / brouillons à compléter
  const bilansACompleter: DraftBilanAlert[] = vault.bilansSyntheses
    .filter((b) => b.statut === 'brouillon')
    .flatMap((bilan) => {
      const eleve = eleveById.get(bilan.eleveId);
      return eleve ? [{ bilan, eleve }] : [];
    });

  // 4. Révisions de PI à venir (<= 30 jours ou échues)
  const revisionsPI: PiRevisionAlert[] = eleves
    .filter((e) => e.aPlanIntervention && Boolean(e.dateRevisionPI))
    .map((eleve) => ({
      eleve,
      dateRevisionPI: eleve.dateRevisionPI!,
      joursRestants: daysBetweenIso(today, eleve.dateRevisionPI!),
    }))
    .filter((item) => item.joursRestants <= 30)
    .sort((a, b) => a.joursRestants - b.joursRestants);

  return {
    pistagesEnRetard,
    consentementsManquants,
    bilansACompleter,
    revisionsPI,
  };
}

export function getActiveInscriptionsCount(
  dispositifId: string,
  inscriptions: InscriptionDispositif[],
): number {
  return inscriptions.filter((i) => i.dispositifId === dispositifId && i.dateSortie === null).length;
}
