# Architecture technique — Carnet Ortho

> **Document d'architecture logicielle** pour l'application web autonome *local-first* **Carnet Ortho** (PWA 100 % client-side, chiffrée `.ortholock`, sans serveur nominatif).

---

## 1. Stack technique et contraintes d'ingénierie

| Couche | Choix technique | Contrainte & justification |
| :--- | :--- | :--- |
| **Build & Bundler** | **Vite 8** + `@vitejs/plugin-react` | Démarrage instantané, build statique autonome déployable sans backend. |
| **UI & Langage** | **React 19** + **TypeScript strict** | `strict: true`, `noUncheckedIndexedAccess: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, **zéro `any`**. |
| **Styles** | **Tailwind CSS v4** (`@tailwindcss/vite`) | Tokens sémantiques `@theme`, thème clair/sombre, styles `@media print`. |
| **État applicatif** | **Zustand v5** | Store modulaire en mémoire vive uniquement (aucune persistance nominative en clair). |
| **Icônes** | **`lucide-react`** | Ensemble d'icônes vectorielles cohérent, léger, 100 % embarqué (tree-shaken). |
| **Hors ligne / PWA** | **`vite-plugin-pwa`** (Workbox `generateSW`) | Précache intégral des assets pour usage 100 % hors ligne sur les postes d'école. |
| **Graphiques** | **SVG natifs** (composants React purs) | Zéro bibliothèque de graphiques externe ; légèreté, maîtrise totale du Mode Discret et de l'impression. |
| **Qualité & Modularité** | **Fichiers `< 250 lignes`** + hook `.git/hooks/pre-commit` | Chaque fichier `.ts`/`.tsx` reste sous **250 lignes** (découpage par domaine/composant/hook). Le hook `pre-commit` affiche `git diff --cached --stat` et exécute `npx tsc --noEmit && npm run build`. |

### 1.1 Sécurité réseau et politique CSP stricte (LAI / Loi 25 / CAI Val-des-Cerfs)
L'application fonctionne sans serveur applicatif, sans API externe, sans télémétrie et **sans aucun moteur d'IA ni algorithme prédictif** (conformité LAI art. 3.3, 62, 70.1, 73 et décision CAI *CSS du Val-des-Cerfs*, nov. 2022).

En-tête / balise `<meta http-equiv="Content-Security-Policy">` cible en production :
```text
default-src 'self';
script-src 'self';
style-src 'self' 'unsafe-inline';
img-src 'self' data: blob:;
font-src 'self';
connect-src 'none';
object-src 'none';
base-uri 'self';
form-action 'self';
frame-ancestors 'none';
```
- `connect-src 'none'` garantit techniquement **zéro requête réseau sortante** après le chargement initial du service worker PWA.
- Le fond papier quadrillé de `LandingView` est un `<svg>` inline (aucun asset externe).

---

## 2. Chiffrement `.ortholock`, cycle de vie mémoire et sécurité

### 2.1 Format du fichier du carnet `.ortholock`
Chaque carnet enregistré est un fichier JSON UTF-8 contenant une enveloppe chiffrée versionnée :

```ts
export interface OrtholockEnvelope {
  format: 'carnet-ortho-vault';
  envelopeVersion: 1;
  schemaVersion: 1;
  kdf: 'PBKDF2-SHA256';
  iterations: 310_000;
  cipher: 'AES-256-GCM';
  saltBase64: string;        // 16 octets aléatoires (crypto.getRandomValues)
  ivBase64: string;          // 12 octets aléatoires régénérés à CHAQUE sauvegarde
  ciphertextBase64: string;  // VaultPayload sérialisé en JSON puis chiffré
  savedAt: string;           // ISO 8601 (métadonnée non nominative)
}
```

### 2.2 Primitives Web Crypto API (`src/crypto/ortholock.ts`)
1. **Dérivation de clé** : `crypto.subtle.importKey('raw', passphraseBytes, 'PBKDF2', false, ['deriveKey'])` suivi de `deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 310_000 }, ..., { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])`.
2. **Chiffrement** : génération d'un nouvel `iv` de 96 bits (`Uint8Array(12)`) à chaque opération d'écriture afin de garantir l'unicité du nonce AES-GCM.
3. **Déchiffrement** : vérification de l'intégrité GCM (tag d'authentification intégré) ; une mauvaise phrase de passe ou un fichier altéré rejette proprement avec un message utilisateur clair en français.
4. **Lecture / Écriture fichier** :
   - Voie principale : **File System Access API** (`window.showOpenFilePicker`, `window.showSaveFilePicker`, conservation en mémoire du `FileSystemFileHandle` pour sauvegarder en 1 clic sur le fichier courant).
   - Voie de secours (Firefox / Safari / navigateurs restreints) : `<input type="file" accept=".ortholock">` + téléchargement via `Blob` et `URL.createObjectURL`.

### 2.3 Règles strictes mémoire, `localStorage`, NIP et `beforeunload`
- **Zéro donnée nominative en clair dans `localStorage` ou `sessionStorage`** : seule la préférence de thème (`carnet-ortho-theme`: `'light' | 'dark'`) est autorisée dans `localStorage`.
- **Modifications non enregistrées (`dirtyCount`)** : toute mutation métier incrémente `dirtyCount`. Si `dirtyCount > 0`, un écouteur `window.addEventListener('beforeunload', ...)` prévient l'orthopédagogue avant fermeture de l'onglet et la TopBar affiche `X modifs non enregistrées` en ambre cliquable.
- **Verrouillage NIP (manuel + inactivité)** :
  - Délai configurable : `5`, `10` ou `15` minutes (`parametres.delaiVerrouillageMin`).
  - Un verrouillage (manuel via le bouton cadenas ou automatique après inactivité) **efface le payload déchiffré de l'état exposé** et conserve uniquement un tampon chiffré en mémoire vive (déverrouillable par le NIP salé PBKDF2 ou la phrase de passe) afin d'éviter la perte de travail non sauvegardé tout en protégeant l'écran.
- **Mode Discret global** : activable/désactivable instantanément par clic sur l'icône œil en TopBar ou par les raccourcis **`Alt+M`**, **`Ctrl+Shift+H`** et **double `Échap`** (< 400 ms).
- **Archivage annuel manuel (BAnQ règle 07-0800)** : aucune tâche ni minuterie de purge automatique. L'archivage passe par une action manuelle explicite (`Paramètres → Fichier du carnet & sécurité → Archivage annuel manuel`) produisant une archive `.ortholock` datée et basculant les élèves choisis à `statutArchive: true`.

---

## 3. Modèle de données TypeScript (V1 + anticipation V2 sans migration)

Tous les types vivent sous `src/types/` (fichiers < 250 lignes). Les entités **`ClasseTitulaire`**, **`DefinitionMesure`** (`depistage | pistage | normalise | tache_maison`, `seuilsParNiveau`) et **`MesureEleve`** (`fenetre`) sont présentes dès `schemaVersion: 1` pour permettre l'arrivée du module *Dépistage universel & Portrait de classe* en V2 **sans aucune migration de carnet**.

```ts
// === Types de base & référentiels ===
export type DomaineOrtho =
  | 'lecture'
  | 'ecriture'
  | 'mathematiques'
  | 'aides_techno'
  | 'autoregulation'
  | 'oral';

