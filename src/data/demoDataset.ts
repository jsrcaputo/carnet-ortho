import type {
  ModeOrganisation,
  PinHashRecord,
  VaultPayload,
} from '../types/schema';
import {
  CATALOGUE_CIBLES_QUEBEC,
  DEFAULT_MEASURES,
  DEFAULT_PARAMETRES,
} from './defaultsQuebec';
import {
  buildDemoStudents,
  DEMO_ANNEES,
  DEMO_CLASSES,
  DEMO_ECOLES,
} from './demoStudents';
import { buildDemoWavesAndGroups } from './demoWaves';
import { buildDemoActivity } from './demoActivity';
import { buildDemoSnapshots } from './demoSnapshots';

export function createDemoVault(): VaultPayload {
  const eleves = buildDemoStudents();
  const { vagues, dispositifs, inscriptions, historiquesPaliers } = buildDemoWavesAndGroups();
  const {
    seances,
    participations,
    mesuresEleves,
    objectifsMonitorage,
    bilansSyntheses,
    journalCollaboration,
  } = buildDemoActivity();

  return {
    schemaVersion: 1,
    ecoles: structuredClone(DEMO_ECOLES),
    anneesScolaires: structuredClone(DEMO_ANNEES),
    classesTitulaires: structuredClone(DEMO_CLASSES),
    eleves,
    historiquesPaliers,
    vagues,
    dispositifs,
    inscriptions,
    cibles: structuredClone(CATALOGUE_CIBLES_QUEBEC),
    seances,
    participations,
    definitionsMesures: structuredClone(DEFAULT_MEASURES),
    mesuresEleves,
    objectifsMonitorage,
    instantanesHabiletes: buildDemoSnapshots(),
    bilansSyntheses,
    journalCollaboration,
    parametres: structuredClone(DEFAULT_PARAMETRES),
  };
}

export interface NewVaultOptions {
  ecoleNom: string;
  cycleHoraireJours: 5 | 9 | 10;
  modeOrganisation: ModeOrganisation;
  pinHash?: PinHashRecord;
}

export function createEmptyVault(options: NewVaultOptions): VaultPayload {
  const ecoleId = `eco-${crypto.randomUUID().slice(0, 8)}`;
  const nowYear = new Date().getFullYear();
  const anneeId = `${nowYear}-${nowYear + 1}`;

  return {
    schemaVersion: 1,
    ecoles: [
      {
        id: ecoleId,
        nom: options.ecoleNom.trim() || 'Mon école primaire',
        cycleHoraireJours: options.cycleHoraireJours,
      },
    ],
    anneesScolaires: [
      {
        id: anneeId,
        libelle: anneeId,
        etapes: [
          { numero: 1, dateDebut: `${nowYear}-09-01`, dateFin: `${nowYear}-11-15` },
          { numero: 2, dateDebut: `${nowYear}-11-16`, dateFin: `${nowYear + 1}-02-28` },
          { numero: 3, dateDebut: `${nowYear + 1}-03-01`, dateFin: `${nowYear + 1}-06-23` },
        ],
      },
    ],
    classesTitulaires: [],
    eleves: [],
    historiquesPaliers: [],
    vagues: [],
    dispositifs: [],
    inscriptions: [],
    cibles: structuredClone(CATALOGUE_CIBLES_QUEBEC),
    seances: [],
    participations: [],
    definitionsMesures: structuredClone(DEFAULT_MEASURES),
    mesuresEleves: [],
    objectifsMonitorage: [],
    instantanesHabiletes: [],
    bilansSyntheses: [],
    journalCollaboration: [],
    parametres: {
      ...structuredClone(DEFAULT_PARAMETRES),
      modeOrganisation: options.modeOrganisation,
      pinHash: options.pinHash,
    },
  };
}
