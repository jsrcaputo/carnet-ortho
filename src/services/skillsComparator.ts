import type {
  CibleApprentissage,
  DomaineOrtho,
  InstantaneHabiletes,
  NiveauEtayageConfig,
  NiveauHabileteOrtho,
  ParticipationSeance,
  Seance,
} from '../types/schema';
import { daysBetweenIso, todayIsoDate } from './sessionSelectors';

export const SKILL_LEVEL_RANK: Record<NiveauHabileteOrtho, number | null> = {
  non_evalue: null,
  modelage: 1,
  pratique_guidee: 2,
  autonome_ortho: 3,
  transfere_classe: 4,
};

export type SkillDeltaKind =
  | 'gain'
  | 'regression'
  | 'stagnant_8w'
  | 'stable'
  | 'nouveau'
  | 'non_evalue';

export interface SkillComparisonItem {
  cibleId: string;
  olderLevel: NiveauHabileteOrtho;
  newerLevel: NiveauHabileteOrtho;
  delta: number | null;
  kind: SkillDeltaKind;
}

export interface SubdomainProfileMetric {
  key: string;
  domaine: DomaineOrtho;
  sousDomaine: string;
  avgOlder: number | null; // 1..4 qualitatif (jamais de note sur 100)
  avgNewer: number | null;
  evaluatedCount: number;
}

export interface SnapshotComparisonResult {
  daysSpan: number;
  byCibleId: Record<string, SkillComparisonItem>;
  gainsCount: number;
  stagnantCount: number;
  regressionsCount: number;
  subdomainMetrics: SubdomainProfileMetric[];
}

export function duplicateLatestSnapshot(
  eleveId: string,
  snapshots: InstantaneHabiletes[],
  dateIso: string = todayIsoDate(),
): InstantaneHabiletes {
  const sorted = snapshots
    .filter((s) => s.eleveId === eleveId)
    .sort((a, b) => b.date.localeCompare(a.date));
  const latest = sorted[0];

  return {
    id: `snap-${crypto.randomUUID().slice(0, 8)}`,
    eleveId,
    date: dateIso,
    libelle: `État des lieux (${dateIso})`,
    evaluations: latest ? { ...latest.evaluations } : {},
  };
}

export function compareSnapshots(
  older: InstantaneHabiletes | undefined,
  newer: InstantaneHabiletes | undefined,
  cibles: CibleApprentissage[],
  activeBlocks: DomaineOrtho[],
): SnapshotComparisonResult {
  const activeSet = new Set(activeBlocks);
  const relevantCibles = cibles.filter((c) => activeSet.has(c.domaine));
  const daysSpan = older && newer ? Math.max(0, daysBetweenIso(older.date, newer.date)) : 0;

  const byCibleId: Record<string, SkillComparisonItem> = {};
  let gainsCount = 0;
  let stagnantCount = 0;
  let regressionsCount = 0;

  const subMap = new Map<
    string,
    { domaine: DomaineOrtho; sousDomaine: string; olderVals: number[]; newerVals: number[] }
  >();

  for (const cible of relevantCibles) {
    const olderLevel: NiveauHabileteOrtho = older?.evaluations[cible.id] ?? 'non_evalue';
    const newerLevel: NiveauHabileteOrtho = newer?.evaluations[cible.id] ?? 'non_evalue';
    const rA = SKILL_LEVEL_RANK[olderLevel];
    const rB = SKILL_LEVEL_RANK[newerLevel];

    let kind: SkillDeltaKind = 'non_evalue';
    let delta: number | null = null;

    if (rA !== null && rB !== null) {
      delta = rB - rA;
      if (delta > 0) {
        kind = 'gain';
        gainsCount += 1;
      } else if (delta < 0) {
        kind = 'regression';
        regressionsCount += 1;
      } else if (rB < 4 && daysSpan > 56) {
        // Stagnation > 8 semaines (56 jours) au même niveau avant transfert en classe
        kind = 'stagnant_8w';
        stagnantCount += 1;
      } else {
        kind = 'stable';
      }
    } else if (rB !== null) {
      kind = 'nouveau';
    }

    byCibleId[cible.id] = { cibleId: cible.id, olderLevel, newerLevel, delta, kind };

    const subKey = `${cible.domaine}::${cible.sousDomaine}`;
    let bucket = subMap.get(subKey);
    if (!bucket) {
      bucket = { domaine: cible.domaine, sousDomaine: cible.sousDomaine, olderVals: [], newerVals: [] };
      subMap.set(subKey, bucket);
    }
    if (rA !== null) bucket.olderVals.push(rA);
    if (rB !== null) bucket.newerVals.push(rB);
  }

  const avg = (arr: number[]): number | null =>
    arr.length === 0 ? null : Number((arr.reduce((s, v) => s + v, 0) / arr.length).toFixed(2));

  const subdomainMetrics: SubdomainProfileMetric[] = Array.from(subMap.entries())
    .map(([key, b]) => ({
      key,
      domaine: b.domaine,
      sousDomaine: b.sousDomaine,
      avgOlder: avg(b.olderVals),
      avgNewer: avg(b.newerVals),
      evaluatedCount: Math.max(b.olderVals.length, b.newerVals.length),
    }))
    .filter((m) => m.evaluatedCount > 0);

  return {
    daysSpan,
    byCibleId,
    gainsCount,
    stagnantCount,
    regressionsCount,
    subdomainMetrics,
  };
}