export type PalierRAI = 1 | 2 | 3;
export type NiveauScolaire = 'P4' | 'P5' | '1re' | '2e' | '3e' | '4e' | '5e' | '6e' | 'multiniveau' | 'adaptation';
export type FenetreDepistage = 'automne' | 'hiver' | 'printemps';
export type ModeOrganisation = 'rai_vagues' | 'continu_retrait' | 'hybride';

export interface Ecole {
  id: string;
  nom: string;
  cycleHoraireJours: 5 | 9 | 10;
}

export interface AnneeScolaire {
  id: string; // ex. "2026-2027"
  libelle: string;
  etapes: Array<{ numero: 1 | 2 | 3; dateDebut: string; dateFin: string }>;
}

/** Inclus dès V1 pour ancrer les fiches transfert et préparer le Portrait de classe V2 */
export interface ClasseTitulaire {
  id: string;
  ecoleId: string;
  anneeId: string;
  nomGroupe: string; // ex. "201"
  niveau: NiveauScolaire;
  nomTitulaire: string;
}

// === Élève & Historique temporel ===
export interface AideTechnologique {
  id: string;
  logiciel: string; // ex. "WordQ", "Lexibar", "Antidote"
  fonctionsAide: string[]; // ex. ["Synthèse vocale", "Prédiction de mots", "Mise en évidence du mot lu"]
  statut: 'essai' | 'valide';
  dateDebut: string;
  notesTransfert?: string;
}

