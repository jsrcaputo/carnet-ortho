import type {
  BilanSynthese,
  DoseCalculeeSnapshot,
  TypeBilan,
  VaultPayload,
} from '../types/schema';
import { computeOlsTrend, computeStudentPriorInterventions } from './cbmMath';
import { formatMeasureUnit } from './probePreview';
import { getModaliteLabel, todayIsoDate } from './sessionSelectors';
import { translateSnapshotToShareableLists } from './skillsComparator';

export const LOI_25_EXPORT_WARNING =
  'Document contenant des renseignements personnels — enregistrer uniquement dans l’environnement autorisé par votre CSS ; ne jamais transmettre de résultats de dépistage universel à la maison.';

export const TYPE_BILAN_LABELS: Record<TypeBilan, string> = {
  fin_vague: 'Bilan de fin de vague / bloc',
  fin_etape: 'Bilan de fin d’étape',
  annuel: 'Bilan orthopédagogique annuel',
  avis_aide_techno: 'Avis orthopédagogique (aides technologiques)',
  prep_PI: 'Contribution au Plan d’intervention (PI / SPI)',
  fiche_titulaire: 'Fiche titulaire — Pont vers la classe (1 page)',
};

/**
 * Calcule la dose réelle et pré-remplit un brouillon de BilanSynthese.
 * Verrou architectural : N'ACCÈDE JAMAIS aux champs Zone Bleue
 * (microNoteConfidentielle, analyseErreurs, noteTravailConfidentielle, mesures estNormalise).
 */
