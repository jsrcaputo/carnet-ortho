import type { DomaineOrtho, PalierRAI } from './orgStudent';

export interface VagueIntervention {
  id: string;
  ecoleId: string;
  anneeId: string;
  nom: string;
  dateDebut: string;
  dateFin: string;
  dureeSemaines: number;
  statut: 'planifiee' | 'en_cours' | 'cloturee';
}

export interface PlageHoraire {
  jourCycle: number;
  heureDebut: string;
}

export interface DispositifIntervention {
  id: string;
  vagueId: string;
  ecoleId: string;
  nom: string;
  typeModalite: 'sous_groupe' | 'individuel' | 'coenseignement';
  palier: PalierRAI;
  domainePrincipal: DomaineOrtho;
  ciblesIds: string[];
  frequenceHebdoPrevue: number;
  dureeMinutesPrevue: number;
  plagesHoraires: PlageHoraire[];
}

export type VerdictSortieDispositif =
  | 'objectif_atteint_P1'
  | 'maintien_P2'
  | 'intensification_P3'
  | 'changement_groupe'
  | 'depart_ecole';

export interface InscriptionDispositif {
  id: string;
  dispositifId: string;
  eleveId: string;
  dateEntree: string;
  dateSortie: string | null;
  verdictSortie?: VerdictSortieDispositif;
}

export type CycleScolaire = 'prescolaire' | 'cycle1' | 'cycle2' | 'cycle3';

export interface CibleApprentissage {
  id: string;
  domaine: DomaineOrtho;
  sousDomaine: string;
  libelle: string;
  cyclesCibles: CycleScolaire[];
  refPDA_optionnelle?: string;
  estPersonnalisee: boolean;
}

export type StatutSeance = 'tenue' | 'annulee_ecole' | 'annulee_ortho' | 'conge_pedago';
export type CodePresence = 'P' | 'A' | 'R' | 'S';

export interface Seance {
  id: string;
  dispositifId: string;
  date: string;
  dureeReelleMin: number;
  statut: StatutSeance;
  motifAnnulation?: string;
  ciblesIds: string[];
  materiel?: string;
  prochaineEtape: string;
}

export interface ParticipationSeance {
  id: string;
  seanceId: string;
  eleveId: string;
  presence: CodePresence;
  niveauEtayage?: string;
  /** ZONE BLEUE STRICTEMENT CONFIDENTIELLE — exclue de tout export */
  microNoteConfidentielle?: string;
}
