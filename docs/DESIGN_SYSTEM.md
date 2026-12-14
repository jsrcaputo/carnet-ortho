# Design System — Carnet Ortho

> **Référentiel visuel, ergonomique et d'accessibilité** aligné sur la famille **Carnet de notes / Ma Planif / Carnet-TES** : sobre, compact, utilitaire, 100 % hors ligne, pensé pour une saisie terrain en moins de 30 secondes et une séparation visuelle infaillible entre **Zone Confidentielle** et **Zone Partageable**.

---

## 1. Principes esthétiques et anti-patterns

### 1.1 Identité de la famille *Carnet*
- **Outil de métier, pas un gabarit marketing** : densité d'information calibrée pour le quotidien d'un(e) orthopédagogue (peu de vide décoratif, tableaux serrés, actions en 1 à 2 clics, lisibilité immédiate sur portable d'école `1366×768` comme sur écran `1920×1080` ou tablette).
- **Hiérarchie par le contraste et la structure** : bordures fines (`1px`), surfaces neutres subtilement étagées, typographie nette, alignement rigoureux.
- **Cloisonnement chromatique à valeur juridique** : la couleur n'est jamais décorative — **Bleu = Confidentiel (Dossier bleu)** et **Émeraude = Partageable (Synthèses & Partage)**. L'orthopédagogue sait en une fraction de seconde dans quelle zone elle se trouve.

### 1.2 Anti-patterns strictement proscrits (« non-template-IA »)
- Aucun dégradé criard (`bg-gradient-to-r from-purple-500 to-pink-500`), aucune lueur néon, aucun *glassmorphism* gratuit (`backdrop-blur` uniquement sur l'overlay de modale/verrouillage).
- Aucune carte KPI surdimensionnée bourrée d'icônes pastel décoratives.
- Aucune police distante (Google Fonts interdit par le CSP zéro requête réseau).
- Aucune échelle de couleur évoquant un bulletin scolaire ou des cotes MEQ dans le Portrait d'habiletés.

---

## 2. Palette chromatique et tokens Tailwind CSS v4

Tous les tokens sont déclarés dans `src/index.css` via `@theme` et des variables CSS `:root` (clair) / `.dark` (sombre).

### 2.1 Rôles sémantiques réservés

| Rôle | Couleur | Clair (`:root`) | Sombre (`.dark`) | Usage strictement autorisé |
| :--- | :--- | :--- | :--- | :--- |
| **Accent principal** | **Indigo** | `#4F46E5` (`indigo-600`) / surface `#EEF2FF` (`indigo-50`) | `#818CF8` (`indigo-400`) / surface `#1E1B4B` (`indigo-950/60`) | Élément actif de Sidebar, boutons primaires, anneau de focus, lien actif, onglet neutre. |
| **Zone Confidentielle (Dossier bleu)** | **Bleu** | `#1D4ED8` (`blue-700`) / bordure `#93C5FD` / surface `#EFF6FF` (`blue-50`) | `#60A5FA` (`blue-400`) / bordure `#1E40AF` / surface `#172554` (`blue-950/50`) | **Exclusivement** : onglet *Dossier bleu*, bandeau/bordure micro-notes en Mode À chaud, données brutes CBM, protocoles `estNormalise`, instantanés bruts du Portrait d'habiletés, entrées confidentielles de concertation. |
| **Zone Partageable (Synthèses & Partage)** | **Émeraude** | `#047857` (`emerald-700`) / bordure `#6EE7B7` / surface `#ECFDF5` (`emerald-50`) | `#34D399` (`emerald-400`) / bordure `#065F46` / surface `#022C22` (`emerald-950/50`) | **Exclusivement** : onglet *Synthèses & Partage*, éditeur de bilans, Avis aides technologiques, Fiche titulaire « Pont vers la classe », Copier-coller SPI, badges de gains positifs. |
| **Surfaces & texte neutres** | **Slate** | Fond `#F8FAFC`, carte `#FFFFFF`, bordure `#E2E8F0`, texte `#0F172A` / secondaire `#475569` | Fond `#0B1120`, carte `#111827`, bordure `#1F2937`, texte `#F1F5F9` / secondaire `#94A3B8` | Structure globale, tableaux, champs de formulaire, texte courant. |
| **Vigilance / Attente** | **Ambre** | `#B45309` (`amber-700`) / surface `#FFFBEB` | `#FBBF24` (`amber-400`) / surface `#451A03` | Consentement éclairé en attente/non demandé, pistage en retard, modifications `.ortholock` non enregistrées, habileté stagnante > 8 semaines. |
| **Alerte critique / Régression** | **Rose / Rouge** | `#BE123C` (`rose-700`) / surface `#FFF1F2` | `#FB7185` (`rose-400`) / surface `#4C0519` | Alerte contrôle anti-tiers, régression dans le Portrait d'habiletés, suppression confirmée, consentement refusé. |

> **Règle d'or chromatique** : Ne jamais utiliser le **Bleu** pour un bouton primaire générique (utiliser **Indigo**) ni l'**Émeraude** pour une donnée brute confidentielle. Le contraste minimal respecte **WCAG AA (≥ 4,5:1)** en clair et en sombre.

---

## 3. Typographie, densités et espacements

- **Famille sans-serif (100 % locale)** : `ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`.
- **Famille monospace** : `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace` pour les codes discrets (`ÉL-014`), références PDA, horodatages et raccourcis clavier (`Alt+M`).
- **Chiffres tabulaires obligatoires** : `tabular-nums` sur tous les scores CBM, durées, compteurs de séances (`11/14`), dates et pourcentages de dose.
- **Échelle compacte** :
  - Titre de vue (`h1`) : `text-lg font-semibold tracking-tight` (18 px).
  - Titre de section (`h2`) : `text-sm font-semibold` (14 px).
  - Texte courant / tableaux : `text-sm` (14 px) ou `text-[13px]` dans les grilles denses.
  - Métadonnées, badges, aide-mémoire : `text-xs` (12 px).
- **Rayons et bordures** : `rounded-lg` (8 px) pour les panneaux/modales, `rounded-md` (6 px) pour boutons/champs, `rounded` (4 px) pour pastilles et badges. Bordures `1px solid`.

---

## 4. Architecture de mise en page (*Layouts*)

### 4.1 `LandingView` — Papier quadrillé SVG inline
Écran d'accueil affiché lorsqu'aucun coffre `.ortholock` n'est ouvert (aligné sur *Carnet de notes / Ma Planif / Carnet-TES*) :
- **Fond papier quadrillé SVG inline** : motif `<pattern>` SVG léger (quadrillage `24px × 24px`, traits `slate-200/70` en clair, `slate-800/60` en sombre, marge subtile ou repères fins), **0 fichier image externe**.
- **Bloc central compact** (`max-w-lg`) :
  - En-tête sobre : emblème Indigo + titre **Carnet Ortho** + sous-titre *« Suivi orthopédagogique local-first · Préscolaire et primaire (Québec) »*.
  - 3 cartes/boutons d'entrée hiérarchisés :
    1. **Ouvrir un coffre `.ortholock`** (action principale Indigo, sélection fichier + phrase de passe).
    2. **Créer un nouveau coffre chiffré** (action secondaire, création avec phrase de passe et NIP de verrouillage).
    3. **Essayer la démo en 1 clic** (accès instantané sans mot de passe au jeu de données complet : 2 écoles, 12 élèves, 4 semaines de suivi, 2 instantanés de Portrait d'habiletés ; active un discret bandeau d'information *« Mode démo actif — données fictives »* en haut de l'application).
  - Pied de carte : 3 pastilles factuelles sobres (`100 % hors ligne`, `Chiffrement AES-256-GCM`, `Zéro serveur · Loi 25`).

### 4.2 `Sidebar` — 5 vues, 1 seul état actif
- Largeur fixe `w-56` (224 px) sur desktop, repliable en rail `w-14` (56 px), tiroir coulissant sur petit écran.
- **Exactement 5 entrées de navigation** (jamais d'onglet « Mode À chaud » ni de vue « Dépistage » en V1) :
  1. `Aujourd'hui` (`CalendarCheck`)
  2. `Vagues & Groupes` — libellé dynamique **`Suivis & Groupes`** lorsque `modeOrganisation === 'continu_retrait'` (`Layers`)
  3. `Élèves` (`Users`)
  4. `Bilans & Suivi` (`FileText`)
  5. `Paramètres & Coffre` (`Settings`)
- **Règle d'état actif unique** : une seule entrée à la fois porte l'état actif (`bg-indigo-50 text-indigo-700 font-medium border-l-2 border-indigo-600` en clair ; `bg-indigo-950/60 text-indigo-300 border-l-2 border-indigo-400` en sombre). Les entrées inactives restent en neutre `slate-600` / `slate-400`.
- Pied de Sidebar minimal : version locale + indicateur discret du mode d'organisation actif (`RàI` / `Continu` / `Hybride`).

### 4.3 `TopBar` — 1 ligne compacte (`h-12`)
Une seule barre horizontale fixe en haut de la zone de contenu, sans retour à la ligne :

```text
┌──────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ [Sélecteur École*] │ [🔍 Rechercher élève, ÉL-014, classe...] │ +Séance +Pistage +Concert. │ ● Sauv. │ 👁 │ 🔒 │ ☀ │
└──────────────────────────────────────────────────────────────────────────────────────────────────────────┘
  * Affiché uniquement si ecoles.length >= 2
```

| Zone | Composant | Comportement précis |
| :--- | :--- | :--- |
| **Gauche (conditionnel)** | Sélecteur d'école | **Masqué si 1 seule école**. Si ≥ 2 écoles : menu déroulant compact (`Toutes les écoles` + nom de chaque école) filtrant immédiatement toutes les vues. |
| **Centre-gauche** | Recherche globale | Champ compact (`/` ou `Ctrl+K`) recherchant en temps réel par prénom, nom, `codeDiscret` (`ÉL-014`) et `nomGroupe` (classe). Résultats en popover clavier (`↑/↓/Entrée`) ouvrant directement la fiche élève ou le groupe. En Mode Discret, affiche uniquement les codes discrets. |
| **Centre-droit** | 3 actions rapides | `+ Séance` (ouvre la modale Mode « À chaud »), `+ Pistage` (ouvre la modale rapide de saisie CBM), `+ Concertation` (ouvre la modale rapide de `JournalCollaboration`). |
| **Droite** | Statut `.ortholock` | Pastille compacte : `Sauvegardé` (vert discret) ou `X modifs non enregistrées` (ambre cliquable déclenchant la sauvegarde immédiate `.ortholock`). Déclenche aussi l'alerte navigateur `beforeunload` si `modifsNonEnregistrees > 0`. |
| **Extrême droite** | Sécurité & thème | 1. **Bouton œil — Mode Discret** (`Eye` / `EyeOff`, surligné Indigo quand actif ; infobulle `Alt+M · Ctrl+Shift+H · 2× Échap`).<br>2. **Bouton Cadenas — Verrouillage NIP** (`Lock`, purge immédiate de la session active vers l'écran NIP).<br>3. **Bascule thème** clair/sombre (`Sun` / `Moon`). |

---

## 5. Composants critiques et patterns ergonomiques

### 5.1 Modale / Tiroir plein écran — Mode « À chaud » (< 30 s)
- **Conteneur** : tiroir latéral large ou modale plein écran (`inset-2 sm:inset-4`, fond neutre, `z-50`) qui ne change pas l'onglet actif de la Sidebar.
- **En-tête** : nom du dispositif, badge Palier (`P2`/`P3`) + modalité, date, durée (boutons rapides `30 / 45 / 60 min`), et bouton **`+ Pistage`**.
- **Bandeau de continuité** : affiche la `prochaineEtape` de la dernière séance tenue en surbrillance neutre (`« Suite prévue : ... »`).
- **Liste tactile des élèves du dispositif** :
  - Chaque ligne (hauteur compacte, cibles tactiles ≥ 36 px) comporte :
    - Nom de l'élève (ou `codeDiscret` en Mode Discret) + pastille ambre si consentement non signé.
    - **Contrôle segmenté Présence** : `[P]` (actif par défaut) `[A]` `[R]` `[S]`. Si `A` ou `S`, les pastilles d'étayage s'atténuent automatiquement.
    - **Pastilles d'étayage en 1 tap** : boutons pilules correspondant à `parametres.echelleEtayage` (ex. 4 boutons courts : `Modelage`, `Guidée +`, `Guidée -`, `Autonome`).
    - **Bouton Note (`Zone Bleue`)** : déplie un champ texte 1–2 lignes encadré en **Bleu** (`border-blue-300 bg-blue-50/50`) avec icône cadenas et mention *« Confidentiel — Dossier bleu »*.
- **Zone Prochaine étape** : champ 1 ligne `Prochaine étape pour la séance suivante`.
- **Barre d'actions fixe en pied** :
  - À gauche : **`Séance non tenue`** → ouvre un menu inline 4 motifs (`Sortie / Activité`, `Pédago / Congé`, `Absence ortho`, `Imprévu école`) validé en **1 clic supplémentaire** (2 clics total) avec bandeau de confirmation *« La prochaine étape précédente est reportée automatiquement »*.
  - À droite : `Annuler` et **`Enregistrer la séance`** (bouton Indigo primaire, raccourci `Ctrl+Entrée`).

### 5.2 Fiche `Élèves` : séparation visuelle *Dossier bleu* vs *Synthèses & Partage*
- **En-tête persistant de la fiche** : identité / `codeDiscret`, classe, école, badges Paliers actifs par domaine, badge `PI` (avec date de révision), pastille consentement éclairé (ambre si `non_demande` / `en_attente`, rose si `refuse`).
- **Double onglet de niveau supérieur à signature chromatique opposée** :
  - Onglet gauche : **`Dossier bleu (Confidentiel)`** — icône `Lock`, style actif **Bleu** (`border-b-2 border-blue-600 text-blue-700 bg-blue-50/70`), bandeau d'en-tête fin bleu rappelant *« Espace réservé à l'orthopédagogue — jamais exporté en brut »*.
    - Sous-onglets internes compacts : `Suivi & Séances` | `Pistage CBM` | `Portrait d'habiletés` | `Collaboration`.
  - Onglet droit : **`Synthèses & Partage`** — icône `Share2`, style actif **Émeraude** (`border-b-2 border-emerald-600 text-emerald-700 bg-emerald-50/70`), bandeau d'en-tête fin émeraude rappelant *« Résultats interprétés et partageables (PI / SPI / Titulaire / DAP) »*.
    - Sections : `Aides technologiques & PI` | `Bilans, Avis & Fiches` | `Synthèse du Portrait d'habiletés`.

### 5.3 UI du Portrait évolutif d'habiletés (`InstantaneHabiletes`)
Placé en sous-onglet dans **`Dossier bleu (Confidentiel)`** :
- **Barre d'outils supérieure** :
  - Sélecteur d'instantané actif (liste des dates) + sélecteur **Comparer avec** (`dateA` vs `dateB`).
  - Bouton **`Nouvel état des lieux`** (duplique l'instantané le plus récent à la date du jour).
  - Bouton **`Gérer les blocs`** (cases à cocher des 6 domaines pour n'afficher que les blocs pertinents pour cet élève).
  - Bouton secondaire bordé **Émeraude** : **`Pousser la synthèse vers Synthèses & Partage`** (ouvre un aperçu éditable de la synthèse interprétée avant de l'enregistrer côté partageable).
- **Échelle cliquable 5 niveaux (100 % orthopédagogique, non sommative)** :
  - Contrôle segmenté horizontal compact de 5 boutons par sous-habileté (palette progressive Indigo/Slate/Émeraude liée à l'autonomie, jamais de rouge/jaune/vert de bulletin) :
    1. `N/A` (`Non évalué / N/A`) — neutre `slate-100 text-slate-500`
    2. `Modelage` (`Modelage (fort étayage)`) — `slate-200 text-slate-700`
    3. `Guidée` (`Pratique guidée`) — `indigo-100 text-indigo-700`
    4. `Autonome` (`Autonome (en ortho)`) — `indigo-600 text-white`
    5. `Transféré` (`Transféré en classe`) — `emerald-600 text-white`
- **Aide-mémoire non destructif en ligne** : sous le libellé de la cible (avec `refPDA_optionnelle` en monospace discret si renseignée), une puce grisée facultative affiche la dernière observation de séance (ex. `Dern. séance 18 nov. · Pratique guidée`) sans bouton d'écrasement automatique.
- **Badges du comparateur visuel** :
  - `+1` / `+2` en **Émeraude** (gain).
  - `Stagnant > 8 sem.` en **Ambre** (même niveau < `transfere_classe` maintenu > 56 jours).
  - `-1` en **Rose** (régression).
- **Bouton `+ Cible maison`** en bas de chaque bloc actif pour ajouter rapidement une sous-habileté personnalisée.

### 5.4 Graphiques SVG natifs et comportement en Mode Discret
Tous les graphiques sont des composants React `<svg>` purs (zéro dépendance externe, responsive `viewBox`, thème clair/sombre via `currentColor` et classes Tailwind) :

1. **Courbe de pistage CBM (`CbmProgressChart.tsx`)** :
   - Axes datés (abscisse) et unité explicite (ordonnée : `MCPM`, `%`, `x/y`, etc.).
   - Points datés reliés par une ligne fine `indigo-600`.
   - **Ligne cible** en pointillés `slate-500` reliant `(dateDebut, scoreDepart)` à `(dateCible, scoreCible)`.
   - **Droite de tendance linéaire** en trait fin `emerald-600` (si pente dans le sens positif) ou `amber-600` (si stagnation/pente insuffisante), affichée uniquement dès **4 points** (avec mention de la pente hebdomadaire factuelle, ex. `+1,8 MCPM/sem.`).
   - **Lignes verticales annotées** en pointillés discrets lors de chaque changement de palier ou d'intensité (`P2 → P3`).
2. **Graphique Portrait d'habiletés par sous-domaine (`SkillsProfileChart.tsx`)** :
   - Barres horizontales comparatives par domaine actif (T1 fantôme/bordure vs T2 plein) montrant le profil de progression moyen vers l'autonomie et le transfert (exprimé sur l'échelle qualitative *Modelage → Guidée → Autonome → Transféré*, jamais en note sur 100).
3. **Jauge de fidélité / dose d'intervention (`DoseGauge.tsx`)** :
   - Barre horizontale empilée fine (`h-2.5`) distinguant : séances **reçues** (`indigo-600`), **absences élève** (`amber-400`) et **annulations scolaires/pédago** (`slate-300`), accompagnée d'une légende chiffrée `tabular-nums` (`11 reçues · 1 abs. · 2 annul. / 14 prévues`).
4. **Règle stricte du Mode Discret sur les SVG** :
   - Dès que le Mode Discret est actif (`Alt+M`, `Ctrl+Shift+H`, double `Échap` ou bouton œil), tout graphique SVG :
     - remplace immédiatement tout prénom/nom par le `codeDiscret` (`ÉL-014`) ;
     - masque ou floute (`blur-sm select-none` + libellé `Masqué — Mode Discret`) les annotations sensibles / détails nominatifs et désactive les infobulles détaillées afin qu'aucune donnée sensible ne soit lisible par-dessus l'épaule en classe.

### 5.5 Alertes déontologiques, contrôle anti-tiers et impression PDF
- **Contrôle anti-tiers** : avant tout export PDF, Fiche titulaire ou copie SPI, un encart rose liste chaque prénom/nom d'un autre élève du coffre détecté dans le texte (avec surlignage) et demande correction ou confirmation explicite.
- **Rappel Loi 25 obligatoire** : encart ambre compact au-dessus du bouton d'export final : *« Document contenant des renseignements personnels — enregistrer uniquement dans l'environnement autorisé par votre CSS ; ne jamais transmettre de résultats de dépistage universel à la maison. »*
- **Feuille de style `@media print`** : format Lettre nord-américain (`8.5in × 11in`, marges `1.5cm`), masquage total de la Sidebar, de la TopBar et des éléments de Zone Bleue, typographie noire haute lisibilité, en-tête institutionnel neutre (école, année scolaire, date, type de document) et pied de page *« Document orthopédagogique partageable — Résultats interprétés (Carnet Ortho) »*.
