import type {
  DispositifIntervention,
  HistoriquePalier,
  InscriptionDispositif,
  ParticipationSeance,
  Seance,
} from '../types/schema';
import { DOMAINES_ORTHO } from '../data/defaultsQuebec';
import { daysBetweenIso } from './sessionSelectors';

export interface CbmPoint {
  id: string;
  date: string;
  value: number;
  denominateur?: number;
  estNormalise?: boolean;
}

export interface OlsTrendResult {
  slopePerDay: number;
  slopePerWeek: number;
  startDate: string;
  endDate: string;
  startY: number;
  endY: number;
}

/**
 * Régression linéaire descriptive (moindres carrés ordinaires — OLS),
 * activée strictement dès 4 points de pistage (calcul mathématique pur, zéro IA).
 */
export function computeOlsTrend(points: CbmPoint[]): OlsTrendResult | null {
  if (points.length < 4) return null;
  const sorted = [...points].sort((a, b) => a.date.localeCompare(b.date));
  const first = sorted[0]!;
  const last = sorted.at(-1)!;

  const coords = sorted.map((p) => ({
    x: daysBetweenIso(first.date, p.date),
    y: p.value,
  }));

  const n = coords.length;
  const sumX = coords.reduce((acc, c) => acc + c.x, 0);
  const sumY = coords.reduce((acc, c) => acc + c.y, 0);
  const meanX = sumX / n;
  const meanY = sumY / n;

  let num = 0;
  let den = 0;
  for (const c of coords) {
    const dx = c.x - meanX;
    num += dx * (c.y - meanY);
    den += dx * dx;
  }

  if (Math.abs(den) < 1e-9) return null;

  const slopePerDay = num / den;
  const intercept = meanY - slopePerDay * meanX;
  const endX = coords.at(-1)!.x;

  return {
    slopePerDay,
    slopePerWeek: Number((slopePerDay * 7).toFixed(2)),
    startDate: first.date,
    endDate: last.date,
    startY: Number(intercept.toFixed(2)),
    endY: Number((intercept + slopePerDay * endX).toFixed(2)),
  };
}

export interface CbmVerticalMarker {
  id: string;
  date: string;
  label: string;
  kind: 'palier' | 'dispositif';
}

export function buildCbmMarkers(
  eleveId: string,
  historiquesPaliers: HistoriquePalier[],
  inscriptions: InscriptionDispositif[],
  dispositifs: DispositifIntervention[],
): CbmVerticalMarker[] {
  const dispById = new Map(dispositifs.map((d) => [d.id, d]));
  const markers: CbmVerticalMarker[] = [];

  for (const h of historiquesPaliers) {
    if (h.eleveId !== eleveId) continue;
    const domLabel = DOMAINES_ORTHO.find((d) => d.id === h.domaine)?.libelleCourt ?? h.domaine;
    markers.push({
      id: `mk-pal-${h.id}`,
      date: h.dateDebut,
      label: `Palier ${h.palier} (${domLabel})`,
      kind: 'palier',
    });
  }

  for (const ins of inscriptions) {
    if (ins.eleveId !== eleveId) continue;
    const disp = dispById.get(ins.dispositifId);
    const shortName = disp ? disp.nom.slice(0, 26) : 'Dispositif';
    markers.push({
      id: `mk-in-${ins.id}`,
      date: ins.dateEntree,
      label: `Entrée : ${shortName}`,
      kind: 'dispositif',
    });
    if (ins.dateSortie) {
      markers.push({
        id: `mk-out-${ins.id}`,
        date: ins.dateSortie,
        label: `Sortie : ${shortName}`,
        kind: 'dispositif',
      });
    }
  }

  return markers.sort((a, b) => a.date.localeCompare(b.date));
}

export interface StudentPriorInterventionsSummary {
  dispositifsCount: number;
  seancesRecues: number;
  absencesEleve: number;
  annulationsEcole: number;
  paliersSummary: string[];
  dispositifsDetails: Array<{ nom: string; palier: number; dateEntree: string; dateSortie: string | null }>;
}

/** Synthèse factuelle des interventions préalables (séquence requise avant aides technologiques au primaire) */
export function computeStudentPriorInterventions(
  eleveId: string,
  inscriptions: InscriptionDispositif[],
  dispositifs: DispositifIntervention[],
  seances: Seance[],
  participations: ParticipationSeance[],
  historiquesPaliers: HistoriquePalier[],
): StudentPriorInterventionsSummary {
  const dispById = new Map(dispositifs.map((d) => [d.id, d]));
  const studentIns = inscriptions.filter((i) => i.eleveId === eleveId);
  const studentDispIds = new Set(studentIns.map((i) => i.dispositifId));

  const studentParts = participations.filter((p) => p.eleveId === eleveId);
  const seancesRecues = studentParts.filter((p) => p.presence === 'P' || p.presence === 'R').length;
  const absencesEleve = studentParts.filter((p) => p.presence === 'A' || p.presence === 'S').length;
  const annulationsEcole = seances.filter(
    (s) => studentDispIds.has(s.dispositifId) && s.statut !== 'tenue',
  ).length;

  const paliersSummary = historiquesPaliers
    .filter((h) => h.eleveId === eleveId)
    .sort((a, b) => a.dateDebut.localeCompare(b.dateDebut))
    .map((h) => {
      const dom = DOMAINES_ORTHO.find((d) => d.id === h.domaine)?.libelle ?? h.domaine;
      return `Palier ${h.palier} — ${dom} (depuis ${h.dateDebut}${h.dateFin ? ` au ${h.dateFin}` : ''})`;
    });

  const dispositifsDetails = studentIns.map((ins) => {
    const d = dispById.get(ins.dispositifId);
    return {
      nom: d?.nom ?? 'Dispositif',
      palier: d?.palier ?? 2,
      dateEntree: ins.dateEntree,
      dateSortie: ins.dateSortie,
    };
  });

  return {
    dispositifsCount: studentIns.length,
    seancesRecues,
    absencesEleve,
    annulationsEcole,
    paliersSummary,
    dispositifsDetails,
  };
}
