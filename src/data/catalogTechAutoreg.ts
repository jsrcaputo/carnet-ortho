import type { CibleApprentissage } from '../types/schema';

export const CIBLES_AIDES_TECHNO: CibleApprentissage[] = [
  { id: 'tec-01', domaine: 'aides_techno', sousDomaine: 'Environnement numérique', libelle: 'Maîtrise de base du poste ou de la tablette et gestion des fichiers', cyclesCibles: ['cycle2', 'cycle3'], estPersonnalisee: false },
  { id: 'tec-02', domaine: 'aides_techno', sousDomaine: 'Lecture assistée', libelle: 'Utilisation de la synthèse vocale pour la rétroaction en lecture', cyclesCibles: ['cycle2', 'cycle3'], estPersonnalisee: false },
  { id: 'tec-03', domaine: 'aides_techno', sousDomaine: 'Lecture assistée', libelle: 'Réglage autonome de la vitesse et de la mise en évidence du mot lu', cyclesCibles: ['cycle2', 'cycle3'], estPersonnalisee: false },
  { id: 'tec-04', domaine: 'aides_techno', sousDomaine: 'Écriture assistée', libelle: 'Utilisation de la prédiction de mots en situation d’écriture', cyclesCibles: ['cycle2', 'cycle3'], estPersonnalisee: false },
  { id: 'tec-05', domaine: 'aides_techno', sousDomaine: 'Écriture assistée', libelle: 'Sélection critique du mot prédit (écoute préalable avant choix)', cyclesCibles: ['cycle2', 'cycle3'], estPersonnalisee: false },
  { id: 'tec-06', domaine: 'aides_techno', sousDomaine: 'Révision assistée', libelle: 'Utilisation stratégique du correcteur orthographique et grammatical', cyclesCibles: ['cycle2', 'cycle3'], estPersonnalisee: false },
  { id: 'tec-07', domaine: 'aides_techno', sousDomaine: 'Organisation', libelle: 'Organisation d’un document numérique (structuration, mise en page)', cyclesCibles: ['cycle2', 'cycle3'], estPersonnalisee: false },
  { id: 'tec-08', domaine: 'aides_techno', sousDomaine: 'Dictée vocale', libelle: 'Recours à la dictée vocale et révision du texte généré', cyclesCibles: ['cycle2', 'cycle3'], estPersonnalisee: false },
  { id: 'tec-09', domaine: 'aides_techno', sousDomaine: 'Transfert', libelle: 'Mobilisation autonome des fonctions d’aide en classe et en évaluation', cyclesCibles: ['cycle2', 'cycle3'], estPersonnalisee: false },
];

export const CIBLES_AUTOREGULATION: CibleApprentissage[] = [
  { id: 'aut-01', domaine: 'autoregulation', sousDomaine: 'Mise en route', libelle: 'Mise en route et décodage autonome des consignes', cyclesCibles: ['prescolaire', 'cycle1', 'cycle2', 'cycle3'], estPersonnalisee: false },
  { id: 'aut-02', domaine: 'autoregulation', sousDomaine: 'Planification', libelle: 'Planification des étapes d’une tâche complexe', cyclesCibles: ['cycle1', 'cycle2', 'cycle3'], estPersonnalisee: false },
  { id: 'aut-03', domaine: 'autoregulation', sousDomaine: 'Attention', libelle: 'Maintien de l’attention et gestion des distracteurs', cyclesCibles: ['prescolaire', 'cycle1', 'cycle2', 'cycle3'], estPersonnalisee: false },
  { id: 'aut-04', domaine: 'autoregulation', sousDomaine: 'Outils de référence', libelle: 'Recours aux aides visuelles, référentiels et listes de vérification', cyclesCibles: ['cycle1', 'cycle2', 'cycle3'], estPersonnalisee: false },
  { id: 'aut-05', domaine: 'autoregulation', sousDomaine: 'Contrôle', libelle: 'Vérification et autoévaluation de sa démarche', cyclesCibles: ['cycle2', 'cycle3'], estPersonnalisee: false },
  { id: 'aut-06', domaine: 'autoregulation', sousDomaine: 'Persévérance', libelle: 'Gestion de la frustration et persévérance devant l’erreur', cyclesCibles: ['prescolaire', 'cycle1', 'cycle2', 'cycle3'], estPersonnalisee: false },
  { id: 'aut-07', domaine: 'autoregulation', sousDomaine: 'Demande d’aide', libelle: 'Demande d’aide ciblée et pertinente au moment opportun', cyclesCibles: ['cycle1', 'cycle2', 'cycle3'], estPersonnalisee: false },
  { id: 'aut-08', domaine: 'autoregulation', sousDomaine: 'Gestion du temps', libelle: 'Gestion du temps alloué à une tâche avec repères visuels', cyclesCibles: ['cycle2', 'cycle3'], estPersonnalisee: false },
  { id: 'aut-09', domaine: 'autoregulation', sousDomaine: 'Métacognition', libelle: 'Verbalisation métacognitive des stratégies utilisées', cyclesCibles: ['cycle1', 'cycle2', 'cycle3'], estPersonnalisee: false },
];
