import type {
  CibleApprentissage,
  DefinitionMesure,
  DomaineOrtho,
  NiveauEtayageConfig,
  NiveauHabileteOrtho,
  ParametresConfigurables,
} from '../types/schema';
import { CIBLES_LECTURE } from './catalogLecture';
import { CIBLES_ECRITURE, CIBLES_ORAL } from './catalogEcritureOral';
import { CIBLES_MATHEMATIQUES } from './catalogMaths';
import { CIBLES_AIDES_TECHNO, CIBLES_AUTOREGULATION } from './catalogTechAutoreg';

export const DOMAINES_ORTHO: Array<{ id: DomaineOrtho; libelle: string; libelleCourt: string }> = [
  { id: 'lecture', libelle: 'Lecture', libelleCourt: 'Lecture' },
  { id: 'ecriture', libelle: 'Écriture', libelleCourt: 'Écriture' },
  { id: 'mathematiques', libelle: 'Mathématique', libelleCourt: 'Maths' },
  { id: 'aides_techno', libelle: 'Aides technologiques', libelleCourt: 'Aides techno' },
  { id: 'autoregulation', libelle: 'Autorégulation / Stratégies', libelleCourt: 'Autorégul.' },
  { id: 'oral', libelle: 'Communication orale', libelleCourt: 'Oral' },
];

/** Échelle 100 % orthopédagogique non sommative (AUCUNE échelle MEQ) */
export const ECHELLE_HABILETE_ORTHO: Array<{
  id: NiveauHabileteOrtho;
  rang: number | null;
  libelle: string;
  libelleCourt: string;
}> = [
  { id: 'non_evalue', rang: null, libelle: 'Non évalué / N/A', libelleCourt: 'N/A' },
  { id: 'modelage', rang: 1, libelle: 'Modelage (fort étayage)', libelleCourt: 'Modelage' },
  { id: 'pratique_guidee', rang: 2, libelle: 'Pratique guidée', libelleCourt: 'Guidée' },
  { id: 'autonome_ortho', rang: 3, libelle: 'Autonome (en ortho)', libelleCourt: 'Autonome' },
  { id: 'transfere_classe', rang: 4, libelle: 'Transféré en classe', libelleCourt: 'Transféré' },
];

export const ECHELLE_ETAYAGE_4_NIVEAUX: NiveauEtayageConfig[] = [
  { code: 'MOD', libelle: 'Modelage', libelleCourt: 'Modelage', couleur: 'slate' },
  { code: 'PG_FORT', libelle: 'Pratique guidée (fort étayage)', libelleCourt: 'Guidée +', couleur: 'indigo-soft' },
  { code: 'PG_LEGER', libelle: 'Pratique guidée (léger étayage)', libelleCourt: 'Guidée -', couleur: 'indigo' },
  { code: 'AUTO', libelle: 'Pratique autonome', libelleCourt: 'Autonome', couleur: 'emerald' },
];

export const ECHELLE_ETAYAGE_3_NIVEAUX: NiveauEtayageConfig[] = [
  { code: 'AIDE', libelle: 'Avec aide', libelleCourt: 'Avec aide', couleur: 'slate' },
  { code: 'PROG', libelle: 'En progression', libelleCourt: 'Progression', couleur: 'indigo' },
  { code: 'AUTO', libelle: 'Autonome', libelleCourt: 'Autonome', couleur: 'emerald' },
];

export const CATALOGUE_CIBLES_QUEBEC: CibleApprentissage[] = [
  ...CIBLES_LECTURE,
  ...CIBLES_ECRITURE,
  ...CIBLES_MATHEMATIQUES,
  ...CIBLES_AIDES_TECHNO,
  ...CIBLES_AUTOREGULATION,
  ...CIBLES_ORAL,
];

/** Sondes CBM et définitions de mesures (incluant dépistage prêt V2 et protocole normalisé) */
export const DEFAULT_MEASURES: DefinitionMesure[] = [
  {
    id: 'mes-fluidite-mcpm',
    nom: 'Sonde fluidité lecture (MCPM)',
    type: 'pistage',
    domaine: 'lecture',
    unite: 'mcpm',
    sensPositif: 'haut',
    estNormalise: false,
    seuilsParNiveau: {
      '1re': { vert: 30, jaune: 20, rouge: 12 },
      '2e': { vert: 65, jaune: 45, rouge: 30 },
      '3e': { vert: 90, jaune: 70, rouge: 50 },
      '4e': { vert: 110, jaune: 85, rouge: 65 },
    },
  },
  {
    id: 'mes-decodage-pct',
    nom: 'Précision décodage (mots/pseudomots)',
    type: 'pistage',
    domaine: 'lecture',
    unite: 'pct',
    denominateurDefaut: 100,
    sensPositif: 'haut',
    estNormalise: false,
    seuilsParNiveau: {
      '1re': { vert: 85, jaune: 70, rouge: 55 },
      '2e': { vert: 92, jaune: 80, rouge: 65 },
    },
  },
  {
    id: 'mes-dictee-accords',
    nom: 'Mini-dictée ciblée (accords GN/verbe)',
    type: 'pistage',
    domaine: 'ecriture',
    unite: 'score_brut',
    denominateurDefaut: 20,
    sensPositif: 'haut',
    estNormalise: false,
    seuilsParNiveau: {
      '3e': { vert: 16, jaune: 12, rouge: 8 },
      '4e': { vert: 17, jaune: 13, rouge: 9 },
    },
  },
  {
    id: 'mes-faits-num',
    nom: 'Sonde faits numériques (2 min)',
    type: 'pistage',
    domaine: 'mathematiques',
    unite: 'score_brut',
    denominateurDefaut: 40,
    sensPositif: 'haut',
    estNormalise: false,
    seuilsParNiveau: {
      '3e': { vert: 26, jaune: 18, rouge: 12 },
      '4e': { vert: 30, jaune: 22, rouge: 15 },
      '5e': { vert: 34, jaune: 25, rouge: 18 },
    },
  },
  {
    id: 'mes-depistage-lecture-v2',
    nom: 'Dépistage universel — Fluidité de classe',
    type: 'depistage',
    domaine: 'lecture',
    unite: 'mcpm',
    sensPositif: 'haut',
    estNormalise: false,
    seuilsParNiveau: {
      '1re': { vert: 25, jaune: 15, rouge: 8 },
      '2e': { vert: 60, jaune: 40, rouge: 25 },
      '3e': { vert: 85, jaune: 65, rouge: 45 },
    },
  },
  {
    id: 'mes-norm-lecture',
    nom: 'Épreuve normalisée de lecture (protocole éditeur)',
    type: 'normalise',
    domaine: 'lecture',
    unite: 'centile',
    sensPositif: 'haut',
    estNormalise: true,
    seuilsParNiveau: {},
  },
];

export const DEFAULT_PARAMETRES: ParametresConfigurables = {
  modeOrganisation: 'rai_vagues',
  libelleCycle: 'Bloc',
  echelleEtayage: ECHELLE_ETAYAGE_4_NIVEAUX,
  delaiVerrouillageMin: 10,
  seuilsAlertePistageJours: { P2: 14, P3: 7 },
  gabaritsBilanActifs: [
    'fin_vague',
    'fin_etape',
    'annuel',
    'avis_aide_techno',
    'prep_PI',
    'fiche_titulaire',
  ],
};
