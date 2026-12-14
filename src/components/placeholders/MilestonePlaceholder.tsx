import { Lock, Share2, ShieldCheck } from 'lucide-react';
import type { NavViewId } from '../../types/schema';
import { useVaultStore } from '../../store/useVaultStore';

const VIEW_METADATA: Record<
  NavViewId,
  { titre: string; jalon: string; resume: string; points: string[] }
> = {
  aujourdhui: {
    titre: "Aujourd'hui & Alertes",
    jalon: 'Jalon 2',
    resume: 'Tableau de bord quotidien avec accès en 1 clic au tiroir Mode « À chaud » (< 30 s) et 4 alertes opérationnelles.',
    points: [
      'Séances planifiées du jour et report automatique de la prochaine étape',
      'Alertes : pistages en retard (> 14 j P2 / > 7 j P3), consentements éclairés en attente, bilans et révisions PI',
    ],
  },
  vagues: {
    titre: 'Vagues & Groupes',
    jalon: 'Jalon 2',
    resume: 'Pilotage des vagues/blocs (ou suivis continus), sous-groupes de besoins, suivis individuels et coenseignement.',
    points: [
      'Gestion des inscriptions (InscriptionDispositif) et verdicts de sortie sans perte d’historique',
      'Jauge SVG de fidélité / dose réelle (séances reçues vs absences élève vs annulations scolaires)',
    ],
  },
  eleves: {
    titre: 'Dossiers Élèves',
    jalon: 'Jalon 3',
    resume: 'Annuaire multi-écoles et fiche individuelle cloisonnée : Dossier bleu (confidentiel) vs Synthèses & Partage.',
    points: [
      'Moteur CBM SVG natif (ligne cible, droite de tendance dès 4 points, verrou estNormalise)',
      'Portrait évolutif d’habiletés (échelle 5 niveaux 100 % ortho, comparateur > 8 sem., aide-mémoire non destructif)',
    ],
  },
  bilans: {
    titre: 'Bilans & Suivi',
    jalon: 'Jalon 4',
    resume: 'Rédaction « à froid » et exports partageables garantis sans Zone Bleue ni noms de tiers.',
    points: [
      'Gabarit Avis orthopédagogique (aides technologiques) pré-rempli avec les interventions préalables',
      'Copier-coller SPI structuré, PDF Bilan, Fiche titulaire « Pont vers la classe » et CSV agrégé direction',
    ],
  },
  parametres: {
    titre: 'Paramètres & Coffre (.ortholock)',
    jalon: 'Jalon 4',
    resume: 'Gestion complète du coffre chiffré, du NIP, de l’archivage annuel manuel (BAnQ 07-0800) et des réglages du CSS.',
    points: [
      'Bascule mode RàI par vagues / suivi continu / hybride et personnalisation de l’échelle d’étayage',
      'Écoles, classes titulaires, catalogue des mesures/sondes et archivage manuel sans purge automatique',
    ],
  },
};

export function MilestonePlaceholder() {
  const vault = useVaultStore((s) => s.vault);
  const activeView = useVaultStore((s) => s.activeView);
  const selectedEcoleId = useVaultStore((s) => s.selectedEcoleId);
  const selectedEleveId = useVaultStore((s) => s.selectedEleveId);
  const discreetMode = useVaultStore((s) => s.discreetMode);

  if (!vault) return null;

  const meta = VIEW_METADATA[activeView];
  const titre =
    activeView === 'vagues' && vault.parametres.modeOrganisation === 'continu_retrait'
      ? 'Suivis & Groupes'
      : meta.titre;

  const filteredEleves = vault.eleves.filter(
    (e) => selectedEcoleId === 'toutes' || e.ecoleId === selectedEcoleId,
  );
  const eleveIds = new Set(filteredEleves.map((e) => e.id));
  const filteredDispositifs = vault.dispositifs.filter(
    (d) => selectedEcoleId === 'toutes' || d.ecoleId === selectedEcoleId,
  );
  const dispIds = new Set(filteredDispositifs.map((d) => d.id));
  const filteredSeances = vault.seances.filter((s) => dispIds.has(s.dispositifId));
  const filteredSnapshots = vault.instantanesHabiletes.filter((s) => eleveIds.has(s.eleveId));
  const focusedEleve = selectedEleveId
    ? filteredEleves.find((e) => e.id === selectedEleveId)
    : undefined;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">{titre}</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">{meta.resume}</p>
        </div>
        <span className="rounded bg-indigo-50 px-2.5 py-1 font-mono text-xs font-medium text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
          Socle Jalon 1 · Vue complète au {meta.jalon}
        </span>
      </div>

      {/* Compteurs réels du coffre filtrés par école */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">Élèves suivis</div>
          <div className="mt-1 text-xl font-semibold tabular-nums">{filteredEleves.length}</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">Dispositifs actifs</div>
          <div className="mt-1 text-xl font-semibold tabular-nums">{filteredDispositifs.length}</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">Séances consignées</div>
          <div className="mt-1 text-xl font-semibold tabular-nums">{filteredSeances.length}</div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-xs text-slate-500 dark:text-slate-400">Instantanés habiletés</div>
          <div className="mt-1 text-xl font-semibold tabular-nums">{filteredSnapshots.length}</div>
        </div>
      </div>

      {focusedEleve && activeView === 'eleves' && (
        <div className="rounded-md border border-indigo-200 bg-indigo-50/70 px-3 py-2 text-xs text-indigo-800 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-200">
          Élève sélectionné depuis la recherche globale :{' '}
          <strong>
            {discreetMode
              ? focusedEleve.codeDiscret
              : `${focusedEleve.prenom} ${focusedEleve.nom} (${focusedEleve.codeDiscret})`}
          </strong>
        </div>
      )}

      {/* Aperçu du cloisonnement chromatique obligatoire (Bleu = Confidentiel / Émeraude = Partageable) */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-blue-200 bg-blue-50/60 p-4 dark:border-blue-900 dark:bg-blue-950/40">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-blue-800 dark:text-blue-300">
            <Lock className="h-4 w-4" />
            Zone Confidentielle — Dossier bleu
          </h2>
          <p className="mt-1.5 text-xs text-blue-900/80 dark:text-blue-200/80">
            Micro-notes de séance, résultats bruts de pistage, protocoles normalisés (<code>estNormalise: true</code>) et instantanés bruts du Portrait d’habiletés. Jamais exportés en brut.
          </p>
        </div>

        <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-4 dark:border-emerald-900 dark:bg-emerald-950/40">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
            <Share2 className="h-4 w-4" />
            Zone Partageable — Synthèses & Partage
          </h2>
          <p className="mt-1.5 text-xs text-emerald-900/80 dark:text-emerald-200/80">
            Bilans interprétés, Avis orthopédagogique (aides technologiques), Fiche titulaire « Pont vers la classe » et Copier-coller SPI avec contrôle anti-tiers.
          </p>
        </div>
      </div>

      {/* Périmètre prévu pour cette vue */}
      <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <ShieldCheck className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          Fonctionnalités prévues au {meta.jalon}
        </h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-slate-600 dark:text-slate-300">
          {meta.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
