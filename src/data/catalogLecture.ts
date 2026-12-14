import type { CibleApprentissage } from '../types/schema';

export const CIBLES_LECTURE: CibleApprentissage[] = [
  { id: 'lec-01', domaine: 'lecture', sousDomaine: 'Conscience phonologique', libelle: 'Conscience phonémique (segmentation et fusion de phonèmes)', cyclesCibles: ['prescolaire', 'cycle1'], refPDA_optionnelle: 'PDA-FRA-LEC (Conscience phonologique)', estPersonnalisee: false },
  { id: 'lec-02', domaine: 'lecture', sousDomaine: 'Décodage', libelle: 'Correspondances graphèmes-phonèmes simples', cyclesCibles: ['prescolaire', 'cycle1'], refPDA_optionnelle: 'PDA-FRA-LEC (Correspondances)', estPersonnalisee: false },
  { id: 'lec-03', domaine: 'lecture', sousDomaine: 'Décodage', libelle: 'Graphèmes complexes et règles contextuelles (ou, on, ch, c/g)', cyclesCibles: ['cycle1', 'cycle2'], refPDA_optionnelle: 'PDA-FRA-LEC (Graphèmes complexes)', estPersonnalisee: false },
  { id: 'lec-04', domaine: 'lecture', sousDomaine: 'Décodage', libelle: 'Décodage de pseudomots (voie d’assemblage)', cyclesCibles: ['cycle1', 'cycle2'], estPersonnalisee: false },
  { id: 'lec-05', domaine: 'lecture', sousDomaine: 'Reconnaissance', libelle: 'Reconnaissance orthographique rapide de mots fréquents', cyclesCibles: ['cycle1', 'cycle2'], refPDA_optionnelle: 'PDA-FRA-LEC (Voie d’adressage)', estPersonnalisee: false },
  { id: 'lec-06', domaine: 'lecture', sousDomaine: 'Décodage', libelle: 'Décodage de mots plurisyllabiques et structures complexes', cyclesCibles: ['cycle1', 'cycle2', 'cycle3'], estPersonnalisee: false },
  { id: 'lec-07', domaine: 'lecture', sousDomaine: 'Fluidité', libelle: 'Fluidité — précision en lecture à voix haute', cyclesCibles: ['cycle1', 'cycle2', 'cycle3'], refPDA_optionnelle: 'PDA-FRA-LEC (Fluidité)', estPersonnalisee: false },
  { id: 'lec-08', domaine: 'lecture', sousDomaine: 'Fluidité', libelle: 'Fluidité — vitesse adaptée et prosodie', cyclesCibles: ['cycle1', 'cycle2', 'cycle3'], refPDA_optionnelle: 'PDA-FRA-LEC (Fluidité)', estPersonnalisee: false },
  { id: 'lec-09', domaine: 'lecture', sousDomaine: 'Compréhension', libelle: 'Compréhension littérale (repérage d’idées explicites)', cyclesCibles: ['cycle1', 'cycle2', 'cycle3'], refPDA_optionnelle: 'PDA-FRA-LEC (Compréhension)', estPersonnalisee: false },
  { id: 'lec-10', domaine: 'lecture', sousDomaine: 'Compréhension', libelle: 'Compréhension inférentielle (liens implicites et reprises)', cyclesCibles: ['cycle2', 'cycle3'], refPDA_optionnelle: 'PDA-FRA-LEC (Inférences)', estPersonnalisee: false },
  { id: 'lec-11', domaine: 'lecture', sousDomaine: 'Stratégies', libelle: 'Contrôle de la compréhension et stratégies de dépannage', cyclesCibles: ['cycle2', 'cycle3'], refPDA_optionnelle: 'PDA-FRA-LEC (Gestion de la compréhension)', estPersonnalisee: false },
  { id: 'lec-12', domaine: 'lecture', sousDomaine: 'Morphologie', libelle: 'Repérage d’indices morphologiques (préfixes, suffixes, familles)', cyclesCibles: ['cycle2', 'cycle3'], refPDA_optionnelle: 'PDA-FRA-LEC (Morphologie)', estPersonnalisee: false },
];
