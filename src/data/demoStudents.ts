import type { AnneeScolaire, ClasseTitulaire, Ecole, Eleve } from '../types/schema';

export function shiftIsoDate(daysOffset: number): string {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + daysOffset);
  return date.toISOString().slice(0, 10);
}

export const DEMO_ECOLES: Ecole[] = [
  { id: 'eco-erables', nom: 'École primaire des Érables', cycleHoraireJours: 5 },
  { id: 'eco-stlaurent', nom: 'École primaire Saint-Laurent', cycleHoraireJours: 9 },
];

export const DEMO_ANNEES: AnneeScolaire[] = [
  {
    id: '2026-2027',
    libelle: '2026-2027',
    etapes: [
      { numero: 1, dateDebut: '2026-08-31', dateFin: '2026-11-13' },
      { numero: 2, dateDebut: '2026-11-16', dateFin: '2027-02-26' },
      { numero: 3, dateDebut: '2027-03-08', dateFin: '2027-06-22' },
    ],
  },
];

export const DEMO_CLASSES: ClasseTitulaire[] = [
  { id: 'cls-m01', ecoleId: 'eco-erables', anneeId: '2026-2027', nomGroupe: 'M-01', niveau: 'P5', nomTitulaire: 'Mélanie Tremblay' },
  { id: 'cls-102', ecoleId: 'eco-erables', anneeId: '2026-2027', nomGroupe: '102', niveau: '1re', nomTitulaire: 'Sophie Gagnon' },
  { id: 'cls-201', ecoleId: 'eco-erables', anneeId: '2026-2027', nomGroupe: '201', niveau: '2e', nomTitulaire: 'Karine Bouchard' },
  { id: 'cls-304', ecoleId: 'eco-erables', anneeId: '2026-2027', nomGroupe: '304', niveau: '3e', nomTitulaire: 'Martin Pelletier' },
  { id: 'cls-402', ecoleId: 'eco-stlaurent', anneeId: '2026-2027', nomGroupe: '402', niveau: '4e', nomTitulaire: 'Julie Côté' },
  { id: 'cls-501', ecoleId: 'eco-stlaurent', anneeId: '2026-2027', nomGroupe: '501', niveau: '5e', nomTitulaire: 'Patrick Lavoie' },
];