export function prefillBilanDraft(
  vault: VaultPayload,
  eleveId: string,
  type: TypeBilan,
): BilanSynthese {
  const eleve = vault.eleves.find((e) => e.id === eleveId);
  const prior = computeStudentPriorInterventions(
    eleveId,
    vault.inscriptions,
    vault.dispositifs,
    vault.seances,
    vault.participations,
    vault.historiquesPaliers,
  );

  const seancesPlanifiees = Math.max(
    prior.seancesRecues + prior.absencesEleve + prior.annulationsEcole,
    prior.seancesRecues,
  );
  const dose: DoseCalculeeSnapshot = {
    seancesPlanifiees,
    seancesRecues: prior.seancesRecues,
    absencesEleve: prior.absencesEleve,
    annulationsEcole: prior.annulationsEcole,
  };

  const latestSnap = vault.instantanesHabiletes
    .filter((s) => s.eleveId === eleveId)
    .sort((a, b) => b.date.localeCompare(a.date))[0];

  const lists = translateSnapshotToShareableLists(
    latestSnap,
    vault.cibles,
    eleve?.blocsHabiletesActifs ?? [],
  );

  // Tendances CBM strictement non normalisées (estNormalise === false)
  const nonNormDefs = vault.definitionsMesures.filter((d) => !d.estNormalise && d.type !== 'depistage');
  const trendNotes: string[] = [];
  for (const def of nonNormDefs) {
    const pts = vault.mesuresEleves
      .filter((m) => m.eleveId === eleveId && m.definitionId === def.id && m.valeurNum !== undefined)
      .map((m) => ({ id: m.id, date: m.date, value: m.valeurNum! }));
    if (pts.length >= 2) {
      const sorted = [...pts].sort((a, b) => a.date.localeCompare(b.date));
      const first = sorted[0]!;
      const last = sorted.at(-1)!;
      const unit = formatMeasureUnit(def, def.denominateurDefaut);
      const ols = computeOlsTrend(sorted);
      const trendStr = ols ? ` (tendance ${ols.slopePerWeek >= 0 ? '+' : ''}${ols.slopePerWeek} ${unit}/sem.)` : '';
      trendNotes.push(`${def.nom} : ${first.value} → ${last.value} ${unit}${trendStr}`);
    }
  }

  const studentDisps = vault.inscriptions
    .filter((i) => i.eleveId === eleveId)
    .map((i) => vault.dispositifs.find((d) => d.id === i.dispositifId))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));

  const modalitesStr = studentDisps
    .map((d) => `${d.nom} (${getModaliteLabel(d.typeModalite)}, Palier ${d.palier}, ${d.frequenceHebdoPrevue}×${d.dureeMinutesPrevue} min/sem.)`)
    .join(' ; ');

  const periodeDebut =
    prior.dispositifsDetails.map((d) => d.dateEntree).sort()[0] ??
    vault.vagues[0]?.dateDebut ??
    todayIsoDate();
  const periodeFin = todayIsoDate();

  const forces =
    eleve?.syntheseHabiletesPartageable?.texte
      ? eleve.syntheseHabiletesPartageable.texte
      : lists.forces.length > 0
        ? `Habiletés mobilisées avec autonomie : ${lists.forces.join(' ; ')}.`
        : 'Engagement et persévérance observés en contexte d’intervention.';

  const defis = [
    lists.priorites.length > 0 ? `Cibles prioritaires nécessitant un étayage soutenu : ${lists.priorites.join(' ; ')}.` : '',
    lists.consolidation.length > 0 ? `Habiletés en cours de consolidation (pratique guidée) : ${lists.consolidation.join(' ; ')}.` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const progressionSynthese = [
    modalitesStr ? `Modalités : ${modalitesStr}.` : '',
    `Dose réelle : ${dose.seancesRecues} séance(s) reçue(s) sur ${dose.seancesPlanifiees} planifiée(s) (${dose.absencesEleve} abs. élève, ${dose.annulationsEcole} annulation(s) scolaire(s)).`,
    trendNotes.length > 0 ? `Pistage des progrès : ${trendNotes.join(' ; ')}.` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const flexLabels = (eleve?.adaptationsPI ?? [])
    .filter((a) => a.categorie === 'flexibilite')
    .map((a) => a.libelle);
  const adaptLabels = (eleve?.adaptationsPI ?? []).map((a) => a.libelle);

  const recommandationsClasse =
    type === 'fiche_titulaire'
      ? [
          '1. Maintenir un référentiel visuel accessible pour les cibles en consolidation.',
          '2. Segmenter les consignes complexes et valider la compréhension avant la mise en route.',
          adaptLabels.length > 0 ? `3. Poursuivre en classe : ${adaptLabels.join(' ; ')}.` : '3. Prévoir un temps de réinvestissement guidé lors des tâches autonomes.',
        ].join('\n')
      : adaptLabels.length > 0
        ? `Maintenir les mesures efficaces en classe : ${adaptLabels.join(' ; ')}.`
        : 'Soutenir le transfert des stratégies travaillées en orthopédagogie lors des tâches quotidiennes en classe.';

  const fonctionsAide = Array.from(
    new Set((eleve?.aidesTechno ?? []).flatMap((a) => a.fonctionsAide)),
  );
  const logiciels = Array.from(new Set((eleve?.aidesTechno ?? []).map((a) => a.logiciel)));

  const avisAideTechno =
    type === 'avis_aide_techno'
      ? {
          historiqueInterventionsPrealables: [
            prior.paliersSummary.length > 0 ? `Parcours RàI : ${prior.paliersSummary.join(' ; ')}.` : '',
            modalitesStr ? `Interventions préalables : ${modalitesStr}.` : '',
            `Dose réelle documentée : ${dose.seancesRecues} séance(s) reçue(s) (${dose.absencesEleve} abs., ${dose.annulationsEcole} annul. scolaires).`,
          ]
            .filter(Boolean)
            .join('\n'),
          flexibilitesEssayees:
            flexLabels.length > 0
              ? flexLabels.join(' ; ')
              : 'Textes aérés, règle de lecture, consignes segmentées, réduction ciblée de la tâche écrite.',
          fonctionsAideRecommandees:
            fonctionsAide.length > 0 ? fonctionsAide : ['Synthèse vocale', 'Prédiction de mots'],
          logicielsEnvisages: logiciels.length > 0 ? logiciels : ['WordQ'],
          planTransfertClasse:
            (eleve?.aidesTechno ?? [])
              .map((a) => a.notesTransfert)
              .filter(Boolean)
              .join(' ') ||
            'Appropriation guidée en orthopédagogie, puis transfert progressif en classe avec l’enseignant titulaire et révision après 8 semaines d’essai.',
        }
      : undefined;

  return {
    id: `bil-${crypto.randomUUID().slice(0, 8)}`,
    eleveId,
    type,
    date: todayIsoDate(),
    periodeDebut,
    periodeFin,
    doseCalculeeSnapshot: dose,
    forces,
    defis,
    progressionSynthese,
    recommandationsClasse,
    recommandationsMaison:
      'Encourager de courts moments de pratique valorisante à la maison sans surcharge ni chronométrage.',
    avisAideTechno,
    statut: 'brouillon',
  };
}

export function collectBilanShareableText(bilan: BilanSynthese): string {
  return [
    bilan.forces,
    bilan.defis,
    bilan.progressionSynthese,
    bilan.recommandationsClasse,
    bilan.recommandationsMaison,
    bilan.avisAideTechno?.historiqueInterventionsPrealables ?? '',
    bilan.avisAideTechno?.flexibilitesEssayees ?? '',
    bilan.avisAideTechno?.planTransfertClasse ?? '',
  ].join('\n');
}

export { buildSpiClipboardText } from './spiExport';
