import type { DomaineOrtho, FenetreDepistage, ModeOrganisation, NiveauScolaire } from './orgStudent';

export type TypeMesure = 'depistage' | 'pistage' | 'normalise' | 'tache_maison';
export type UniteMesure = 'mcpm' | 'pct' | 'score_brut' | 'centile' | 'ecart_type' | 'sec' | 'qualitatif';

export interface SeuilNiveauRAI {
  vert: number;
  jaune: number;
  rouge: number;
}

/** Inclut type 'depistage' et seuilsParNiveau dès V1 (zéro migration V2) */
export interface DefinitionMesure {
  id: string;
  nom: string;
  type: TypeMesure;
  domaine: DomaineOrtho;
  unite: UniteMesure;
  denominateurDefaut?: number;
  sensPositif: 'haut' | 'bas';
  /** Si true : protocole normalisé — jamais exporté en brut (Zone Bleue) */
  estNormalise: boolean;
  seuilsParNiveau: Partial<Record<NiveauScolaire, SeuilNiveauRAI>>;
}

export interface MesureEleve {
  id: string;
  eleveId: string;
  definitionId: string;
  date: string;
  /** Prêt pour le Dépistage universel V2 (null pour pistage courant) */
  fenetre: FenetreDepistage | null;
  valeurNum?: number;
  denominateur?: number;
  valeurQual?: string;
  /** ZONE BLEUE STRICTEMENT CONFIDENTIELLE — exclue de tout export */
  analyseErreurs?: string;
}

export interface ObjectifMonitorage {
  id: string;
  eleveId: string;
  definitionId: string;
  dateDebut: string;
  scoreDepart: number;
  dateCible: string;
  scoreCible: number;
}

/** Échelle 100 % orthopédagogique non sommative (AUCUNE échelle MEQ) */
export type NiveauHabileteOrtho =
  | 'non_evalue'
  | 'modelage'
  | 'pratique_guidee'
  | 'autonome_ortho'
  | 'transfere_classe';

/** ZONE BLEUE — Instantané daté du Portrait évolutif d'habiletés */
export interface InstantaneHabiletes {
  id: string;
  eleveId: string;
  date: string;
  libelle?: string;
  evaluations: Record<string, NiveauHabileteOrtho>;
  /** ZONE BLEUE STRICTEMENT CONFIDENTIELLE */
  noteTravailConfidentielle?: string;
}

export type TypeBilan =
  | 'fin_vague'
  | 'fin_etape'
  | 'annuel'
  | 'avis_aide_techno'
  | 'prep_PI'
  | 'fiche_titulaire';

export interface DoseCalculeeSnapshot {
  seancesPlanifiees: number;
  seancesRecues: number;
  absencesEleve: number;
  annulationsEcole: number;
}

export interface AvisAideTechnoDetails {
  historiqueInterventionsPrealables: string;
  flexibilitesEssayees: string;
  fonctionsAideRecommandees: string[];
  logicielsEnvisages: string[];
  planTransfertClasse: string;
}

/** ZONE PARTAGEABLE — Résultats interprétés et contextualisés uniquement */
export interface BilanSynthese {
  id: string;
  eleveId: string;
  type: TypeBilan;
  date: string;
  periodeDebut: string;
  periodeFin: string;
  doseCalculeeSnapshot: DoseCalculeeSnapshot;
  forces: string;
  defis: string;
  progressionSynthese: string;
  recommandationsClasse: string;
  recommandationsMaison: string;
  avisAideTechno?: AvisAideTechnoDetails;
  statut: 'brouillon' | 'finalise';
}

export type TypeInterlocuteur =
  | 'titulaire'
  | 'parent'
  | 'direction'
  | 'orthophoniste'
  | 'psychologue'
  | 'tes'
  | 'autre';

export interface JournalCollaboration {
  id: string;
  ecoleId: string;
  eleveId?: string;
  classeId?: string;
  date: string;
  interlocuteurs: TypeInterlocuteur[];
  objet: string;
  resume: string;
  suiviPrevu?: string;
  zoneConfidentielle: boolean;
}

export interface NiveauEtayageConfig {
  code: string;
  libelle: string;
  libelleCourt: string;
  couleur: string;
}

export interface PinHashRecord {
  saltBase64: string;
  hashBase64: string;
  iterations: number;
}

export interface ParametresConfigurables {
  modeOrganisation: ModeOrganisation;
  libelleCycle: 'Vague' | 'Bloc' | 'Cycle';
  echelleEtayage: NiveauEtayageConfig[];
  delaiVerrouillageMin: 5 | 10 | 15;
  seuilsAlertePistageJours: { P2: number; P3: number };
  gabaritsBilanActifs: TypeBilan[];
  pinHash?: PinHashRecord;
}
