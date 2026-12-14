import type {
  DispositifIntervention,
  HistoriquePalier,
  InscriptionDispositif,
  VagueIntervention,
} from '../types/schema';
import { shiftIsoDate } from './demoStudents';

export function buildDemoWavesAndGroups(): {
  vagues: VagueIntervention[];
  dispositifs: DispositifIntervention[];
  inscriptions: InscriptionDispositif[];
  historiquesPaliers: HistoriquePalier[];
} {
  const vagues: VagueIntervention[] = [
    {
      id: 'vag-1', ecoleId: 'eco-erables', anneeId: '2026-2027',
      nom: 'Bloc 1 — Automne', dateDebut: shiftIsoDate(-35), dateFin: shiftIsoDate(21),
      dureeSemaines: 8, statut: 'en_cours',
    },
  ];

  const dispositifs: DispositifIntervention[] = [
    {
      id: 'disp-lec-p2', vagueId: 'vag-1', ecoleId: 'eco-erables',
      nom: 'Sous-groupe Décodage & Fluidité (1re–2e)',
      typeModalite: 'sous_groupe', palier: 2, domainePrincipal: 'lecture',
      ciblesIds: ['lec-03', 'lec-06', 'lec-07', 'lec-08'],
      frequenceHebdoPrevue: 3, dureeMinutesPrevue: 45,
      plagesHoraires: [{ jourCycle: 1, heureDebut: '08:30' }, { jourCycle: 3, heureDebut: '08:30' }, { jourCycle: 5, heureDebut: '10:15' }],
    },
    {
      id: 'disp-ind-p3-chloe', vagueId: 'vag-1', ecoleId: 'eco-erables',
      nom: 'Suivi individuel — Lecture & Aides techno',
      typeModalite: 'individuel', palier: 3, domainePrincipal: 'aides_techno',
      ciblesIds: ['lec-06', 'ecr-06', 'tec-02', 'tec-04'],
      frequenceHebdoPrevue: 2, dureeMinutesPrevue: 45,
      plagesHoraires: [{ jourCycle: 2, heureDebut: '09:15' }, { jourCycle: 4, heureDebut: '13:15' }],
    },
    {
      id: 'disp-coens-m01', vagueId: 'vag-1', ecoleId: 'eco-erables',
      nom: 'Coenseignement — Conscience phonologique (M-01)',
      typeModalite: 'coenseignement', palier: 1, domainePrincipal: 'lecture',
      ciblesIds: ['lec-01', 'lec-02', 'ora-01'],
      frequenceHebdoPrevue: 1, dureeMinutesPrevue: 45,
      plagesHoraires: [{ jourCycle: 2, heureDebut: '10:30' }],
    },
    {
      id: 'disp-ecr-p2', vagueId: 'vag-1', ecoleId: 'eco-stlaurent',
      nom: 'Sous-groupe Accords & Révision (3e–4e)',
      typeModalite: 'sous_groupe', palier: 2, domainePrincipal: 'ecriture',
      ciblesIds: ['ecr-06', 'ecr-07', 'ecr-11'],
      frequenceHebdoPrevue: 2, dureeMinutesPrevue: 45,
      plagesHoraires: [{ jourCycle: 1, heureDebut: '13:30' }, { jourCycle: 6, heureDebut: '10:15' }],
    },
    {
      id: 'disp-mat-p2', vagueId: 'vag-1', ecoleId: 'eco-stlaurent',
      nom: 'Sous-groupe Sens du nombre & Faits (4e–5e)',
      typeModalite: 'sous_groupe', palier: 2, domainePrincipal: 'mathematiques',
      ciblesIds: ['mat-02', 'mat-05', 'mat-06', 'mat-09'],
      frequenceHebdoPrevue: 2, dureeMinutesPrevue: 45,
      plagesHoraires: [{ jourCycle: 3, heureDebut: '13:30' }, { jourCycle: 8, heureDebut: '09:00' }],
    },
  ];

  const entree = shiftIsoDate(-35);
  const inscriptions: InscriptionDispositif[] = [
    { id: 'ins-1', dispositifId: 'disp-lec-p2', eleveId: 'el-01', dateEntree: entree, dateSortie: null },
    { id: 'ins-2', dispositifId: 'disp-lec-p2', eleveId: 'el-02', dateEntree: entree, dateSortie: null },
    { id: 'ins-3', dispositifId: 'disp-lec-p2', eleveId: 'el-03', dateEntree: entree, dateSortie: null },
    { id: 'ins-4', dispositifId: 'disp-lec-p2', eleveId: 'el-07', dateEntree: entree, dateSortie: null },
    { id: 'ins-5', dispositifId: 'disp-ind-p3-chloe', eleveId: 'el-04', dateEntree: entree, dateSortie: null },
    { id: 'ins-6', dispositifId: 'disp-coens-m01', eleveId: 'el-06', dateEntree: entree, dateSortie: null },
    { id: 'ins-7', dispositifId: 'disp-ecr-p2', eleveId: 'el-05', dateEntree: entree, dateSortie: null },
    { id: 'ins-8', dispositifId: 'disp-ecr-p2', eleveId: 'el-08', dateEntree: entree, dateSortie: null },
    { id: 'ins-9', dispositifId: 'disp-ecr-p2', eleveId: 'el-10', dateEntree: entree, dateSortie: null },
    { id: 'ins-10', dispositifId: 'disp-mat-p2', eleveId: 'el-09', dateEntree: entree, dateSortie: null },
    { id: 'ins-11', dispositifId: 'disp-mat-p2', eleveId: 'el-10', dateEntree: entree, dateSortie: null },
    { id: 'ins-12', dispositifId: 'disp-mat-p2', eleveId: 'el-11', dateEntree: entree, dateSortie: null },
  ];

  const historiquesPaliers: HistoriquePalier[] = [
    { id: 'hp-1', eleveId: 'el-01', domaine: 'lecture', palier: 2, dateDebut: shiftIsoDate(-60), dateFin: null, motifTransition: 'Difficultés de décodage des graphèmes complexes' },
    { id: 'hp-2', eleveId: 'el-02', domaine: 'lecture', palier: 2, dateDebut: shiftIsoDate(-60), dateFin: null, motifTransition: 'Fluidité sous le seuil attendu au dépistage d’automne' },
    { id: 'hp-3', eleveId: 'el-03', domaine: 'lecture', palier: 2, dateDebut: shiftIsoDate(-45), dateFin: null, motifTransition: 'Suivi ciblé amorcé en attente du retour de consentement signé' },
    { id: 'hp-4', eleveId: 'el-04', domaine: 'lecture', palier: 2, dateDebut: shiftIsoDate(-150), dateFin: shiftIsoDate(-45), motifTransition: 'Réponse partielle au Palier 2 malgré bonne assiduité' },
    { id: 'hp-5', eleveId: 'el-04', domaine: 'lecture', palier: 3, dateDebut: shiftIsoDate(-44), dateFin: null, motifTransition: 'Intensification Palier 3 et mise à l’essai d’aides technologiques' },
    { id: 'hp-6', eleveId: 'el-05', domaine: 'ecriture', palier: 2, dateDebut: shiftIsoDate(-55), dateFin: null, motifTransition: 'Accords dans le groupe du nom à consolider' },
    { id: 'hp-7', eleveId: 'el-06', domaine: 'lecture', palier: 1, dateDebut: shiftIsoDate(-40), dateFin: null, motifTransition: 'Observation et prévention en coenseignement M-01' },
    { id: 'hp-8', eleveId: 'el-07', domaine: 'lecture', palier: 3, dateDebut: shiftIsoDate(-50), dateFin: null, motifTransition: 'Décodage lent nécessitant étayage soutenu et pistage hebdomadaire' },
    { id: 'hp-9', eleveId: 'el-08', domaine: 'ecriture', palier: 2, dateDebut: shiftIsoDate(-55), dateFin: null, motifTransition: 'Révision grammaticale en contexte de production écrite' },
    { id: 'hp-10', eleveId: 'el-09', domaine: 'mathematiques', palier: 2, dateDebut: shiftIsoDate(-50), dateFin: null, motifTransition: 'Valeur de position et faits numériques additifs' },
    { id: 'hp-11', eleveId: 'el-10', domaine: 'ecriture', palier: 3, dateDebut: shiftIsoDate(-90), dateFin: null, motifTransition: 'Suivi spécialisé combinant rééducation et transfert Lexibar/Antidote' },
    { id: 'hp-12', eleveId: 'el-11', domaine: 'mathematiques', palier: 2, dateDebut: shiftIsoDate(-50), dateFin: null, motifTransition: 'Consolidation des faits multiplicatifs et représentations' },
    { id: 'hp-13', eleveId: 'el-12', domaine: 'lecture', palier: 1, dateDebut: shiftIsoDate(-30), dateFin: null, motifTransition: 'Rôle-conseil auprès de la titulaire (classe 402)' },
  ];

  return { vagues, dispositifs, inscriptions, historiquesPaliers };
}