export interface InfoExterneRecue {
  id: string;
  sourceProfessionnelle: string; // OBLIGATOIRE (Loi 21) : ex. "Orthophoniste (OOAQ)", "Neuropsychologue"
  dateDocument: string;
  resume: string; // Libellé UI strict : "Conclusion/diagnostic externe (source professionnelle)"
}

export interface Eleve {
  id: string;
  codeDiscret: string; // Auto ex. "ÉL-001"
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
  adaptationsPI: Array<{
    id: string;
    categorie: 'flexibilite' | 'adaptation' | 'modification';
    libelle: string;
  }>;
  /** Jamais de diagnostic posé par l'orthopédagogue (Loi 21) */
  infosExternesRecues: InfoExterneRecue[];
  /** Blocs activés dans le Portrait évolutif d'habiletés */
  blocsHabiletesActifs: DomaineOrtho[];
  /** Synthèse interprétée poussée volontairement depuis le Portrait vers Synthèses & Partage */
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
  dateFin: string | null; // null = actif ; clôturé avant toute transition
  motifTransition: string;
}

// === Vagues, Dispositifs & Séances ===
export interface VagueIntervention {
  id: string;
  ecoleId: string;
  anneeId: string;
  nom: string; // ex. "Bloc 1 — Automne"
  dateDebut: string;
  dateFin: string;
  dureeSemaines: number;
  statut: 'planifiee' | 'en_cours' | 'cloturee';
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
  plagesHoraires: Array<{ jourCycle: number; heureDebut: string }>;
}

export interface InscriptionDispositif {
  id: string;
  dispositifId: string;
  eleveId: string;
  dateEntree: string;
  dateSortie: string | null;
  verdictSortie?:
    | 'objectif_atteint_P1'
    | 'maintien_P2'
    | 'intensification_P3'
    | 'changement_groupe'
    | 'depart_ecole';
}

export interface CibleApprentissage {
  id: string;
  domaine: DomaineOrtho;
  sousDomaine: string;
  libelle: string;
  cyclesCibles: Array<'prescolaire' | 'cycle1' | 'cycle2' | 'cycle3'>;
  refPDA_optionnelle?: string;
  estPersonnalisee: boolean;
}

export interface Seance {
  id: string;
  dispositifId: string;
  date: string;
  dureeReelleMin: number;
  statut: 'tenue' | 'annulee_ecole' | 'annulee_ortho' | 'conge_pedago';
  motifAnnulation?: string;
  ciblesIds: string[];
  materiel?: string;
  prochaineEtape: string; // Reportée automatiquement si séance annulée
}

export interface ParticipationSeance {
  id: string;
  seanceId: string;
  eleveId: string;
  presence: 'P' | 'A' | 'R' | 'S';
  niveauEtayage?: string; // Clé issue de parametres.echelleEtayage
  /** ZONE BLEUE STRICTEMENT CONFIDENTIELLE — jamais exportée */
  microNoteConfidentielle?: string;
}

// === Mesures hétérogènes, Pistage CBM & Préparation Dépistage V2 ===
export type TypeMesure = 'depistage' | 'pistage' | 'normalise' | 'tache_maison';
export type UniteMesure = 'mcpm' | 'pct' | 'score_brut' | 'centile' | 'ecart_type' | 'sec' | 'qualitatif';

export interface SeuilNiveauRAI {
  vert: number;
  jaune: number;
  rouge: number;
}

export interface DefinitionMesure {
  id: string;
  nom: string;
  type: TypeMesure;
  domaine: DomaineOrtho;
  unite: UniteMesure;
  denominateurDefaut?: number;
  sensPositif: 'haut' | 'bas'; // 'bas' ex. temps en secondes
  /** Si true : protocole normalisé strictement exclu de tout export brut */
  estNormalise: boolean;
  /** Prêt pour le Portrait de classe V2 sans migration */
  seuilsParNiveau: Partial<Record<NiveauScolaire, SeuilNiveauRAI>>;
}

