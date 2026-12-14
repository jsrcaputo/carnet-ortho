import type { CibleApprentissage } from '../types/schema';

export const CIBLES_ECRITURE: CibleApprentissage[] = [
  { id: 'ecr-01', domaine: 'ecriture', sousDomaine: 'Graphomotricité', libelle: 'Geste graphique, lisibilité et endurance motrice', cyclesCibles: ['prescolaire', 'cycle1', 'cycle2'], estPersonnalisee: false },
  { id: 'ecr-02', domaine: 'ecriture', sousDomaine: 'Encodage', libelle: 'Encodage phonologique fidèle (correspondance sons-lettres)', cyclesCibles: ['prescolaire', 'cycle1'], refPDA_optionnelle: 'PDA-FRA-ECR (Orthographe d’usage)', estPersonnalisee: false },
  { id: 'ecr-03', domaine: 'ecriture', sousDomaine: 'Orthographe lexicale', libelle: 'Orthographe lexicale des mots fréquents de son cycle', cyclesCibles: ['cycle1', 'cycle2', 'cycle3'], refPDA_optionnelle: 'PDA-FRA-ECR (Lexique)', estPersonnalisee: false },
  { id: 'ecr-04', domaine: 'ecriture', sousDomaine: 'Orthographe lexicale', libelle: 'Règles contextuelles (m/b/p, c/ç, g/gu, s/ss)', cyclesCibles: ['cycle1', 'cycle2', 'cycle3'], estPersonnalisee: false },
  { id: 'ecr-05', domaine: 'ecriture', sousDomaine: 'Segmentation', libelle: 'Segmentation des mots et respect des frontières lexicales', cyclesCibles: ['cycle1', 'cycle2'], estPersonnalisee: false },
  { id: 'ecr-06', domaine: 'ecriture', sousDomaine: 'Orthographe grammaticale', libelle: 'Accord dans le groupe du nom (genre et nombre)', cyclesCibles: ['cycle1', 'cycle2', 'cycle3'], refPDA_optionnelle: 'PDA-FRA-ECR (Accords GN)', estPersonnalisee: false },
  { id: 'ecr-07', domaine: 'ecriture', sousDomaine: 'Orthographe grammaticale', libelle: 'Accord du verbe avec son sujet', cyclesCibles: ['cycle2', 'cycle3'], refPDA_optionnelle: 'PDA-FRA-ECR (Accord verbe)', estPersonnalisee: false },
  { id: 'ecr-08', domaine: 'ecriture', sousDomaine: 'Orthographe grammaticale', libelle: 'Distinction des homophones grammaticaux usuels (a/à, son/sont)', cyclesCibles: ['cycle2', 'cycle3'], refPDA_optionnelle: 'PDA-FRA-ECR (Homophones)', estPersonnalisee: false },
  { id: 'ecr-09', domaine: 'ecriture', sousDomaine: 'Processus d’écriture', libelle: 'Planification et organisation des idées avant la rédaction', cyclesCibles: ['cycle2', 'cycle3'], refPDA_optionnelle: 'PDA-FRA-ECR (Planification)', estPersonnalisee: false },
  { id: 'ecr-10', domaine: 'ecriture', sousDomaine: 'Syntaxe', libelle: 'Structure de phrase complète et ponctuation de base', cyclesCibles: ['cycle1', 'cycle2', 'cycle3'], refPDA_optionnelle: 'PDA-FRA-ECR (Syntaxe et ponctuation)', estPersonnalisee: false },
  { id: 'ecr-11', domaine: 'ecriture', sousDomaine: 'Révision', libelle: 'Révision et autocorrection guidée à l’aide d’un code de correction', cyclesCibles: ['cycle2', 'cycle3'], refPDA_optionnelle: 'PDA-FRA-ECR (Révision)', estPersonnalisee: false },
];

export const CIBLES_ORAL: CibleApprentissage[] = [
  { id: 'ora-01', domaine: 'oral', sousDomaine: 'Compréhension orale', libelle: 'Compréhension de consignes orales complexes à plusieurs étapes', cyclesCibles: ['prescolaire', 'cycle1', 'cycle2'], refPDA_optionnelle: 'PDA-FRA-ORA (Écoute)', estPersonnalisee: false },
  { id: 'ora-02', domaine: 'oral', sousDomaine: 'Compréhension orale', libelle: 'Compréhension d’un récit ou d’un texte lu à voix haute', cyclesCibles: ['prescolaire', 'cycle1', 'cycle2'], estPersonnalisee: false },
  { id: 'ora-03', domaine: 'oral', sousDomaine: 'Lexique', libelle: 'Précision et évocation du vocabulaire scolaire', cyclesCibles: ['prescolaire', 'cycle1', 'cycle2', 'cycle3'], estPersonnalisee: false },
  { id: 'ora-04', domaine: 'oral', sousDomaine: 'Discours', libelle: 'Structuration du discours narratif ou explicatif', cyclesCibles: ['cycle1', 'cycle2', 'cycle3'], estPersonnalisee: false },
  { id: 'ora-05', domaine: 'oral', sousDomaine: 'Syntaxe orale', libelle: 'Formulation d’idées en phrases complètes et cohérentes', cyclesCibles: ['prescolaire', 'cycle1', 'cycle2'], estPersonnalisee: false },
  { id: 'ora-06', domaine: 'oral', sousDomaine: 'Interaction', libelle: 'Prise de parole et respect du tour de rôle en sous-groupe', cyclesCibles: ['prescolaire', 'cycle1', 'cycle2', 'cycle3'], estPersonnalisee: false },
  { id: 'ora-07', domaine: 'oral', sousDomaine: 'Reformulation', libelle: 'Reformulation d’une consigne ou d’une idée dans ses propres mots', cyclesCibles: ['cycle1', 'cycle2', 'cycle3'], estPersonnalisee: false },
  { id: 'ora-08', domaine: 'oral', sousDomaine: 'Interaction', libelle: 'Écoute active et réponse pertinente aux propos des pairs', cyclesCibles: ['cycle2', 'cycle3'], estPersonnalisee: false },
];
