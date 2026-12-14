# Spécifications métier — Carnet Ortho

> **Document de référence fonctionnel et déontologique** pour l'application web autonome *local-first* **Carnet Ortho**, destinée aux orthopédagogues scolaires du préscolaire et du primaire au Québec.

---

## 1. Vision produit, ancrage québécois et positionnement

### 1.1 Problème résolu et niche produit
Dans le réseau scolaire public québécois (Centres de services scolaires — CSS), les plateformes institutionnelles (**Mozaïk-Portail** et **SPI** de la GRICS) répondent à des fonctions administratives (assiduité, bulletins, DAP, rédaction formelle du PI), sans couvrir :
- la gestion agile des sous-groupes de besoins par vague ou suivi continu ;
- la saisie terrain « à chaud » des présences, niveaux d'étayage, annulations et micro-notes évolutives ;
- le pistage quantitatif des progrès (courbes CBM avec ligne cible et tendance) ;
- le suivi évolutif des habiletés orthopédagogiques ;
- la tenue strictement confidentielle du dossier orthopédagogique (*Dossier bleu*).

À l'inverse, les logiciels cliniques québécois (Psylio, GOrendezvous, Colib, Medexa) visent la pratique privée 1-à-1 et la facturation en SaaS infonuagique, et les plateformes MTSS/RTI nord-américaines (Branching Minds, FastBridge, aimswebPlus, easyCBM) sont anglophones, étrangères au PFEQ et hébergées hors Québec (obstacle Loi 25 / LAI art. 3.3 et 70.1).

**Carnet Ortho** est une **PWA 100 % locale (local-first)**, sans serveur nominatif, sans compte infonuagique et sans télémétrie, articulée autour d'un fichier de carnet chiffré (`.ortholock`) entièrement maîtrisé par l'orthopédagogue.