export interface MesureEleve {
  id: string;
  eleveId: string;
  definitionId: string;
  date: string;
  /** Prêt pour le Dépistage universel V2 (null pour pistage courant) */
  fenetre: FenetreDepistage | null;
  valeurNum?: number;
  denominateur?: number;
  valeurQual?: string;
  /** ZONE BLEUE STRICTEMENT CONFIDENTIELLE — jamais exportée */
  analyseErreurs?: string;
}

export interface ObjectifMonitorage {
  id: string;
  eleveId: string;
  definitionId: string;
  dateDebut: string;
  scoreDepart: number;
  dateCible: string;
  scoreCible: number;
}

// === Portrait évolutif d'habiletés (V1 — Zone Bleue avec synthèse poussable) ===
/** Échelle 100 % orthopédagogique non sommative (AUCUNE échelle MEQ) */
export type NiveauHabileteOrtho =
  | 'non_evalue'
  | 'modelage'
  | 'pratique_guidee'
  | 'autonome_ortho'
  | 'transfere_classe';

export interface InstantaneHabiletes {
  id: string;
  eleveId: string;
  date: string; // ISO YYYY-MM-DD
  libelle?: string; // ex. "Début Bloc 1", "Bilan mi-bloc"
  /** Clé = CibleApprentissage.id */
  evaluations: Record<string, NiveauHabileteOrtho>;
  /** ZONE BLEUE — note de travail non exportée en brut */
  noteTravailConfidentielle?: string;
}

// === Zone Partageable & Collaboration ===
export type TypeBilan =
  | 'fin_vague'
  | 'fin_etape'
  | 'annuel'
  | 'avis_aide_techno'
  | 'prep_PI'
  | 'fiche_titulaire';

export interface DoseCalculeeSnapshot {
  seancesPlanifiees: number;
  seancesRecues: number;
  absencesEleve: number;
  annulationsEcole: number;
}

export interface BilanSynthese {
  id: string;
  eleveId: string;
  type: TypeBilan;
  date: string;
  periodeDebut: string;
  periodeFin: string;
  doseCalculeeSnapshot: DoseCalculeeSnapshot;
  forces: string;
  defis: string;
  progressionSynthese: string;
  recommandationsClasse: string;
  recommandationsMaison: string;
  /** Champs spécifiques lorsque type === 'avis_aide_techno' */
  avisAideTechno?: {
    historiqueInterventionsPrealables: string;
    flexibilitesEssayees: string;
    fonctionsAideRecommandees: string[];
    logicielsEnvisages: string[];
    planTransfertClasse: string;
  };
  statut: 'brouillon' | 'finalise';
}

export interface JournalCollaboration {
  id: string;
  ecoleId: string;
  eleveId?: string;
  classeId?: string;
  date: string;
  interlocuteurs: Array<'titulaire' | 'parent' | 'direction' | 'orthophoniste' | 'psychologue' | 'tes' | 'autre'>;
  objet: string;
  resume: string;
  suiviPrevu?: string;
  zoneConfidentielle: boolean;
}

