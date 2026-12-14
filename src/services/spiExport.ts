import type { BilanSynthese, Eleve, VaultPayload } from '../types/schema';
import { formatDateFrCa, getStudentDisplayName } from './sessionSelectors';

/**
 * Génère le texte brut structuré prêt à coller dans SPI / PI
 * selon le canevas national québécois : Capacités / Besoins / Objectifs / Moyens / Suivi.
 * Respecte strictement le Mode Discret et exclut par construction toute Zone Bleue.
 */
export function buildSpiClipboardText(
  bilan: BilanSynthese,
  eleve: Eleve,
  vault: VaultPayload,
  discreetMode: boolean,
): string {
  const ecole = vault.ecoles.find((e) => e.id === eleve.ecoleId);
  const classe = vault.classesTitulaires.find((c) => c.id === eleve.classeActuelleId);
  const displayName = getStudentDisplayName(eleve, discreetMode);

  const activeDispIds = new Set(
    vault.inscriptions
      .filter((i) => i.eleveId === eleve.id && i.dateSortie === null)
      .map((i) => i.dispositifId),
  );
  const ciblesLabels = Array.from(
    new Set(
      vault.dispositifs
        .filter((d) => activeDispIds.has(d.id))
        .flatMap((d) => d.ciblesIds)
        .map((cid) => vault.cibles.find((c) => c.id === cid)?.libelle)
        .filter((lbl): lbl is string => Boolean(lbl)),
    ),
  );

  const aidesLines = eleve.aidesTechno.map(
    (a) =>
      `${a.logiciel} (${a.statut === 'valide' ? 'validé' : 'en essai'}) — fonctions d’aide : ${a.fonctionsAide.join(', ')}`,
  );
  const adaptLines = eleve.adaptationsPI.map((a) => `[${a.categorie}] ${a.libelle}`);

  const lines = [
    'CONTRIBUTION ORTHOPÉDAGOGIQUE POUR LE PI / SPI',
    `Élève : ${displayName}${classe ? ` | Classe : ${classe.nomGroupe} (${classe.niveau})` : ''}${ecole ? ` | École : ${ecole.nom}` : ''}`,
    `Période : ${formatDateFrCa(bilan.periodeDebut)} au ${formatDateFrCa(bilan.periodeFin)}`,
    '',
    'CAPACITÉS',
    bilan.forces || 'À compléter.',
    '',
    'BESOINS',
    bilan.defis || 'À compléter.',
    '',
    'OBJECTIFS (CIBLES PRIORITAIRES)',
    ciblesLabels.length > 0
      ? ciblesLabels.map((l) => `- ${l}`).join('\n')
      : '- Cibles orthopédagogiques définies au plan de remédiation.',
    '',
    'MOYENS',
    ...adaptLines.map((l) => `- ${l}`),
    ...aidesLines.map((l) => `- Aide technologique : ${l}`),
    bilan.recommandationsClasse ? `- Classe : ${bilan.recommandationsClasse}` : '',
    bilan.recommandationsMaison ? `- Maison : ${bilan.recommandationsMaison}` : '',
    '',
    'SUIVI',
    `Dose réelle : ${bilan.doseCalculeeSnapshot.seancesRecues} séance(s) reçue(s) / ${bilan.doseCalculeeSnapshot.seancesPlanifiees} planifiée(s) (${bilan.doseCalculeeSnapshot.absencesEleve} abs. élève, ${bilan.doseCalculeeSnapshot.annulationsEcole} annulation(s) scolaire(s)).`,
    bilan.progressionSynthese || '',
  ];

  return lines.filter((line, idx, arr) => !(line === '' && arr[idx - 1] === '')).join('\n');
}
