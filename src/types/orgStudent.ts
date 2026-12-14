export type DomaineOrtho =
  | 'lecture'
  | 'ecriture'
  | 'mathematiques'
  | 'aides_techno'
  | 'autoregulation'
  | 'oral';

export type PalierRAI = 1 | 2 | 3;

export type NiveauScolaire =
  | 'P4'
  | 'P5'
  | '1re'
  | '2e'
  | '3e'
  | '4e'
  | '5e'
  | '6e'
  | 'multiniveau'
  | 'adaptation';

export type FenetreDepistage = 'automne' | 'hiver' | 'printemps';
export type ModeOrganisation = 'rai_vagues' | 'continu_retrait' | 'hybride';
export type NavViewId = 'aujourdhui' | 'vagues' | 'eleves' | 'bilans' | 'parametres';
export type SessionPosteMode = 'partage_ram' | 'personnel';

export interface Ecole {
  id: string;
  nom: string;
  cycleHoraireJours: 5 | 9 | 10;
}

export interface EtapeScolaire {
  numero: 1 | 2 | 3;
  dateDebut: string;
  dateFin: string;
}

export interface AnneeScolaire {
  id: string;
  libelle: string;
  etapes: EtapeScolaire[];
}

/** Inclus dès V1 pour ancrer les fiches transfert et préparer le Portrait de classe V2 */
export interface ClasseTitulaire {
  id: string;
  ecoleId: string;
  anneeId: string;
  nomGroupe: string;
  niveau: NiveauScolaire;
  nomTitulaire: string;
}

export interface AideTechnologique {
  id: string;
  logiciel: string;
  fonctionsAide: string[];
  statut: 'essai' | 'valide';
  dateDebut: string;
  notesTransfert?: string;
}

/**
 * Verrou Loi 21 : l'orthopédagogue ne pose aucun diagnostic.
 * Ce champ isolé consigne uniquement une conclusion reçue d'un professionnel habilité.
 */
export interface InfoExterneRecue {
  id: string;
  sourceProfessionnelle: string;
  dateDocument: string;
  resume: string;
}

export interface AdaptationPI {
  id: string;
  categorie: 'flexibilite' | 'adaptation' | 'modification';
  libelle: string;
}

export interface Eleve {
  id: string;
  codeDiscret: string;
  prenom: string;
  nom: string;
  ecoleId: string;
  classeActuelleId: string;
  consentementEclaire: {
    statut: 'non_demande' | 'en_attente' | 'signe' | 'refuse';
    date?: string;
  };
  aPlanIntervention: boolean;
  dateRevisionPI?: string;
  aidesTechno: AideTechnologique[];
  adaptationsPI: AdaptationPI[];
  /** Conclusion/diagnostic externe (source professionnelle uniquement — Loi 21) */
  infosExternesRecues: InfoExterneRecue[];
  /** Blocs modulaires activés dans le Portrait évolutif d'habiletés */
  blocsHabiletesActifs: DomaineOrtho[];
  /** Synthèse interprétée poussée volontairement vers Zone Partageable */
  syntheseHabiletesPartageable?: {
    dateMiseAJour: string;
    texte: string;
  };
  statutArchive: boolean;
}

export interface HistoriquePalier {
  id: string;
  eleveId: string;
  domaine: Exclude<DomaineOrtho, 'aides_techno'>;
  palier: PalierRAI;
  dateDebut: string;
  dateFin: string | null;
  motifTransition: string;
}