### 1.2 Référentiels officiels et réalités de terrain
- **Référentiels professionnels** :
  - *Référentiel de compétences pour une maîtrise professionnelle en orthopédagogie* (ADEREQ, 2015) : rôle pivot de l'évaluation-intervention, continuité et **transfert des apprentissages vers la classe** (sous-compétences 1.2.4 et 1.2.5), collaboration, éthique.
  - *Référentiel des compétences professionnelles liées à l'exercice de l'orthopédagogue au Québec* (L'ADOQ, 2018) : 4 domaines (Évaluation et intervention, Professionnalisme et éthique, Collaboration et coopération, Communication et gestion), Code de déontologie et Règlement sur la tenue des dossiers.
  - *Cadres de référence CSS* (CSSSH 2024, CSS des Rives-du-Saguenay 2021, CSMB 2019-2020) : déploiement du modèle **Réponse à l'intervention (RàI)** arrimé au **PFEQ** et à la **Progression des apprentissages (PDA)**.
  - *Loi sur l'instruction publique (LIP, art. 96.14)* : la direction d'école est imputable du Plan d'intervention (PI) ; l'orthopédagogue y contribue (forces, défis, cibles reliées au PFEQ, moyens, suivi des progrès) sans qu'un diagnostic médical/clinique soit requis. Depuis août 2023, le PI indique le recours au Protecteur national de l'élève et le refus de signature parental n'empêche pas sa mise en œuvre.
- **Écart « Prescrit vs Réel » (enquête Université de Sherbrooke, n = 134)** :
  - **91,8 %** interviennent principalement en individuel ou sous-groupe hors classe (vs 8,2 % directement en classe).
  - **18 %** travaillent dans **2 écoles ou plus** → support natif multi-écoles obligatoire.
  - **85,1 %** interviennent sur les aides technologiques.
  - Seulement **38,1 %** mènent des dépistages universels complets d'un niveau et **17,2 %** déclarent soutenir fréquemment le transfert en classe → l'outil doit fonctionner aussi bien en **mode RàI par vagues** qu'en **mode suivi continu en retrait** (ou hybride), tout en facilitant concrètement le transfert vers la classe (fiche titulaire « Pont vers la classe »).
- **Lacunes documentaires assumées (principe de transparence)** :
  1. Le libellé intégral des 8 compétences détaillées de L'ADOQ (2018) et les délais chiffrés exacts de conservation de la **règle 07-0800** du recueil BAnQ (2026, p. 71) n'ont pas été extraits des sources publiques : l'application s'appuie sur les 4 domaines officiels et **interdit toute purge automatique** (archivage annuel manuel uniquement, selon le calendrier du CSS).
  2. Les statistiques provinciales exactes sur la charge moyenne d'élèves et le taux d'annulation ne sont pas présumées : la dose réelle est calculée factuellement pour chaque dispositif.
  3. Les codes officiels de la PDA du MEQ sont prévus via un champ optionnel `refPDA_optionnelle` sans inventer de numérotation ministérielle non vérifiée.

---

## 2. Lexique québécois obligatoire (norme d'interface)

Tous les libellés d'interface, exports et messages utilisent exclusivement le lexique québécois officiel. Les anglicismes techniques (`Tier`, `pull-out`, `IEP`, `caseload`, `aimline` non traduit) et termes diagnostiques réservés sont **proscrits**.

| Catégorie | Termes exacts à utiliser dans Carnet Ortho | Termes proscrits |
| :--- | :--- | :--- |
| **Organisation RàI** | Palier 1, Palier 2, Palier 3 ; dépistage universel ; portrait de classe ; sous-groupe de besoins ; vague / bloc / cycle d'intervention (paramétrable) ; suivi individuel ; coenseignement ; rôle-conseil / soutien indirect | Tier 1/2/3, pull-out, caseload |
| **Démarche orthopédagogique** | Évaluation orthopédagogique ; pistage des progrès (monitorage) ; ligne cible ; droite de tendance ; plan de rééducation / remédiation ; rééducation corrective vs compensatoire ; niveau d'étayage et désétayage ; transfert des apprentissages | aimline (brut), diagnostic orthopédagogique |
| **Différenciation & aides techno** | Flexibilité (universelle, sans PI) ; mesure d'adaptation (au PI, sans modifier les exigences, ex. tiers-temps) ; modification (change les exigences/critères) ; **logiciel** (WordQ, Lexibar, Antidote) vs **fonction d'aide** (synthèse vocale, prédiction de mots, mise en évidence du mot lu, correcteur, dictée vocale) | confusion outil/fonction, accommodement anglophone |
| **Dossiers & livrables** | Consentement éclairé ; données brutes et protocoles d'évaluation ; notes de suivi / notes évolutives ; **Dossier orthopédagogique (Dossier bleu)** ; **Dossier d'aide particulière (DAP / dossier rouge)** ; bilan des interventions ; bilan orthopédagogique ; avis orthopédagogique ; plan d'intervention (PI) ; plan préventif ; fiche titulaire « Pont vers la classe » | IEP, notes de bulletin, rapport diagnostique |

---

## 3. Verrous légaux, déontologiques et confidentialité (Lignes rouges non négociables)

| # | Verrou | Base légale / déontologique | Implémentation produit obligatoire |
| :-: | :--- | :--- | :--- |
| **V1** | **Zéro diagnostic posé par l'orthopédagogue** | Loi 21 (Code des professions : troubles mentaux, troubles spécifiques d'apprentissage — dyslexie, dysorthographie, dyscalculie — TDAH, TDL, codes 14/33/53 réservés aux ordres habilités) | Aucun champ permettant à l'orthopédagogue de saisir un diagnostic. Toute conclusion reçue d'un professionnel habilité est isolée dans un champ explicitement intitulé : **`Conclusion/diagnostic externe (source professionnelle)`** avec source obligatoire (ex. orthophoniste, neuropsychologue, médecin). |
| **V2** | **Zéro note ni calcul de bulletin PFEQ** | Cadres CSS, rôle exclusif du titulaire en évaluation sommative | Aucune moyenne, aucune pondération d'étape, aucune cote PFEQ et **aucune échelle des niveaux de compétence du MEQ** (ni dans le pistage, ni dans le Portrait d'habiletés). Les résultats de dépistage ne comptent jamais au bulletin et ne sont jamais transmis aux parents. |
| **V3** | **Cloisonnement strict `Zone Bleue` vs `Zone Partageable`** | L'ADOQ (Règlement sur la tenue des dossiers), CSSSH, CSMB, protection de la validité psychométrique et des droits d'auteur | Tout objet de la **Zone Bleue** (`microNoteConfidentielle`, données brutes de dépistage/pistage, `analyseErreurs`, mesures avec `estNormalise: true`, instantanés bruts du Portrait d'habiletés, entrées confidentielles du journal de collaboration) est **exclu par construction** du moteur d'export PDF, Fiche titulaire et Copier-coller SPI. |
| **V4** | **Éclatement des sous-groupes sans noms des pairs + contrôle anti-tiers** | LAI art. 62 (confidentialité inter-élèves) | L'affichage d'une séance de sous-groupe dans la fiche individuelle d'un élève (et toute synthèse/export) n'extrait que la participation de cet élève, **sans jamais exposer les noms des autres élèves du groupe**. Avant tout export (PDF, Fiche titulaire, SPI), un **contrôle anti-tiers automatique** scanne le texte rédigé pour détecter toute mention accidentelle du prénom ou nom d'un autre élève du carnet et affiche un avertissement bloquant/confirmable. |
| **V5** | **100 % local-first, zéro requête réseau, zéro IA / moteur prédictif** | LAI modernisée par la Loi 25 (art. 3.3 EFVP, art. 62, art. 70.1 transferts hors Québec, art. 73) ; **décision CAI CSS du Val-des-Cerfs (nov. 2022)** | PWA entièrement hors ligne, en-tête CSP strict (`connect-src 'none'`), aucune télémétrie, aucun compte cloud, aucun scribe audio ni algorithme prédictif de trouble ou de décrochage. Les calculs CBM sont strictement descriptifs (droite de tendance linéaire factuelle). |
| **V6** | **Chiffrement fort `.ortholock` + zéro clair dans `localStorage`** | Règlement sur l'anonymisation (mai 2024 : la pseudonymisation par code ne soustrait pas le fichier à la Loi 25), LAI art. 73 | Chiffrement client-side **AES-256-GCM** + dérivation de clé **PBKDF2-SHA256 (310 000 itérations)** via Web Crypto API. Aucune donnée nominative stockée en clair dans `localStorage`. Sauvegarde via File System Access API (avec téléchargement manuel de secours). |
| **V7** | **Zéro purge automatique (BAnQ règle 07-0800)** | Recueil de conservation des CSS (BAnQ, 2026) | Aucune suppression automatique par ancienneté. Seul un **archivage annuel manuel** (`statutArchive: true` + export d'archive `.ortholock`) et une suppression explicitement confirmée par l'orthopédagogue selon le calendrier de son CSS sont autorisés. |
| **V8** | **Séquence préalable aux aides technologiques** | Cadres CSS primaire (intervention intensive préalable documentée) | Le gabarit **`Avis orthopédagogique (aides technologiques)`** pré-remplit automatiquement l'historique factuel des interventions préalables (durée, modalités, dose réelle, flexibilités essayées, réponse observée) avant toute recommandation d'essai ou de maintien. |
| **V9** | **Consentement éclairé et rappels déontologiques** | L'ADOQ, CSSSH (consentement obligatoire pour ouvrir le dossier bleu) | Pastille d'alerte visible sur toute fiche d'élève actif en suivi sans `consentementEclaire.statut === 'signe'`. Bannière d'avertissement systématique avant tout export PDF/SPI (*« Document contenant des renseignements personnels — enregistrer uniquement dans l'environnement autorisé par votre CSS ; ne jamais transmettre de résultats de dépistage universel à la maison »*). |

### 3.1 Anti-fonctionnalités (hors périmètre assumé)
Carnet Ortho exclut délibérément :
1. Facturation, comptabilité, reçus d'assurance et prise de rendez-vous clients (pratique privée).
2. Banque d'exercices interactifs ou interface élève.
3. Calcul de notes, pondérations d'étape ou bulletins PFEQ.
4. Module de diagnostic clinique ou cotation psychométrique réservée (WISC-V, indices cognitifs, actes réservés Loi 21).
5. Compte cloud obligatoire, synchronisation serveur nominative ou assistant/scribe IA.
6. Portail parents ou messagerie intégrée (redondants avec Mozaïk-Portail et la messagerie du CSS).

---

## 4. Architecture fonctionnelle V1 (5 vues + Mode « À chaud » en tiroir)

### 4.1 Navigation principale V1 (5 vues exactement)

| # | Libellé Sidebar | Rôle principal | Rythme d'usage |
| :-: | :--- | :--- | :--- |
| 1 | **`Aujourd'hui`** | Tableau de bord opérationnel : séances du jour (accès 1 clic au Mode « À chaud ») et 4 alertes prioritaires (pistages en retard > 14 j P2 / > 7 j P3, consentements en attente, bilans de fin de vague à compléter, révisions de PI à venir). | Quotidien (« à chaud ») |
| 2 | **`Vagues & Groupes`** *(renommé **`Suivis & Groupes`** en mode continu)* | Pilotage des vagues/blocs d'intervention (ou liste continue en mode `continu_retrait`), cartes des dispositifs (sous-groupes de besoins, suivi individuel, coenseignement), gestion des inscriptions (`InscriptionDispositif`), cibles actives, horaires (cycle 5/9/10 j) et jauge de fidélité / dose réelle. | Hebdomadaire & changement de vague |
| 3 | **`Élèves`** | Annuaire filtrable (école, classe, palier, PI, aide techno, consentement, archivés) ouvrant la fiche individuelle cloisonnée : **Dossier bleu (Zone Confidentielle)** — incluant le sous-onglet **Portrait d'habiletés** et le **Pistage CBM** — vs **Synthèses & Partage (Zone Partageable)**. | Quotidien & « à froid » |
| 4 | **`Bilans & Suivi`** | Espace « à froid » de rédaction et d'export : bilans fin de vague / fin d'étape / annuel, **Avis orthopédagogique (aides technologiques)**, fiche titulaire « Pont vers la classe », générateur **Copier-coller SPI**, journal global de concertation, et export CSV agrégé sans noms pour la direction. | Fin de vague / d'étape / rencontres PI |
| 5 | **`Paramètres`** | Section **Fichier du carnet & sécurité** (`.ortholock` : enregistrement, ouverture, changement de phrase de passe, verrouillage NIP & délai d'inactivité 5/10/15 min, archivage annuel manuel BAnQ), configuration du milieu (écoles, classes, années/étapes, mode RàI/continu/hybride, libellé de cycle, échelle d'étayage, catalogue de mesures et cibles). | Début d'année & ponctuel |

> **Report en V2 (avec schéma déjà prêt en V1)** : Le module **`Dépistage universel & Portrait de classe`** (matrice couleur rouge/jaune/vert par classe et fenêtre Automne/Hiver/Printemps, import CSV/Excel, assistant de formation de sous-groupes) est reporté en V2. Toutefois, les entités `ClasseTitulaire`, `DefinitionMesure` (`type: 'depistage' | 'pistage' | 'normalise' | 'tache_maison'`, `seuilsParNiveau`) et `MesureEleve` (`fenetre`) sont présentes dans le schéma V1 afin d'éviter **toute migration de carnet `.ortholock`** lors du passage en V2.

### 4.2 Mode « À chaud » (Modale / Tiroir plein écran — hors menu latéral)
Conçu pour une saisie terrain **en moins de 30 secondes** (entre deux périodes ou en fin de séance), accessible en 1 clic depuis `Aujourd'hui`, `Vagues & Groupes`, `+ Séance` en TopBar ou une fiche `Élèves` :
1. **Contexte immédiat** : nom du dispositif, date, durée prévue/réelle, cibles actives reconduites par défaut, et **encadré de rappel de la `prochaineEtape`** saisie à la séance précédente.
2. **Grille tactile par élève** :
   - Présence pré-cochée à **`P` (Présent)** par défaut (`P` Présent | `A` Absent | `R` Retard | `S` Sortie/Activité).
   - Sélection en **1 tap** du **niveau d'étayage** selon l'échelle configurée par l'orthopédagogue (défaut 4 niveaux explicites : *Modelage*, *Pratique guidée — fort étayage*, *Pratique guidée — léger étayage*, *Pratique autonome* ; ou 3 niveaux : *Avec aide*, *En progression*, *Autonome* ; ou codes personnalisés).
   - Zone pliable **Micro-note confidentielle (`Zone Bleue`)** identifiée visuellement en bleu, jamais exportable.
   - Accès 1 clic `+ Pistage` pour consigner un score de sonde en fin de séance sans quitter le tiroir.
3. **Champ `Prochaine étape`** : une ligne pour amorcer automatiquement la séance suivante.
4. **Annulation en 2 clics (~8 secondes)** :
   - Clic 1 : `Séance non tenue`.
   - Clic 2 : choix du motif (`Sortie / Activité` → `annulee_ecole`, `Pédago / Congé` → `conge_pedago`, `Absence ortho` → `annulee_ortho`, `Imprévu école` → `annulee_ecole`).
   - **Comportement obligatoire** : la `prochaineEtape` de la dernière séance tenue est **reportée automatiquement** afin de ne pas briser la continuité pédagogique, et la séance annulée est comptabilisée distinctement dans la **jauge de fidélité / dose réelle** (séances reçues vs absences élève vs annulations scolaires).

---

## 5. Spécification détaillée des modules métiers clés V1

### 5.1 Fiche `Élèves` : cloisonnement bi-zone strict
Chaque fiche élève affiche en en-tête : identité (ou `codeDiscret` en Mode Discret), école, classe, palier(s) actif(s) par domaine, indicateurs PI / aides technologiques, et **alerte visuelle si le consentement éclairé n'est pas signé**.

La fiche se divise en deux espaces visuellement opposés :

#### A. Onglet `Dossier bleu (Confidentiel)` — code couleur **Bleu**
Contient 4 sous-sections strictement non exportables en brut :
1. **Suivi & Séances** : chronologie `HistoriquePalier` par domaine (avec date début/fin et motif de transition), dispositifs inscrits (`InscriptionDispositif` et verdicts de sortie), jauge de dose réelle, historique des séances **éclaté sans noms des pairs** avec micro-notes confidentielles, et champ isolé `Conclusion/diagnostic externe (source professionnelle)`.
2. **Pistage des progrès (Moteur CBM)** :
   - Gestion des unités hétérogènes (`mcpm`, `pct`, `score_brut`, `centile`, `ecart_type`, `sec`, `qualitatif`).
   - Saisie rapide `+ Pistage` (~15 s) avec sonde active présélectionnée et champ optionnel `analyseErreurs` (Zone Bleue).
   - **Courbe SVG native** : points datés, **ligne cible** (reliant `scoreDepart` à `scoreCible` entre `dateDebut` et `dateCible`), **droite de tendance linéaire** calculée dès **4 à 6 points** (pente factuelle par semaine), et **lignes verticales annotées** à chaque changement de palier ou d'intensité.
   - Protection psychométrique : toute mesure issue d'une `DefinitionMesure` avec `estNormalise: true` porte un cadenas « Protocole normalisé — exclu de tout export brut ».
3. **Portrait évolutif d'habiletés (`InstantaneHabiletes`)** *(détaillé en section 5.2)*.
4. **Journal de collaboration (entrées confidentielles & partagées)** : concertations avec titulaire, parent, direction, orthophoniste, psychologue, T.E.S.

#### B. Onglet `Synthèses & Partage` — code couleur **Émeraude**
1. **Aides technologiques & Adaptations PI** : liste structurée des aides (`logiciel` distinct des `fonctionsAide[]`, statut `essai | valide`), adaptations au PI (flexibilité vs adaptation vs modification), dates de révision du PI.
2. **Bilans, Avis & Fiches** : accès direct à la rédaction et exportation (Bilan fin de vague/étape/annuel, **Avis orthopédagogique aides technologiques**, Fiche titulaire « Pont vers la classe », **Copier-coller SPI**).
3. **Synthèse issue du Portrait d'habiletés** : résumé interprété et contextualisé poussé volontairement par l'orthopédagogue depuis le Portrait d'habiletés (modifiable avant export).

---

### 5.2 Portrait évolutif d'habiletés (`InstantaneHabiletes`) — inclus dès la V1

Le Portrait évolutif d'habiletés permet de dresser et faire évoluer un portrait qualitatif fin des sous-habiletés de l'élève dans une logique 100 % orthopédagogique d'étayage et de transfert.

#### Positionnement et confidentialité
- **Lieu** : sous-onglet dédié dans la fiche `Élèves`, du côté **`Dossier bleu (Confidentiel)`** pour les instantanés datés et notes de travail.
- **Pont vers le partageable** : un bouton explicite **`Pousser une synthèse vers Synthèses & Partage`** génère une synthèse textuelle interprétée (forces autonomes/transférées, habiletés en consolidation, priorités en étayage) éditable par l'orthopédagogue pour alimenter les bilans, le copier-coller SPI ou la fiche titulaire — **sans jamais exposer les grilles brutes ni les micro-notes**.

#### Échelle cliquable 100 % orthopédagogique (non sommative)
Interdiction stricte de toute échelle ministérielle des niveaux de compétence du MEQ, de note chiffrée ou de pourcentage de bulletin. L'échelle comporte **5 niveaux cliquables** traduisant le continuum de désétayage et de transfert :

| Rang interne (comparateur) | Clé technique | Libellé exact à l'écran | Signification orthopédagogique |
| :-: | :--- | :--- | :--- |
| `null` | `non_evalue` | **Non évalué / N/A** | Habileté non observée ou non pertinente à cette date. |
| `1` | `modelage` | **Modelage (fort étayage)** | L'élève observe ou réalise l'habileté avec démonstration explicite et guidage soutenu. |
| `2` | `pratique_guidee` | **Pratique guidée** | L'élève mobilise l'habileté avec indices, outils de référence ou rétroaction immédiate. |
| `3` | `autonome_ortho` | **Autonome (en ortho)** | L'élève applique l'habileté seul en contexte d'intervention orthopédagogique. |
| `4` | `transfere_classe` | **Transféré en classe** | L'élève réinvestit l'habileté de façon autonome en classe ordinaire (validé avec le titulaire). |

#### Catalogue modulaire par blocs (6 domaines, 8 à 15 sous-habiletés observables par bloc)
Pour éviter toute surcharge visuelle, **seuls les blocs pertinents sont activés pour un élève donné** (`blocsHabiletesActifs[]` sur la fiche élève). Chaque sous-habileté du catalogue inclut un champ `refPDA_optionnelle` et l'orthopédagogue peut ajouter librement des **cibles maison** (`estPersonnalisee: true`) dans n'importe quel bloc.

| Bloc / Domaine | Nb cibles préchargées | Exemples de sous-habiletés observables préchargées (8 à 15 par bloc) |
| :--- | :-: | :--- |
| **Lecture** | 12 | Conscience phonémique (segmentation/fusion) ; Correspondances graphèmes-phonèmes simples ; Graphèmes complexes et contextuels ; Décodage de pseudomots ; Reconnaissance orthographique de mots fréquents ; Décodage de mots plurisyllabiques ; Fluidité — précision ; Fluidité — vitesse et prosodie ; Compréhension littérale (idées explicites) ; Compréhension inférentielle (liens implicites) ; Contrôle de la compréhension et autorégulation (dépannage) ; Repérage d'indices morphologiques (préfixes, suffixes, familles). |
| **Écriture** | 11 | Geste graphique / lisibilité et endurance motrice ; Encodage phonologique (correspondance sons-lettres) ; Orthographe lexicale des mots fréquents ; Règles contextuelles (m/b/p, c/ç, g/gu, s/ss) ; Segmentation des mots et frontières lexicales ; Accord dans le groupe du nom (genre et nombre) ; Accord du verbe avec son sujet ; Homophones grammaticaux usuels ; Planification et organisation des idées ; Structure de phrase et ponctuation de base ; Révision et autocorection guidée d'un texte. |
| **Mathématique** | 11 | Dénombrement et correspondance terme à terme ; Sens du nombre et valeur de position ; Comparaison, ordre et droite numérique ; Décomposition et recomposition des nombres ; Faits numériques additifs/soustractifs ; Faits numériques multiplicatifs/divisifs ; Sens des opérations (choix de l'opération) ; Procédures de calcul mental et écrit ; Représentation et compréhension de situations-problèmes ; Fractions et nombres décimaux (sens et représentation) ; Estimation et vérification de la vraisemblance. |
| **Aides technologiques** | 9 | Maîtrise de base du poste/tablette et gestion des fichiers ; Utilisation de la synthèse vocale (rétroaction en lecture) ; Réglage autonome de la vitesse et de la mise en évidence du mot lu ; Utilisation de la prédiction de mots en écriture ; Sélection critique du mot proposé (écoute avant choix) ; Utilisation du correcteur orthographique/grammatical ; Organisation d'un document numérique (structuration, mise en page) ; Recours à la dictée vocale et révision du texte dicté ; Mobilisation autonome des fonctions d'aide en situation d'évaluation/classe. |
| **Autorégulation / Stratégies** | 9 | Mise en route et compréhension des consignes ; Planification des étapes d'une tâche ; Maintien de l'attention et gestion des distracteurs ; Utilisation d'aides visuelles, référentiels et listes de vérification ; Vérification et autoévaluation de sa démarche ; Gestion de la frustration et persévérance devant l'erreur ; Demande d'aide ciblée et pertinente ; Gestion du temps alloué à une tâche ; Verbalisation métacognitive des stratégies utilisées. |
| **Oral** | 8 | Compréhension de consignes orales complexes ; Compréhension d'un récit ou texte lu à voix haute ; Précision et évocation du vocabulaire scolaire ; Structuration du discours narratif ou explicatif ; Formulation d'idées en phrases complètes ; Prise de parole et tour de rôle en sous-groupe ; Reformulation dans ses propres mots ; Écoute active et réponse pertinente aux pairs. |

#### Instantanés datés (*Snapshots*), comparateur et aide-mémoire non destructif
- **Duplication rapide (`Nouvel état des lieux`)** : un clic crée un nouvel instantané à la date du jour en **copiant exactement les niveaux du dernier instantané** ; l'orthopédagogue ne clique que les habiletés ayant évolué (~1 minute de mise à jour).
- **Comparateur visuel automatique entre deux dates** (`dateA` vs `dateB`) :
  - **Gains** (vert émeraude) : rang(`dateB`) > rang(`dateA`).
  - **Habiletés stagnantes > 8 semaines** (ambre) : même niveau `modelage`, `pratique_guidee` ou `autonome_ortho` maintenu sur une durée strictement supérieure à **56 jours** entre deux instantanés (ou depuis le dernier changement constaté) sans progression vers le niveau supérieur.
  - **Régressions** (rose/rouge) : rang(`dateB`) < rang(`dateA`).
- **Graphique SVG natif par sous-domaine** : visualisation claire (barres de progression / répartition par bloc de domaine entre T1 et T2) rendue 100 % côté client, automatiquement anonymisée en Mode Discret.
- **Aide-mémoire d'étayage en séance (non destructif)** : en regard de chaque habileté liée à une cible travaillée en séance, un discret badge informatif affiche la **dernière observation d'étayage en séance** (ex. *« Dern. séance 12 nov. : Pratique guidée »*). Cet indice sert uniquement de repère visuel et **n'écrase jamais automatiquement** le niveau consigné dans le Portrait d'habiletés.

---

### 5.3 Gabarit `Avis orthopédagogique (aides technologiques)` (inclus dès la V1)
Intégré à `Bilans & Suivi` et à `Élèves → Synthèses & Partage` (`BilanSynthese.type = 'avis_aide_techno'`) :
- **Pré-remplissage automatique** depuis les données du carnet (Zone Partageable uniquement, jamais les micro-notes brutes ni les protocoles normalisés) :
  1. Identification de l'élève, école, classe, niveau, statut du consentement et du PI.
  2. **Historique factuel des interventions préalables** : dispositifs suivis, période (dates début/fin), paliers traversés, modalités, **dose réelle cumulée** (séances tenues / planifiées, absences, annulations), mesures de flexibilité déjà offertes.
  3. **Réponse observée à l'intervention** : synthèse de la trajectoire de pistage (sans données brutes normalisées) et, si disponible, synthèse interprétée du Portrait d'habiletés.
  4. **Analyse des besoins compensatoires** : distinction explicite **fonctions d'aide recommandées** (synthèse vocale, prédiction de mots, mise en évidence, correcteur, dictée vocale) vs **logiciel(s)** envisagé(s) (`WordQ`, `Lexibar`, `Antidote`, etc.) et statut (`essai | valide`).
  5. **Plan d'accompagnement et de transfert en classe** : modalités d'apprentissage de l'outil, rôle du titulaire, conditions de révision.
- **Validation avant export** : passage obligatoire par le contrôle anti-tiers + rappel déontologique Loi 25.

---

### 5.4 Autres livrables et exports V1
1. **Copier-coller structuré SPI / PI** : texte brut calibré sur le canevas national du SPI (`Capacités` / `Besoins` / `Objectifs` / `Moyens` / `Suivi`), sans aucune donnée de Zone Bleue, avec contrôle anti-tiers.
2. **Bilan des interventions / Bilan orthopédagogique (PDF imprimable)** : fin de vague, fin d'étape ou annuel ; pré-remplit les faits objectifs (cibles, dose réelle, modalités, aides techno) et laisse la synthèse interprétée à l'orthopédagogue.
3. **Fiche titulaire 1 page « Pont vers la classe » (PDF imprimable)** : synthèse ultra-concise (forces, 2 à 3 stratégies concrètes réinvestissables immédiatement en classe, aides techno/adaptations) conçue pour combler le déficit de transfert en classe (17,2 % sur le terrain).
4. **Export CSV de statistiques agrégées (sans noms)** : volumes par école, niveau, palier, modalité, séances tenues/annulées et nombre de suivis — destiné aux bilans de service transmis à la direction sans aucun renseignement personnel.
5. **Fichier du carnet chiffré `.ortholock`** : export complet chiffré AES-256-GCM + archive annuelle manuelle (BAnQ règle 07-0800).

---

## 6. Top 5 des micro-parcours critiques (objectifs chronométrés)

| # | Parcours | Cible temps / gestes | Déroulé exact |
| :-: | :--- | :--- | :--- |
| 1 | **Consigner une séance de sous-groupe (4 élèves) « à chaud »** | **< 25 s** (3 étapes) | Depuis `Aujourd'hui` → clic sur la séance (Modale « À chaud », tous `Présent`, cibles reconduites, rappel `prochaineEtape`) → 1 tap par élève sur son étayage + `prochaineEtape` optionnelle → `Enregistrer`. |
| 2 | **Annuler une séance sans briser la suite** | **< 8 s** (2 clics) | Sur la carte séance ou dans le tiroir → clic 1 `Séance non tenue` → clic 2 sur le motif (`Sortie`, `Pédago`, `Absence ortho`, `Imprévu`) → report automatique de la `prochaineEtape` et mise à jour exacte de la dose. |
| 3 | **Saisir un point de pistage et lire la courbe** | **< 15 s** (3 clics) | `+ Pistage` (TopBar, tiroir « À chaud » ou fiche élève) → sonde active présélectionnée → score (ex. `52`) → `Valider` → rafraîchissement instantané de la courbe SVG (ligne cible + tendance). |
| 4 | **Activer le Mode Discret en classe** | **< 2 s** (1 geste) | Clic sur le bouton œil en TopBar ou raccourci `Alt+M`, `Ctrl+Shift+H` ou double `Échap` → remplacement immédiat de tous les noms par `codeDiscret` et masquage/anonymisation des graphiques SVG sans quitter l'écran actif. |
| 5 | **Mettre à jour un Portrait d'habiletés ou produire une contribution SPI** | **~60 s** (Portrait) / **~25 s** (SPI) | Portrait : `Nouvel état des lieux` (duplique T-1) → clics sur les habiletés modifiées → comparateur instantané. SPI : `Préparer contribution PI` → ajustement → contrôle anti-tiers → `Copier pour SPI`. |

---

## 7. Socle universel vs paramètres configurables

| Socle universel québécois (natif) | Paramètres configurables par CSS / école (`ParametresConfigurables`) |
| :--- | :--- |
| Lexique québécois officiel (Paliers 1–2–3, PI, DAP, PFEQ, flexibilité/adaptation/modification). | **Mode d'organisation** : `rai_vagues` (`Vagues & Groupes`), `continu_retrait` (`Suivis & Groupes`) ou `hybride`. |
| 6 domaines d'intervention (Lecture, Écriture, Aides techno, Mathématique, Autorégulation, Oral). | **Libellé de cycle** : `Vague`, `Bloc` ou `Cycle` ; durée par défaut (6–8 sem., 8–16 sem. ou 3 étapes). |
| Cloisonnement strict Zone Bleue / Zone Partageable et contrôle anti-tiers. | **Échelle d'étayage** : 4 niveaux explicites, 3 niveaux simplifiés ou codes personnalisés. |
| Portrait évolutif d'habiletés (échelle 5 niveaux non sommative). | **Cycle horaire par école** : 5, 9 ou 10 jours ; durée standard des séances (30, 45 ou 60 min). |
| Gestion native multi-écoles (sélecteur conditionnel si ≥ 2 écoles). | **Seuils d'alerte de pistage** (défaut : 14 jours en Palier 2, 7 jours en Palier 3) et **délai de verrouillage NIP** (5, 10 ou 15 min). |
| Exclusion absolue des diagnostics Loi 21, des notes de bulletin et de l'IA. | **Catalogue de mesures (`DefinitionMesure`)**, unités, seuils par niveau (prêt V2) et cibles maison. |
