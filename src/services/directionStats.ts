import type { PalierRAI, VaultPayload } from '../types/schema';

export interface DirectionStatsSummary {
  totalElevesActifs: number;
  elevesArchives: number;
  parPalier: { P1: number; P2: number; P3: number; sansPalier: number };
  avecPI: number;
  avecAideTechno: number;
  consentementsSignes: number;
  seancesTenues: number;
  annulationsScolaires: number;
  annulationsOrtho: number;
  presencesEleves: number;
  absencesEleves: number;
  doseMoyenneSeances: number;
  minutesDirectes: number;
  nbConcertationsTotal: number;
  nbConcertationsPalier1: number;
  parModalite: { sous_groupe: number; individuel: number; coenseignement: number };
}

/**
 * Calcule des statistiques 100 % agrégées et anonymisées pour la direction :
 * aucun nom, prénom ni code élève ne figure dans la sortie.
 */
export function computeDirectionStats(
  vault: VaultPayload,
  selectedEcoleId: string | 'toutes',
): DirectionStatsSummary {
  const schoolEleves = vault.eleves.filter(
    (e) => selectedEcoleId === 'toutes' || e.ecoleId === selectedEcoleId,
  );
  const actifs = schoolEleves.filter((e) => !e.statutArchive);
  const elevesArchives = schoolEleves.length - actifs.length;

  const parPalier = { P1: 0, P2: 0, P3: 0, sansPalier: 0 };
  for (const el of actifs) {
    const tiers = vault.historiquesPaliers
      .filter((h) => h.eleveId === el.id && h.dateFin === null)
      .map((h) => h.palier);
    if (tiers.length === 0) {
      parPalier.sansPalier += 1;
    } else {
      const highest = Math.max(...tiers) as PalierRAI;
      if (highest === 3) parPalier.P3 += 1;
      else if (highest === 2) parPalier.P2 += 1;
      else parPalier.P1 += 1;
    }
  }

  const dispositifs = vault.dispositifs.filter(
    (d) => selectedEcoleId === 'toutes' || d.ecoleId === selectedEcoleId,
  );
  const dispIds = new Set(dispositifs.map((d) => d.id));
  const parModalite = { sous_groupe: 0, individuel: 0, coenseignement: 0 };
  for (const d of dispositifs) parModalite[d.typeModalite] += 1;

  const seances = vault.seances.filter((s) => dispIds.has(s.dispositifId));
  const held = seances.filter((s) => s.statut === 'tenue');
  const heldIds = new Set(held.map((s) => s.id));
  const annulationsScolaires = seances.filter(
    (s) => s.statut === 'annulee_ecole' || s.statut === 'conge_pedago',
  ).length;
  const annulationsOrtho = seances.filter((s) => s.statut === 'annulee_ortho').length;
  const minutesDirectes = held.reduce((sum, s) => sum + s.dureeReelleMin, 0);

  const parts = vault.participations.filter((p) => heldIds.has(p.seanceId));
  const presencesEleves = parts.filter((p) => p.presence === 'P' || p.presence === 'R').length;
  const absencesEleves = parts.filter((p) => p.presence === 'A' || p.presence === 'S').length;

  const suiviElevesCount = parPalier.P2 + parPalier.P3;
  const doseMoyenneSeances =
    suiviElevesCount > 0 ? Number((presencesEleves / suiviElevesCount).toFixed(1)) : 0;

  const collabs = vault.journalCollaboration.filter(
    (c) => selectedEcoleId === 'toutes' || c.ecoleId === selectedEcoleId,
  );
  const nbConcertationsPalier1 = collabs.filter((c) => !c.eleveId).length;

  return {
    totalElevesActifs: actifs.length,
    elevesArchives,
    parPalier,
    avecPI: actifs.filter((e) => e.aPlanIntervention).length,
    avecAideTechno: actifs.filter((e) => e.aidesTechno.length > 0).length,
    consentementsSignes: actifs.filter((e) => e.consentementEclaire.statut === 'signe').length,
    seancesTenues: held.length,
    annulationsScolaires,
    annulationsOrtho,
    presencesEleves,
    absencesEleves,
    doseMoyenneSeances,
    minutesDirectes,
    nbConcertationsTotal: collabs.length,
    nbConcertationsPalier1,
    parModalite,
  };
}

function csvEscape(value: string | number): string {
  const s = String(value);
  return /[;"\n,]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Exporte un CSV 100 % anonymisé (aucun nom, prénom ni code élève) */
export function buildAnonymizedDirectionCsv(
  stats: DirectionStatsSummary,
  scopeLabel: string,
): string {
  const heuresDirectes = Number((stats.minutesDirectes / 60).toFixed(1));
  const rows: Array<[string, string | number]> = [
    ['Indicateur (statistiques agrégées sans noms)', 'Valeur'],
    ['Périmètre', scopeLabel],
    ['Élèves actifs au dossier', stats.totalElevesActifs],
    ['Élèves archivés (BAnQ manuel)', stats.elevesArchives],
    ['Répartition — Palier 1', stats.parPalier.P1],
    ['Répartition — Palier 2', stats.parPalier.P2],
    ['Répartition — Palier 3', stats.parPalier.P3],
    ['Répartition — Sans palier attribué', stats.parPalier.sansPalier],
    ['Élèves avec Plan d’intervention (PI)', stats.avecPI],
    ['Élèves avec aide technologique (essai ou validée)', stats.avecAideTechno],
    ['Consentements éclairés signés', stats.consentementsSignes],
    ['Dispositifs — Sous-groupes de besoins', stats.parModalite.sous_groupe],
    ['Dispositifs — Suivis individuels', stats.parModalite.individuel],
    ['Dispositifs — Coenseignement', stats.parModalite.coenseignement],
    ['Séances tenues', stats.seancesTenues],
    ['Annulations scolaires / journées pédagogiques', stats.annulationsScolaires],
    ['Annulations orthopédagogue', stats.annulationsOrtho],
    ['Présences élèves cumulées (P/R)', stats.presencesEleves],
    ['Absences / sorties élèves cumulées (A/S)', stats.absencesEleves],
    ['Dose moyenne reçue par élève suivi (P2/P3)', stats.doseMoyenneSeances],
    ['Temps d’intervention direct (heures)', heuresDirectes],
    ['Concertations / soutien indirect total (entrées)', stats.nbConcertationsTotal],
    ['Soutien-conseil de classe / Palier 1 (entrées)', stats.nbConcertationsPalier1],
  ];

  return `\uFEFF${rows.map(([k, v]) => `${csvEscape(k)};${csvEscape(v)}`).join('\n')}\n`;
}

export function downloadTextFile(content: string, fileName: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