export interface ParametresConfigurables {
  modeOrganisation: ModeOrganisation;
  libelleCycle: 'Vague' | 'Bloc' | 'Cycle';
  echelleEtayage: Array<{ code: string; libelle: string; couleur: string }>;
  delaiVerrouillageMin: 5 | 10 | 15;
  seuilsAlertePistageJours: { P2: number; P3: number };
  gabaritsBilanActifs: TypeBilan[];
  pinHash?: { saltBase64: string; hashBase64: string };
}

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
```

---

## 4. Moteurs purs, cloisonnement et garde-fous techniques

### 4.1 Cloisonnement strict `Zone Bleue` vs `Zone Partageable` (`src/services/exportGuard.ts`)
- **Séparation par construction** : les constructeurs de livrables (`buildSpiText`, `buildBilanPrintModel`, `buildAvisAideTechnoDraft`, `buildTeacherBridgeSheet`, `buildAggregatedDirectionCsv`) n'accèdent **jamais** aux propriétés `microNoteConfidentielle`, `analyseErreurs`, `noteTravailConfidentielle`, ni aux `JournalCollaboration` avec `zoneConfidentielle: true`, ni aux `MesureEleve` dont la `DefinitionMesure` porte `estNormalise: true`.
- **Éclatement des sous-groupes sans noms des pairs (`src/services/sessionSelectors.ts`)** : la fonction `getStudentSessionTimeline(eleveId, ...)` projette une séance de sous-groupe sur l'unique `ParticipationSeance` de `eleveId`. Les autres participants du sous-groupe ne sont ni retournés ni injectés dans le DOM de la fiche individuelle ou dans un export.
- **Contrôle anti-tiers (`src/services/antiThirdParty.ts`)** : avant chaque export (PDF, Fiche titulaire, Copier-coller SPI), la fonction normalise le texte (suppression des diacritiques, minuscules, frontières de mots) et recherche toute occurrence du prénom, du nom ou du nom complet de tout autre élève présent dans `vault.eleves` (`other.id !== targetEleveId`). Toute correspondance renvoie `{ matchedName, studentCode }` et déclenche une alerte visuelle explicite avant confirmation d'export.

### 4.2 Moteur CBM et jauge de fidélité (`src/services/cbmMath.ts`)
- **Ligne cible** : interpolation linéaire entre `(dateDebut, scoreDepart)` et `(dateCible, scoreCible)`.
- **Droite de tendance linéaire** : régression ordinaire des moindres carrés calculée en jours écoulés depuis le premier point, **activée uniquement à partir de 4 points** (conformément aux repères CBM descriptifs, sans prédiction clinique). Retourne `{ slopePerWeek, startY, endY }`.
- **Jauge de fidélité / dose réelle** : calcule `{ seancesPlanifiees, seancesRecues, absencesEleve, annulationsEcole }` à partir des `Seance` et `ParticipationSeance` de l'élève (distinction stricte absence élève `A`/`S` vs annulation `annulee_ecole`/`conge_pedago`/`annulee_ortho`).

### 4.3 Moteur Portrait évolutif d'habiletés (`src/services/skillsComparator.ts`)
- **Duplication 1 clic** : `duplicateLatestSnapshot(eleveId, snapshots, dateISO)` clone l'objet `evaluations` du dernier instantané pour une mise à jour en ~1 minute.
- **Comparateur automatique (`compareSnapshots`)** :
  - Rang numérique interne : `non_evalue: null`, `modelage: 1`, `pratique_guidee: 2`, `autonome_ortho: 3`, `transfere_classe: 4`.
  - Pour chaque cible des blocs actifs :
    - `gain` si `rankB > rankA` (`delta = rankB - rankA`) ;
    - `regression` si `rankB < rankA` ;
    - `stagnant_8w` si `rankB === rankA`, `rankB ∈ {1, 2, 3}` (non transféré), et écart calendaire > **56 jours** (8 semaines) sans changement.
- **Aide-mémoire non destructif** : `getLastSessionScaffoldingHint(eleveId, cibleId, seances, participations)` retourne `{ date, niveauEtayage }` de la plus récente séance tenue travaillant cette cible, en lecture seule sans jamais muter `InstantaneHabiletes`.
- **Poussée vers Zone Partageable** : `buildInterpretedSkillsSummary(snapshot, comparison, cibles)` génère un brouillon textuel interprété (forces autonomes/transférées, habiletés en progression, priorités d'étayage) que l'orthopédagogue révise avant de l'enregistrer dans `eleve.syntheseHabiletesPartageable`.

---

## 5. Arborescence modulaire cible (`src/`)

Chaque fichier est conçu pour demeurer **< 250 lignes** :

```text
src/
├── main.tsx
├── App.tsx
├── index.css                          # @import "tailwindcss", @theme tokens, @media print
├── types/
│   ├── vault.ts                       # VaultPayload, Ecole, AnneeScolaire, ClasseTitulaire, Parametres
│   ├── student.ts                     # Eleve, AideTechnologique, InfoExterneRecue, HistoriquePalier
│   ├── intervention.ts                # Vague, Dispositif, Inscription, Cible, Seance, Participation
│   ├── assessment.ts                  # DefinitionMesure, MesureEleve, ObjectifMonitorage, InstantaneHabiletes
│   └── deliverable.ts                 # BilanSynthese, JournalCollaboration, ExportCheckResult
├── crypto/
│   ├── ortholock.ts                   # AES-256-GCM + PBKDF2 310 000 + enveloppe JSON
│   ├── pinLock.ts                     # Hachage salé NIP + vérification
│   └── fileHandle.ts                  # File System Access API + fallback download/upload
├── data/
│   ├── skillsCatalog.ts               # Catalogue modulaire 6 domaines (8–15 cibles/bloc + refPDA_optionnelle)
│   ├── defaultMeasures.ts             # Sondes/mesures de base & paramètres par défaut
│   └── demoVault.ts                   # Générateur du jeu de données démo réaliste (2 écoles, 12 élèves...)
├── store/
│   ├── useVaultStore.ts               # État du carnet en mémoire, dirtyCount, actions CRUD
│   ├── useUiStore.ts                  # Vue active (5 vues), école filtrée, Mode Discret, modales, thème
│   └── useSessionSecurity.ts          # Hook verrouillage NIP, inactivité (5/10/15 min), beforeunload, raccourcis
├── services/
│   ├── cbmMath.ts                     # Ligne cible, droite de tendance (≥ 4 pts), jauge de dose
│   ├── skillsComparator.ts            # Duplication instantané, gains/stagnation > 8 sem./régressions, synthèse
│   ├── sessionSelectors.ts            # Éclatement sous-groupes sans pairs, report auto prochaineEtape, alertes
│   ├── antiThirdParty.ts              # Détection des noms d'autres élèves avant export
│   ├── exportSpi.ts                   # Générateur texte structuré SPI (Capacités/Besoins/Objectifs/Moyens/Suivi)
│   ├── exportAvisTechno.ts            # Pré-remplissage historique interventions préalables pour Avis aides techno
│   └── exportCsvDirection.ts          # Export CSV agrégé sans noms
├── components/
│   ├── layout/                        # LandingView, AppLayout, Sidebar (5 vues), TopBar (1 ligne), LockScreen
│   ├── hotmode/                       # HotSessionDrawer (< 30 s), CancelSessionMenu, QuickProbeModal, QuickCollabModal
│   ├── charts/                        # CbmProgressChart (SVG), SkillsProfileChart (SVG), DoseGauge (SVG)
│   ├── common/                        # SearchPopover, ConsentBadge, AntiThirdPartyAlert, PrintBanner
│   └── print/                         # PrintableBilan, PrintableAvisTechno, PrintableTeacherBridge
└── features/
    ├── today/                         # Vue 1 : Aujourd'hui (séances du jour + 4 alertes)
    ├── waves/                         # Vue 2 : Vagues & Groupes / Suivis & Groupes
    ├── students/                      # Vue 3 : Annuaire Élèves + Fiche bi-zone (Dossier bleu / Synthèses & Partage)
    │   ├── bluezone/                  # SuiviSéances, PistageCBM, PortraitHabiletes, Collaboration
    │   └── shareable/                 # AidesTechnoPI, SynthesePortrait, AccesBilans
    ├── reports/                       # Vue 4 : Bilans & Suivi (éditeurs, Avis techno, SPI, PDF, CSV direction)
    └── settings/                      # Vue 5 : Paramètres (Fichier du carnet & sécurité .ortholock, NIP, BAnQ, écoles, catalogues)