export function buildDemoStudents(): Eleve[] {
  return [
    {
      id: 'el-01', codeDiscret: 'ÉL-001', prenom: 'Léo', nom: 'Bélanger',
      ecoleId: 'eco-erables', classeActuelleId: 'cls-102',
      consentementEclaire: { statut: 'signe', date: shiftIsoDate(-65) },
      aPlanIntervention: false, aidesTechno: [], adaptationsPI: [], infosExternesRecues: [],
      blocsHabiletesActifs: ['lecture', 'ecriture'], statutArchive: false,
    },
    {
      id: 'el-02', codeDiscret: 'ÉL-002', prenom: 'Emma', nom: 'Morin',
      ecoleId: 'eco-erables', classeActuelleId: 'cls-201',
      consentementEclaire: { statut: 'signe', date: shiftIsoDate(-64) },
      aPlanIntervention: true, dateRevisionPI: shiftIsoDate(12), aidesTechno: [],
      adaptationsPI: [
        { id: 'ad-1', categorie: 'flexibilite', libelle: 'Règle de lecture et police aérée' },
        { id: 'ad-2', categorie: 'adaptation', libelle: 'Temps supplémentaire (jusqu’au tiers) en lecture' },
      ],
      infosExternesRecues: [], blocsHabiletesActifs: ['lecture', 'autoregulation'], statutArchive: false,
    },
    {
      id: 'el-03', codeDiscret: 'ÉL-003', prenom: 'Noah', nom: 'Ouellet',
      ecoleId: 'eco-erables', classeActuelleId: 'cls-201',
      consentementEclaire: { statut: 'en_attente' },
      aPlanIntervention: false, aidesTechno: [], adaptationsPI: [], infosExternesRecues: [],
      blocsHabiletesActifs: ['lecture', 'oral'], statutArchive: false,
    },
    {
      id: 'el-04', codeDiscret: 'ÉL-004', prenom: 'Chloé', nom: 'Fortin',
      ecoleId: 'eco-erables', classeActuelleId: 'cls-304',
      consentementEclaire: { statut: 'signe', date: shiftIsoDate(-70) },
      aPlanIntervention: true, dateRevisionPI: shiftIsoDate(25),
      aidesTechno: [
        {
          id: 'at-1', logiciel: 'WordQ',
          fonctionsAide: ['Synthèse vocale', 'Prédiction de mots', 'Mise en évidence du mot lu'],
          statut: 'essai', dateDebut: shiftIsoDate(-35),
          notesTransfert: 'Utilise la synthèse vocale en relecture autonome lors des ateliers d’écriture.',
        },
      ],
      adaptationsPI: [
        { id: 'ad-3', categorie: 'adaptation', libelle: 'Accès à la synthèse vocale et prédiction de mots' },
      ],
      infosExternesRecues: [
        {
          id: 'ext-1', sourceProfessionnelle: 'Orthophoniste (OOAQ)', dateDocument: shiftIsoDate(-120),
          resume: 'Recommandation de soutien soutenu en conscience morphologique et accès progressif aux fonctions d’aide.',
        },
      ],
      blocsHabiletesActifs: ['lecture', 'ecriture', 'aides_techno'],
      syntheseHabiletesPartageable: {
        dateMiseAJour: shiftIsoDate(-3),
        texte: 'Chloé consolide le décodage des mots plurisyllabiques (autonome en orthopédagogie) et mobilise la synthèse vocale en pratique guidée pour réviser ses phrases.',
      },
      statutArchive: false,
    },
    {
      id: 'el-05', codeDiscret: 'ÉL-005', prenom: 'Félix', nom: 'Gauthier',
      ecoleId: 'eco-erables', classeActuelleId: 'cls-304',
      consentementEclaire: { statut: 'signe', date: shiftIsoDate(-62) },
      aPlanIntervention: false, aidesTechno: [], adaptationsPI: [], infosExternesRecues: [],
      blocsHabiletesActifs: ['ecriture', 'autoregulation'], statutArchive: false,
    },
    {
      id: 'el-06', codeDiscret: 'ÉL-006', prenom: 'Alice', nom: 'Poirier',
      ecoleId: 'eco-erables', classeActuelleId: 'cls-m01',
      consentementEclaire: { statut: 'signe', date: shiftIsoDate(-40) },
      aPlanIntervention: false, aidesTechno: [], adaptationsPI: [], infosExternesRecues: [],
      blocsHabiletesActifs: ['lecture', 'oral'], statutArchive: false,
    },
    {
      id: 'el-07', codeDiscret: 'ÉL-007', prenom: 'Thomas', nom: 'Girard',
      ecoleId: 'eco-erables', classeActuelleId: 'cls-102',
      consentementEclaire: { statut: 'signe', date: shiftIsoDate(-66) },
      aPlanIntervention: true, dateRevisionPI: shiftIsoDate(18), aidesTechno: [],
      adaptationsPI: [{ id: 'ad-4', categorie: 'flexibilite', libelle: 'Consignes segmentées et repères visuels' }],
      infosExternesRecues: [], blocsHabiletesActifs: ['lecture', 'autoregulation'], statutArchive: false,
    },
    {
      id: 'el-08', codeDiscret: 'ÉL-008', prenom: 'Rosalie', nom: 'Boucher',
      ecoleId: 'eco-stlaurent', classeActuelleId: 'cls-402',
      consentementEclaire: { statut: 'signe', date: shiftIsoDate(-68) },
      aPlanIntervention: false, aidesTechno: [], adaptationsPI: [], infosExternesRecues: [],
      blocsHabiletesActifs: ['ecriture', 'mathematiques'], statutArchive: false,
    },
    {
      id: 'el-09', codeDiscret: 'ÉL-009', prenom: 'William', nom: 'Lefebvre',
      ecoleId: 'eco-stlaurent', classeActuelleId: 'cls-402',
      consentementEclaire: { statut: 'en_attente' },
      aPlanIntervention: false, aidesTechno: [], adaptationsPI: [], infosExternesRecues: [],
      blocsHabiletesActifs: ['mathematiques', 'autoregulation'], statutArchive: false,
    },
    {
      id: 'el-10', codeDiscret: 'ÉL-010', prenom: 'Maya', nom: 'Bergeron',
      ecoleId: 'eco-stlaurent', classeActuelleId: 'cls-501',
      consentementEclaire: { statut: 'signe', date: shiftIsoDate(-75) },
      aPlanIntervention: true, dateRevisionPI: shiftIsoDate(9),
      aidesTechno: [
        {
          id: 'at-2', logiciel: 'Lexibar',
          fonctionsAide: ['Synthèse vocale', 'Prédiction phonétique', 'Correcteur'],
          statut: 'valide', dateDebut: shiftIsoDate(-180),
          notesTransfert: 'Autonome en classe pour les tâches d’écriture longues.',
        },
        {
          id: 'at-3', logiciel: 'Antidote',
          fonctionsAide: ['Correcteur orthographique et grammatical', 'Dictionnaire visuel'],
          statut: 'essai', dateDebut: shiftIsoDate(-25),
        },
      ],
      adaptationsPI: [
        { id: 'ad-5', categorie: 'adaptation', libelle: 'Portable avec fonctions d’aide en écriture et lecture' },
      ],
      infosExternesRecues: [], blocsHabiletesActifs: ['ecriture', 'aides_techno', 'mathematiques'], statutArchive: false,
    },
    {
      id: 'el-11', codeDiscret: 'ÉL-011', prenom: 'Émile', nom: 'Côté',
      ecoleId: 'eco-stlaurent', classeActuelleId: 'cls-501',
      consentementEclaire: { statut: 'signe', date: shiftIsoDate(-58) },
      aPlanIntervention: false, aidesTechno: [], adaptationsPI: [], infosExternesRecues: [],
      blocsHabiletesActifs: ['mathematiques'], statutArchive: false,
    },
    {
      id: 'el-12', codeDiscret: 'ÉL-012', prenom: 'Clara', nom: 'Roy',
      ecoleId: 'eco-stlaurent', classeActuelleId: 'cls-402',
      consentementEclaire: { statut: 'non_demande' },
      aPlanIntervention: false, aidesTechno: [], adaptationsPI: [], infosExternesRecues: [],
      blocsHabiletesActifs: ['lecture'], statutArchive: false,
    },
  ];
}
