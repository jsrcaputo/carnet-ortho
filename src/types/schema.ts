import type {
  AnneeScolaire,
  ClasseTitulaire,
  Ecole,
  Eleve,
  HistoriquePalier,
} from './orgStudent';
import type {
  CibleApprentissage,
  DispositifIntervention,
  InscriptionDispositif,
  ParticipationSeance,
  Seance,
  VagueIntervention,
} from './intervention';
import type {
  BilanSynthese,
  DefinitionMesure,
  InstantaneHabiletes,
  JournalCollaboration,
  MesureEleve,
  ObjectifMonitorage,
  ParametresConfigurables,
} from './assessment';

export * from './orgStudent';
export * from './intervention';
export * from './assessment';

/** Contenu complet d'un coffre .ortholock (schemaVersion 1, prêt pour V2 sans migration) */
export interface VaultPayload {
  schemaVersion: 1;
  ecoles: Ecole[];
  anneesScolaires: AnneeScolaire[];
  classesTitulaires: ClasseTitulaire[];
  eleves: Eleve[];
  historiquesPaliers: HistoriquePalier[];
  vagues: VagueIntervention[];
  dispositifs: DispositifIntervention[];
  inscriptions: InscriptionDispositif[];
  cibles: CibleApprentissage[];
  seances: Seance[];
  participations: ParticipationSeance[];
  definitionsMesures: DefinitionMesure[];
  mesuresEleves: MesureEleve[];
  objectifsMonitorage: ObjectifMonitorage[];
  instantanesHabiletes: InstantaneHabiletes[];
  bilansSyntheses: BilanSynthese[];
  journalCollaboration: JournalCollaboration[];
  parametres: ParametresConfigurables;
}

/** Enveloppe chiffrée AES-256-GCM + PBKDF2-SHA256 stockée dans le fichier .ortholock */
export interface OrtholockEnvelope {
  format: 'carnet-ortho-vault';
  envelopeVersion: 1;
  schemaVersion: 1;
  kdf: 'PBKDF2-SHA256';
  iterations: 310_000;
  cipher: 'AES-256-GCM';
  saltBase64: string;
  ivBase64: string;
  ciphertextBase64: string;
  savedAt: string;
}

/** Type utilitaire marquant explicitement les données de la Zone Partageable */
export type ShareableZoneOnly<T> = Omit<
  T,
  'microNoteConfidentielle' | 'analyseErreurs' | 'noteTravailConfidentielle'
>;
