import type {
  BilanSynthese,
  JournalCollaboration,
  MesureEleve,
  ObjectifMonitorage,
  ParticipationSeance,
  Seance,
} from '../types/schema';
import { shiftIsoDate } from './demoStudents';

export function buildDemoActivity(): {
  seances: Seance[];
  participations: ParticipationSeance[];
  mesuresEleves: MesureEleve[];
  objectifsMonitorage: ObjectifMonitorage[];
  bilansSyntheses: BilanSynthese[];
  journalCollaboration: JournalCollaboration[];
} {
  const seances: Seance[] = [
    { id: 'sea-01', dispositifId: 'disp-lec-p2', date: shiftIsoDate(-27), dureeReelleMin: 45, statut: 'tenue', ciblesIds: ['lec-03', 'lec-07'], materiel: 'Cartes graphèmes complexes + texte court', prochaineEtape: 'Introduire les trigrammes (eau/ain) et relecture chronométrée.' },
    { id: 'sea-02', dispositifId: 'disp-lec-p2', date: shiftIsoDate(-24), dureeReelleMin: 45, statut: 'tenue', ciblesIds: ['lec-03', 'lec-08'], materiel: 'Texte décodable niveau 2', prochaineEtape: 'Poursuivre lecture répétée en duo avec repérage de la ponctuation.' },
    { id: 'sea-03', dispositifId: 'disp-lec-p2', date: shiftIsoDate(-20), dureeReelleMin: 0, statut: 'conge_pedago', motifAnnulation: 'Journée pédagogique', ciblesIds: ['lec-03', 'lec-08'], prochaineEtape: 'Poursuivre lecture répétée en duo avec repérage de la ponctuation.' },
    { id: 'sea-04', dispositifId: 'disp-lec-p2', date: shiftIsoDate(-17), dureeReelleMin: 45, statut: 'tenue', ciblesIds: ['lec-06', 'lec-08'], materiel: 'Segmentation syllabique par arcs', prochaineEtape: 'Consolider mots de 3 syllabes et passation sonde fluidité.' },
    { id: 'sea-05', dispositifId: 'disp-lec-p2', date: shiftIsoDate(-10), dureeReelleMin: 45, statut: 'tenue', ciblesIds: ['lec-06', 'lec-07'], materiel: 'Liste de pseudomots + texte narratif', prochaineEtape: 'Travailler la prosodie sur les dialogues et vérifier le transfert.' },
    { id: 'sea-06', dispositifId: 'disp-lec-p2', date: shiftIsoDate(-3), dureeReelleMin: 45, statut: 'tenue', ciblesIds: ['lec-07', 'lec-08'], materiel: 'Texte dialogué + surligneur', prochaineEtape: 'Passation sonde fluidité (sem. 5) et réinvestissement en classe.' },
    { id: 'sea-07', dispositifId: 'disp-ind-p3-chloe', date: shiftIsoDate(-25), dureeReelleMin: 45, statut: 'tenue', ciblesIds: ['tec-02', 'lec-06'], materiel: 'WordQ + court texte informatif', prochaineEtape: 'Ajuster la vitesse de synthèse vocale et pratiquer la prédiction.' },
    { id: 'sea-08', dispositifId: 'disp-ind-p3-chloe', date: shiftIsoDate(-18), dureeReelleMin: 45, statut: 'tenue', ciblesIds: ['tec-02', 'tec-04'], materiel: 'WordQ + rédaction 5 phrases', prochaineEtape: 'Écoute critique des mots prédits avant validation.' },
    { id: 'sea-09', dispositifId: 'disp-ind-p3-chloe', date: shiftIsoDate(-11), dureeReelleMin: 0, statut: 'annulee_ecole', motifAnnulation: 'Sortie éducative de la classe 304', ciblesIds: ['tec-04', 'ecr-06'], prochaineEtape: 'Écoute critique des mots prédits avant validation.' },
    { id: 'sea-10', dispositifId: 'disp-ind-p3-chloe', date: shiftIsoDate(-4), dureeReelleMin: 45, statut: 'tenue', ciblesIds: ['tec-04', 'ecr-06'], materiel: 'WordQ + grille d’accords GN', prochaineEtape: 'Vérifier l’accord du GN avec relecture vocale autonome.' },
    { id: 'sea-11', dispositifId: 'disp-ecr-p2', date: shiftIsoDate(-21), dureeReelleMin: 45, statut: 'tenue', ciblesIds: ['ecr-06', 'ecr-11'], materiel: 'Chaîne d’accords (bulles de couleur)', prochaineEtape: 'Introduire l’accord du verbe avec sujet éloigné.' },
    { id: 'sea-12', dispositifId: 'disp-ecr-p2', date: shiftIsoDate(-14), dureeReelleMin: 45, statut: 'tenue', ciblesIds: ['ecr-06', 'ecr-07'], materiel: 'Mini-dictée ciblée + code de correction', prochaineEtape: 'Révision guidée d’un paragraphe de classe.' },
    { id: 'sea-13', dispositifId: 'disp-ecr-p2', date: shiftIsoDate(-7), dureeReelleMin: 45, statut: 'tenue', ciblesIds: ['ecr-07', 'ecr-11'], materiel: 'Cahier de production écrite', prochaineEtape: 'Évaluation de transfert avec la titulaire de 402.' },
    { id: 'sea-14', dispositifId: 'disp-mat-p2', date: shiftIsoDate(-19), dureeReelleMin: 45, statut: 'tenue', ciblesIds: ['mat-02', 'mat-05'], materiel: 'Blocs base 10 + tableau de numération', prochaineEtape: 'Passage vers les stratégies de décomposition en calcul mental.' },
    { id: 'sea-15', dispositifId: 'disp-mat-p2', date: shiftIsoDate(-5), dureeReelleMin: 45, statut: 'tenue', ciblesIds: ['mat-06', 'mat-09'], materiel: 'Cartes faits multiplicatifs + schémas en barres', prochaineEtape: 'Résolution guidée de problèmes à deux étapes.' },
  ];

  const participations: ParticipationSeance[] = [
    { id: 'par-01', seanceId: 'sea-01', eleveId: 'el-01', presence: 'P', niveauEtayage: 'PG_FORT', microNoteConfidentielle: 'Confond encore « an » et « on » en fin de mot.' },
    { id: 'par-02', seanceId: 'sea-01', eleveId: 'el-02', presence: 'P', niveauEtayage: 'PG_LEGER', microNoteConfidentielle: 'Bonne précision, ralentit sur les mots de 3 syllabes.' },
    { id: 'par-03', seanceId: 'sea-01', eleveId: 'el-03', presence: 'P', niveauEtayage: 'PG_FORT' },
    { id: 'par-04', seanceId: 'sea-01', eleveId: 'el-07', presence: 'A' },
    { id: 'par-05', seanceId: 'sea-04', eleveId: 'el-01', presence: 'P', niveauEtayage: 'PG_LEGER' },
    { id: 'par-06', seanceId: 'sea-04', eleveId: 'el-02', presence: 'P', niveauEtayage: 'AUTO', microNoteConfidentielle: 'Auto-correction spontanée réussie sur 4 mots.' },
    { id: 'par-07', seanceId: 'sea-04', eleveId: 'el-03', presence: 'R', niveauEtayage: 'PG_FORT' },
    { id: 'par-08', seanceId: 'sea-04', eleveId: 'el-07', presence: 'P', niveauEtayage: 'MOD', microNoteConfidentielle: 'Fatigue rapide ; besoin de segmenter visuellement chaque syllabe.' },
    { id: 'par-09', seanceId: 'sea-06', eleveId: 'el-01', presence: 'P', niveauEtayage: 'PG_LEGER' },
    { id: 'par-10', seanceId: 'sea-06', eleveId: 'el-02', presence: 'P', niveauEtayage: 'AUTO' },
    { id: 'par-11', seanceId: 'sea-06', eleveId: 'el-03', presence: 'P', niveauEtayage: 'PG_FORT' },
    { id: 'par-12', seanceId: 'sea-06', eleveId: 'el-07', presence: 'P', niveauEtayage: 'PG_FORT' },
    { id: 'par-13', seanceId: 'sea-07', eleveId: 'el-04', presence: 'P', niveauEtayage: 'MOD', microNoteConfidentielle: 'Découvre le réglage de vitesse dans WordQ.' },
    { id: 'par-14', seanceId: 'sea-08', eleveId: 'el-04', presence: 'P', niveauEtayage: 'PG_FORT', microNoteConfidentielle: 'Écoute mieux la prédiction quand elle limite la liste à 4 choix.' },
    { id: 'par-15', seanceId: 'sea-10', eleveId: 'el-04', presence: 'P', niveauEtayage: 'PG_LEGER', microNoteConfidentielle: 'Repère 3 oublis d’accords sur 4 grâce à la relecture vocale.' },
    { id: 'par-16', seanceId: 'sea-12', eleveId: 'el-05', presence: 'P', niveauEtayage: 'PG_LEGER' },
    { id: 'par-17', seanceId: 'sea-12', eleveId: 'el-08', presence: 'P', niveauEtayage: 'AUTO' },
    { id: 'par-18', seanceId: 'sea-12', eleveId: 'el-10', presence: 'P', niveauEtayage: 'PG_LEGER' },
    { id: 'par-19', seanceId: 'sea-15', eleveId: 'el-09', presence: 'P', niveauEtayage: 'PG_FORT' },
    { id: 'par-20', seanceId: 'sea-15', eleveId: 'el-10', presence: 'P', niveauEtayage: 'PG_LEGER' },
    { id: 'par-21', seanceId: 'sea-15', eleveId: 'el-11', presence: 'P', niveauEtayage: 'AUTO' },
  ];

  const mesuresEleves: MesureEleve[] = [
    // Emma (el-02) : 5 points de pistage fluidité (courbe CBM avec droite de tendance active)
    { id: 'me-01', eleveId: 'el-02', definitionId: 'mes-fluidite-mcpm', date: shiftIsoDate(-28), fenetre: null, valeurNum: 38, analyseErreurs: 'Hésitations sur les sons complexes.' },
    { id: 'me-02', eleveId: 'el-02', definitionId: 'mes-fluidite-mcpm', date: shiftIsoDate(-21), fenetre: null, valeurNum: 42 },
    { id: 'me-03', eleveId: 'el-02', definitionId: 'mes-fluidite-mcpm', date: shiftIsoDate(-14), fenetre: null, valeurNum: 45 },
    { id: 'me-04', eleveId: 'el-02', definitionId: 'mes-fluidite-mcpm', date: shiftIsoDate(-7), fenetre: null, valeurNum: 49 },
    { id: 'me-05', eleveId: 'el-02', definitionId: 'mes-fluidite-mcpm', date: shiftIsoDate(-2), fenetre: null, valeurNum: 53 },
    // Chloé (el-04, P3) : 4 points + 1 épreuve normalisée (estNormalise: true)
    { id: 'me-06', eleveId: 'el-04', definitionId: 'mes-fluidite-mcpm', date: shiftIsoDate(-24), fenetre: null, valeurNum: 48 },
    { id: 'me-07', eleveId: 'el-04', definitionId: 'mes-fluidite-mcpm', date: shiftIsoDate(-17), fenetre: null, valeurNum: 51 },
    { id: 'me-08', eleveId: 'el-04', definitionId: 'mes-fluidite-mcpm', date: shiftIsoDate(-10), fenetre: null, valeurNum: 54 },
    { id: 'me-09', eleveId: 'el-04', definitionId: 'mes-fluidite-mcpm', date: shiftIsoDate(-4), fenetre: null, valeurNum: 58 },
    { id: 'me-10', eleveId: 'el-04', definitionId: 'mes-norm-lecture', date: shiftIsoDate(-50), fenetre: null, valeurNum: 12, analyseErreurs: 'Protocole éditeur conservé au dossier bleu.' },
    // Thomas (el-07, P3) : pistage en retard (> 7 jours) pour déclencher l'alerte Aujourd'hui
    { id: 'me-11', eleveId: 'el-07', definitionId: 'mes-decodage-pct', date: shiftIsoDate(-25), fenetre: null, valeurNum: 56, denominateur: 100 },
    { id: 'me-12', eleveId: 'el-07', definitionId: 'mes-decodage-pct', date: shiftIsoDate(-13), fenetre: null, valeurNum: 61, denominateur: 100 },
    // Rosalie (el-08) : mini-dictée accords
    { id: 'me-13', eleveId: 'el-08', definitionId: 'mes-dictee-accords', date: shiftIsoDate(-22), fenetre: null, valeurNum: 10, denominateur: 20 },
    { id: 'me-14', eleveId: 'el-08', definitionId: 'mes-dictee-accords', date: shiftIsoDate(-14), fenetre: null, valeurNum: 12, denominateur: 20 },
    { id: 'me-15', eleveId: 'el-08', definitionId: 'mes-dictee-accords', date: shiftIsoDate(-7), fenetre: null, valeurNum: 15, denominateur: 20 },
    // Émile (el-11) : faits numériques
    { id: 'me-16', eleveId: 'el-11', definitionId: 'mes-faits-num', date: shiftIsoDate(-20), fenetre: null, valeurNum: 17, denominateur: 40 },
    { id: 'me-17', eleveId: 'el-11', definitionId: 'mes-faits-num', date: shiftIsoDate(-6), fenetre: null, valeurNum: 23, denominateur: 40 },
  ];

  const objectifsMonitorage: ObjectifMonitorage[] = [
    { id: 'obj-1', eleveId: 'el-02', definitionId: 'mes-fluidite-mcpm', dateDebut: shiftIsoDate(-28), scoreDepart: 38, dateCible: shiftIsoDate(28), scoreCible: 62 },
    { id: 'obj-2', eleveId: 'el-04', definitionId: 'mes-fluidite-mcpm', dateDebut: shiftIsoDate(-24), scoreDepart: 48, dateCible: shiftIsoDate(32), scoreCible: 70 },
    { id: 'obj-3', eleveId: 'el-08', definitionId: 'mes-dictee-accords', dateDebut: shiftIsoDate(-22), scoreDepart: 10, dateCible: shiftIsoDate(20), scoreCible: 17 },
  ];

  const bilansSyntheses: BilanSynthese[] = [
    {
      id: 'bil-1', eleveId: 'el-04', type: 'avis_aide_techno', date: shiftIsoDate(-2),
      periodeDebut: shiftIsoDate(-150), periodeFin: shiftIsoDate(-2),
      doseCalculeeSnapshot: { seancesPlanifiees: 18, seancesRecues: 15, absencesEleve: 1, annulationsEcole: 2 },
      forces: 'Bonne compréhension à l’oral, motivation élevée lors de la mobilisation d’outils numériques.',
      defis: 'Coût cognitif élevé en décodage et en encodage lexical freinant la production écrite autonome.',
      progressionSynthese: 'Progression régulière en lecture (fluidité en hausse continue), mais persistance d’un écart en autonomie d’écriture justifiant l’essai structuré des fonctions d’aide.',
      recommandationsClasse: 'Offrir la synthèse vocale pour la relecture de textes et les consignes longues en classe 304.',
      recommandationsMaison: 'Favoriser la lecture partagée sans pression de vitesse ; valoriser l’usage de la rétroaction vocale.',
      avisAideTechno: {
        historiqueInterventionsPrealables: 'Suivi Palier 2 en sous-groupe (12 semaines) puis intensification Palier 3 en individuel (2 × 45 min/sem.).',
        flexibilitesEssayees: 'Règle de lecture, textes aérés, réduction ciblée du volume d’écriture, lexique illustré.',
        fonctionsAideRecommandees: ['Synthèse vocale', 'Prédiction de mots', 'Mise en évidence du mot lu'],
        logicielsEnvisages: ['WordQ'],
        planTransfertClasse: 'Modelage conjoint avec le titulaire en classe 304 puis révision autonome des productions courtes.',
      },
      statut: 'brouillon',
    },
    {
      id: 'bil-2', eleveId: 'el-02', type: 'fin_vague', date: shiftIsoDate(-1),
      periodeDebut: shiftIsoDate(-35), periodeFin: shiftIsoDate(21),
      doseCalculeeSnapshot: { seancesPlanifiees: 6, seancesRecues: 5, absencesEleve: 0, annulationsEcole: 1 },
      forces: 'Persévérance constante et réinvestissement rapide des stratégies de segmentation syllabique.',
      defis: 'Automatisation de la lecture des mots plurisyllabiques en contexte de texte long.',
      progressionSynthese: 'Gain soutenu de fluidité au pistage sur les 4 dernières semaines.',
      recommandationsClasse: 'Maintenir la règle de lecture et encourager le découpage par arcs lors des lectures autonomes.',
      recommandationsMaison: 'Courtes relectures de 10 minutes à voix haute sur des textes familiers.',
      statut: 'brouillon',
    },
  ];

  const journalCollaboration: JournalCollaboration[] = [
    { id: 'col-1', ecoleId: 'eco-erables', eleveId: 'el-04', classeId: 'cls-304', date: shiftIsoDate(-5), interlocuteurs: ['titulaire', 'parent'], objet: 'Bilan de l’essai WordQ et préparation PI', resume: 'Arrimage sur l’utilisation de la synthèse vocale lors des ateliers d’écriture en classe.', suiviPrevu: 'Révision du PI dans 3 semaines.', zoneConfidentielle: false },
    { id: 'col-2', ecoleId: 'eco-erables', classeId: 'cls-m01', date: shiftIsoDate(-9), interlocuteurs: ['titulaire'], objet: 'Rôle-conseil Palier 1 — Conscience phonologique', resume: 'Planification de 3 routines courtes de fusion phonémique en grand groupe.', zoneConfidentielle: false },
    { id: 'col-3', ecoleId: 'eco-erables', eleveId: 'el-04', date: shiftIsoDate(-15), interlocuteurs: ['orthophoniste'], objet: 'Échange clinique sur la conscience morphologique', resume: 'Notes de travail sur l’arrimage des familles de mots travaillées en clinique et à l’école.', zoneConfidentielle: true },
    { id: 'col-4', ecoleId: 'eco-stlaurent', eleveId: 'el-10', classeId: 'cls-501', date: shiftIsoDate(-6), interlocuteurs: ['titulaire', 'direction'], objet: 'Préparation de la révision du PI (Lexibar / Antidote)', resume: 'Validation des mesures d’adaptation pour les situations d’écriture de l’étape 2.', suiviPrevu: 'Rencontre PI prévue la semaine prochaine.', zoneConfidentielle: false },
  ];

  return {
    seances,
    participations,
    mesuresEleves,
    objectifsMonitorage,
    bilansSyntheses,
    journalCollaboration,
  };
}