```

---

## 6. Jeu de données démo réaliste (`src/data/demoVault.ts`)

Accessible en **1 clic depuis `LandingView`** (sans mot de passe) pour évaluer immédiatement tous les parcours métiers :

| Dimension | Contenu démo exact |
| :--- | :--- |
| **Écoles (2)** | 1. **École primaire des Érables** (cycle horaire 5 jours) ; 2. **École primaire Saint-Laurent** (cycle horaire 9 jours) — active immédiatement le sélecteur d'école conditionnel en TopBar. |
| **Classes titulaires** | 6 classes réalistes (`M-01` P5, `102` 1re, `201` 2e, `304` 3e, `402` 4e, `501` 5e/6e) avec noms de titulaires. |
| **Élèves (12)** | 12 élèves répartis sur les 2 écoles (7 aux Érables, 5 à Saint-Laurent), couvrant **Paliers 1, 2 et 3** (ex. 2 observations Palier 1 / rôle-conseil, 7 élèves Palier 2, 3 élèves Palier 3). Inclut : consentements signés + **2 consentements en attente** (alerte `Aujourd'hui`), **4 PI actifs** (dont 1 révision prochaine), aides technologiques (`WordQ`, `Lexibar`, `Antidote`) avec fonctions d'aide distinctes, et **1 entrée `infosExternesRecues`** (rapport d'orthophoniste OOAQ externe). |
| **Vague active (1)** | `Bloc 1 — Automne` (8 semaines, en cours) avec 5 dispositifs : 3 sous-groupes de besoins Palier 2 (Décodage/Fluidité 1re–2e, Orthographe/Accord 3e–4e, Sens du nombre/Faits 4e–5e), 1 suivi individuel Palier 3 (Lecture + Aides techno) et 1 coenseignement Palier 1–2. |
| **Séances (4 semaines)** | 4 semaines complètes de séances passées + séances planifiées aujourd'hui, incluant présences variées (`P/A/R/S`), micro-notes en Zone Bleue, `prochaineEtape` renseignée, et **2 séances annulées** (`conge_pedago` et `annulee_ecole`) pour illustrer la jauge de dose et le report automatique de la prochaine étape. |
| **Pistage CBM (4 semaines)** | 4 à 6 points de pistage sur les élèves suivis (ex. fluidité `MCPM`, précision `%`, faits numériques `/min`) avec `ObjectifMonitorage` (ligne cible + droite de tendance visible dès l'ouverture) + **1 élève en retard de pistage** (> 14 j P2 / > 7 j P3) déclenchant l'alerte sur `Aujourd'hui`. |
| **Portrait d'habiletés (2 instantanés / élève suivi)** | Pour chaque élève suivi en Palier 2 ou 3 : **2 instantanés datés** (T1 il y a ~9 semaines / début de bloc et T2 récent), incluant des **gains** (`+1`/`+2`), **au moins une habileté stagnante > 8 semaines** (alerte ambre) et un cas de consolidation/régression, avec graphique SVG comparatif et 1 synthèse déjà poussée vers `Synthèses & Partage`. |
| **Bilans & Collaboration** | 1 brouillon d'`Avis orthopédagogique (aides technologiques)` pré-rempli, 1 bilan fin de vague en brouillon, et 4 entrées de `JournalCollaboration` (rôle-conseil titulaire, suivi parent, concertation orthophoniste). |

---

## 7. Plan de livraison en 4 Jalons

### Jalon 1 — Socle, Crypto `.ortholock`, Layout & Démo
- **Types & Catalogues** : création de `src/types/*`, `src/data/skillsCatalog.ts` (6 domaines × 8–15 cibles + `refPDA_optionnelle`), `src/data/defaultMeasures.ts` et `src/data/demoVault.ts` (2 écoles, 12 élèves, 1 vague, 4 semaines de séances/pistage, 2 instantanés de Portrait d'habiletés/élève).
- **Moteur crypto & persistance** : `src/crypto/ortholock.ts` (AES-256-GCM + PBKDF2 310 000), `src/crypto/pinLock.ts`, `src/crypto/fileHandle.ts` (File System Access API + fallback).
- **Stores & Sécurité session** : `useVaultStore`, `useUiStore`, `useSessionSecurity` (NIP, minuterie inactivité 5/10/15 min, `beforeunload`, raccourcis Mode Discret `Alt+M`, `Ctrl+Shift+H`, double `Échap`).
- **UI socle** : `LandingView` papier quadrillé SVG inline + ouverture/création de carnet + démo 1 clic, `LockScreen`, `AppLayout` avec **Sidebar 5 vues** (1 seul état actif, renommage `Suivis & Groupes` en mode continu), **TopBar 1 ligne** (sélecteur d'école conditionnel, recherche globale, `+ Séance` / `+ Pistage` / `+ Concertation`, statut `.ortholock`, Mode Discret, NIP, thème clair/sombre).
- **Critère de fin** : carnet `.ortholock` chiffré/déchiffré de bout en bout, mode démo navigable sur les 5 vues squelettes, `npx tsc --noEmit && npm run build` vert.

### Jalon 2 — `Aujourd'hui`, Mode « À chaud » & `Vagues & Groupes`
- **Vue `Aujourd'hui`** : cartes séances du jour (ouverture 1 clic Mode « À chaud ») + 4 panneaux d'alertes opérationnelles (pistages en retard, consentements manquants, bilans à compléter, révisions PI).
- **Modale/Tiroir plein écran Mode « À chaud »** (< 30 s) : rappel `prochaineEtape` précédente, présences `P/A/R/S` pré-cochées `P`, étayage 1 tap configurable, micro-notes pliables bordées Bleu (`Zone Bleue`), `+ Pistage` intégré, annulation en 2 clics avec **report automatique de la `prochaineEtape`**.
- **Vue `Vagues & Groupes` / `Suivis & Groupes`** : gestion des vagues/blocs (ou mode continu automatique), dispositifs (sous-groupes, individuel, coenseignement), gestion des `InscriptionDispositif` et verdicts de sortie, **jauge SVG de fidélité / dose réelle**, et modale globale `+ Concertation`.
- **Critère de fin** : cycle complet planification → saisie « à chaud » / annulation 2 clics → calcul exact de la dose réelle vérifié.

### Jalon 3 — `Élèves`, Moteur CBM & Portrait évolutif d'habiletés
- **Vue `Élèves`** : annuaire filtrable multi-critères + fiche individuelle bi-zone (**`Dossier bleu`** Bleu vs **`Synthèses & Partage`** Émeraude), chronologie `HistoriquePalier`, champ isolé `Conclusion/diagnostic externe (source professionnelle)`, éclatement des séances de sous-groupes **sans noms des pairs**.
- **Moteur CBM** : gestion des mesures hétérogènes, saisie rapide `+ Pistage` (TopBar/tiroir/fiche), verrou visuel et technique sur `estNormalise: true`, **courbe SVG native** (ligne cible, droite de tendance dès 4 points, marqueurs verticaux de changement de palier/intensité, anonymisation Mode Discret).
- **Portrait évolutif d'habiletés (`InstantaneHabiletes`)** : sous-onglet côté *Dossier bleu*, activation modulaire des blocs par élève + ajout de cibles maison (`refPDA_optionnelle`), échelle cliquable 5 niveaux 100 % orthopédagogique (aucune échelle MEQ), duplication `Nouvel état des lieux`, comparateur visuel (gains, habiletés stagnantes > 8 semaines, régressions), **graphique SVG par sous-domaine**, aide-mémoire discret non destructif du dernier étayage en séance, et bouton de poussée de synthèse interprétée vers *Synthèses & Partage*.
- **Critère de fin** : fiche élève complète avec courbe CBM + Portrait d'habiletés comparatif fonctionnels en clair, sombre et Mode Discret.

### Jalon 4 — `Bilans & Suivi`, Exports SPI/PDF/Avis techno & `Paramètres`
- **Vue `Bilans & Suivi`** : éditeurs de bilans (`fin_vague`, `fin_etape`, `annuel`), gabarit **`Avis orthopédagogique (aides technologiques)`** pré-rempli avec l'historique factuel des interventions préalables, **Fiche titulaire 1 page « Pont vers la classe »**, générateur **Copier-coller SPI** (Capacités / Besoins / Objectifs / Moyens / Suivi), journal global de collaboration, et **export CSV agrégé sans noms** pour la direction.
- **Garde-fous d'export** : exécution systématique du **contrôle anti-tiers**, exclusion structurelle de toute Zone Bleue et `estNormalise: true`, bannière de rappel Loi 25, et feuilles `@media print` propres (format Lettre).
- **Vue `Paramètres`** : section *Fichier du carnet & sécurité* (`.ortholock` : enregistrement, changement de phrase de passe, export/import), configuration NIP et délai d'inactivité (5/10/15 min), **archivage annuel manuel BAnQ règle 07-0800** (zéro purge auto), gestion des écoles/classes/années, mode d'organisation (`rai_vagues | continu_retrait | hybride`), libellé de cycle, échelle d'étayage, et gestion des catalogues de mesures/cibles.
- **Critère de fin** : tous les livrables partageables validés sans fuite Zone Bleue ni nom de tiers, CSP strict vérifié, tous fichiers `< 250 lignes`, build PWA offline complet.
