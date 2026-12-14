import type { CibleApprentissage } from '../types/schema';

export const CIBLES_MATHEMATIQUES: CibleApprentissage[] = [
  { id: 'mat-01', domaine: 'mathematiques', sousDomaine: 'Sens du nombre', libelle: 'Dénombrement et correspondance terme à terme', cyclesCibles: ['prescolaire', 'cycle1'], refPDA_optionnelle: 'PDA-MAT-ARI (Dénombrement)', estPersonnalisee: false },
  { id: 'mat-02', domaine: 'mathematiques', sousDomaine: 'Sens du nombre', libelle: 'Sens du nombre et valeur de position (groupements par 10)', cyclesCibles: ['cycle1', 'cycle2', 'cycle3'], refPDA_optionnelle: 'PDA-MAT-ARI (Valeur de position)', estPersonnalisee: false },
  { id: 'mat-03', domaine: 'mathematiques', sousDomaine: 'Sens du nombre', libelle: 'Comparaison, ordre et placement sur la droite numérique', cyclesCibles: ['cycle1', 'cycle2', 'cycle3'], refPDA_optionnelle: 'PDA-MAT-ARI (Ordre)', estPersonnalisee: false },
  { id: 'mat-04', domaine: 'mathematiques', sousDomaine: 'Sens du nombre', libelle: 'Décomposition et recomposition souple des nombres', cyclesCibles: ['cycle1', 'cycle2', 'cycle3'], estPersonnalisee: false },
  { id: 'mat-05', domaine: 'mathematiques', sousDomaine: 'Faits numériques', libelle: 'Faits numériques additifs et soustractifs (stratégies et rappel)', cyclesCibles: ['cycle1', 'cycle2'], refPDA_optionnelle: 'PDA-MAT-OPE (Faits additifs)', estPersonnalisee: false },
  { id: 'mat-06', domaine: 'mathematiques', sousDomaine: 'Faits numériques', libelle: 'Faits numériques multiplicatifs et divisifs', cyclesCibles: ['cycle2', 'cycle3'], refPDA_optionnelle: 'PDA-MAT-OPE (Faits multiplicatifs)', estPersonnalisee: false },
  { id: 'mat-07', domaine: 'mathematiques', sousDomaine: 'Opérations', libelle: 'Sens des opérations et choix de l’opération pertinente', cyclesCibles: ['cycle1', 'cycle2', 'cycle3'], refPDA_optionnelle: 'PDA-MAT-OPE (Sens des opérations)', estPersonnalisee: false },
  { id: 'mat-08', domaine: 'mathematiques', sousDomaine: 'Calcul', libelle: 'Procédures de calcul mental et algorithmes écrits', cyclesCibles: ['cycle2', 'cycle3'], refPDA_optionnelle: 'PDA-MAT-OPE (Processus de calcul)', estPersonnalisee: false },
  { id: 'mat-09', domaine: 'mathematiques', sousDomaine: 'Résolution de problèmes', libelle: 'Représentation et compréhension de situations-problèmes', cyclesCibles: ['cycle1', 'cycle2', 'cycle3'], estPersonnalisee: false },
  { id: 'mat-10', domaine: 'mathematiques', sousDomaine: 'Fractions et décimaux', libelle: 'Sens et représentation des fractions et nombres décimaux', cyclesCibles: ['cycle2', 'cycle3'], refPDA_optionnelle: 'PDA-MAT-ARI (Fractions et décimaux)', estPersonnalisee: false },
  { id: 'mat-11', domaine: 'mathematiques', sousDomaine: 'Estimation', libelle: 'Estimation et vérification de la vraisemblance d’un résultat', cyclesCibles: ['cycle2', 'cycle3'], estPersonnalisee: false },
];