export interface SessionScaffoldingHint {
  date: string;
  libelleCourt: string;
  libelle: string;
}

/**
 * Aide-mémoire non destructif : retourne la dernière observation d'étayage en séance
 * pour une cible donnée sans jamais modifier l'instantané du Portrait d'habiletés.
 */
export function getLastSessionScaffoldingHint(
  eleveId: string,
  cibleId: string,
  seances: Seance[],
  participations: ParticipationSeance[],
  echelleEtayage: NiveauEtayageConfig[],
): SessionScaffoldingHint | null {
  const partBySeanceId = new Map<string, ParticipationSeance>();
  for (const p of participations) {
    if (p.eleveId === eleveId && (p.presence === 'P' || p.presence === 'R') && p.niveauEtayage) {
      partBySeanceId.set(p.seanceId, p);
    }
  }

  const matchingSeances = seances
    .filter((s) => s.statut === 'tenue' && s.ciblesIds.includes(cibleId) && partBySeanceId.has(s.id))
    .sort((a, b) => b.date.localeCompare(a.date));

  const latest = matchingSeances[0];
  if (!latest) return null;

  const part = partBySeanceId.get(latest.id);
  if (!part?.niveauEtayage) return null;

  const cfg = echelleEtayage.find((e) => e.code === part.niveauEtayage);
  return {
    date: latest.date,
    libelleCourt: cfg?.libelleCourt ?? part.niveauEtayage,
    libelle: cfg?.libelle ?? part.niveauEtayage,
  };
}

export interface ShareableSkillsLists {
  forces: string[];
  consolidation: string[];
  priorites: string[];
}

/**
 * Traduit automatiquement le dernier InstantaneHabiletes en 3 listes factuelles partageables
 * (strictement vierges de toute note brute Zone Bleue) prêtes pour Bilans / SPI (Jalon 4).
 */
export function translateSnapshotToShareableLists(
  snapshot: InstantaneHabiletes | undefined,
  cibles: CibleApprentissage[],
  activeBlocks: DomaineOrtho[],
): ShareableSkillsLists {
  if (!snapshot) return { forces: [], consolidation: [], priorites: [] };
  const activeSet = new Set(activeBlocks);
  const forces: string[] = [];
  const consolidation: string[] = [];
  const priorites: string[] = [];

  for (const cible of cibles) {
    if (!activeSet.has(cible.domaine)) continue;
    const level = snapshot.evaluations[cible.id];
    if (level === 'transfere_classe') {
      forces.push(`${cible.libelle} (transféré en classe)`);
    } else if (level === 'autonome_ortho') {
      forces.push(`${cible.libelle} (autonome en orthopédagogie)`);
    } else if (level === 'pratique_guidee') {
      consolidation.push(cible.libelle);
    } else if (level === 'modelage') {
      priorites.push(cible.libelle);
    }
  }

  return { forces, consolidation, priorites };
}

export function buildSyntheseTextFromLists(lists: ShareableSkillsLists): string {
  const sections: string[] = [];
  if (lists.forces.length > 0) {
    sections.push(`Capacités / Forces : ${lists.forces.join(' ; ')}.`);
  }
  if (lists.consolidation.length > 0) {
    sections.push(`En cours de consolidation (pratique guidée) : ${lists.consolidation.join(' ; ')}.`);
  }
  if (lists.priorites.length > 0) {
    sections.push(`Besoins / Cibles prioritaires (étayage soutenu) : ${lists.priorites.join(' ; ')}.`);
  }
  return sections.join('\n\n');
}
