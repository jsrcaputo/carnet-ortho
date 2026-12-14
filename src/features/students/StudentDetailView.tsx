import { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Archive,
  ArchiveRestore,
  ArrowLeft,
  Edit3,
  Laptop,
  Lock,
  Share2,
} from 'lucide-react';
import type { Eleve } from '../../types/schema';
import { getStudentDisplayName } from '../../services/sessionSelectors';
import { useVaultStore } from '../../store/useVaultStore';
import { CbmTab } from './bluezone/CbmTab';
import { ChronologieTab } from './bluezone/ChronologieTab';
import { SessionsTracesTab } from './bluezone/SessionsTracesTab';
import { SkillsPortraitTab } from './bluezone/SkillsPortraitTab';
import { ShareableTab } from './shareable/ShareableTab';

type MainZoneTab = 'dossier_bleu' | 'syntheses_partage';
type BlueSubTab = 'portrait' | 'cbm' | 'chronologie' | 'seances';

interface StudentDetailViewProps {
  eleve: Eleve;
  onBack: () => void;
  onEdit: (eleve: Eleve) => void;
}

export function StudentDetailView({ eleve, onBack, onEdit }: StudentDetailViewProps) {
  const vault = useVaultStore((s) => s.vault);
  const discreetMode = useVaultStore((s) => s.discreetMode);
  const openQuickProbe = useVaultStore((s) => s.openQuickProbe);
  const updateVault = useVaultStore((s) => s.updateVault);
  const showToast = useVaultStore((s) => s.showToast);

  const [mainTab, setMainTab] = useState<MainZoneTab>('dossier_bleu');
  const [blueSubTab, setBlueSubTab] = useState<BlueSubTab>('portrait');

  if (!vault) return null;

  const ecole = vault.ecoles.find((e) => e.id === eleve.ecoleId);
  const classe = vault.classesTitulaires.find((c) => c.id === eleve.classeActuelleId);
  const activePaliers = vault.historiquesPaliers.filter(
    (h) => h.eleveId === eleve.id && h.dateFin === null,
  );
  const missingConsent = eleve.consentementEclaire.statut !== 'signe';

  const handleToggleArchive = () => {
    const nextArchive = !eleve.statutArchive;
    updateVault((curr) => ({
      ...curr,
      eleves: curr.eleves.map((el) =>
        el.id === eleve.id ? { ...el, statutArchive: nextArchive } : el,
      ),
    }));
    showToast(
      nextArchive
        ? 'Dossier archivé manuellement (aucune suppression — règle BAnQ 07-0800).'
        : 'Dossier restauré dans la liste active.',
      'info',
    );
  };

  return (
    <div className="space-y-4">
      {/* En-tête persistant de la fiche élève */}
      <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <button
              type="button"
              onClick={onBack}
              title="Retour à la liste des élèves"
              className="mt-0.5 inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                  {getStudentDisplayName(eleve, discreetMode)}
                </h1>
                {!discreetMode && (
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {eleve.codeDiscret}
                  </span>
                )}
                {eleve.statutArchive && (
                  <span className="rounded bg-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    Archivé (BAnQ)
                  </span>
                )}
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                {ecole && <span>{ecole.nom}</span>}
                {classe && (
                  <span>
                    · Gr. {classe.nomGroupe} ({classe.niveau}) — {classe.nomTitulaire}
                  </span>
                )}
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                {activePaliers.map((h) => (
                  <span key={h.id} className="rounded bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                    Palier {h.palier} · {h.domaine}
                  </span>
                ))}
                {eleve.aPlanIntervention && (
                  <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                    PI actif
                  </span>
                )}
                {eleve.aidesTechno.length > 0 && (
                  <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    <Laptop className="h-3 w-3" />
                    {eleve.aidesTechno.map((a) => a.logiciel).join(', ')}
                  </span>
                )}
                {missingConsent && (
                  <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                    <AlertTriangle className="h-3 w-3" />
                    Consentement éclairé : {eleve.consentementEclaire.statut.replace('_', ' ')}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => openQuickProbe({ eleveId: eleve.id })}
              className="inline-flex h-8 items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
            >
              <Activity className="h-3.5 w-3.5" /> + Pistage
            </button>
            <button
              type="button"
              onClick={() => onEdit(eleve)}
              className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Edit3 className="h-3.5 w-3.5" /> Modifier
            </button>
            <button
              type="button"
              onClick={handleToggleArchive}
              title="Archivage annuel manuel uniquement — zéro purge auto (BAnQ règle 07-0800)"
              className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              {eleve.statutArchive ? (
                <><ArchiveRestore className="h-3.5 w-3.5" /> Restaurer</>
              ) : (
                <><Archive className="h-3.5 w-3.5" /> Archiver</>
              )}
            </button>
          </div>
        </div>

        {/* Double onglet bi-zone visuellement opposé : Bleu (Confidentiel) vs Émeraude (Partageable) */}
        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setMainTab('dossier_bleu')}
            className={`flex items-center justify-center gap-2 rounded-md border-b-2 px-3 py-2 text-xs font-semibold transition ${
              mainTab === 'dossier_bleu'
                ? 'border-blue-600 bg-blue-50 text-blue-800 dark:border-blue-400 dark:bg-blue-950/60 dark:text-blue-200'
                : 'border-transparent bg-slate-50 text-slate-600 hover:bg-slate-100 dark:bg-slate-950 dark:text-slate-400'
            }`}
          >
            <Lock className="h-3.5 w-3.5" />
            Dossier bleu (Confidentiel)
          </button>

          <button
            type="button"
            onClick={() => setMainTab('syntheses_partage')}
            className={`flex items-center justify-center gap-2 rounded-md border-b-2 px-3 py-2 text-xs font-semibold transition ${
              mainTab === 'syntheses_partage'
                ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-400 dark:bg-emerald-950/60 dark:text-emerald-200'
                : 'border-transparent bg-slate-50 text-slate-600 hover:bg-slate-100 dark:bg-slate-950 dark:text-slate-400'
            }`}
          >
            <Share2 className="h-3.5 w-3.5" />
            Synthèses & Partage
          </button>
        </div>
      </div>

      {/* Contenu de la zone active */}
      {mainTab === 'dossier_bleu' ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-blue-200 bg-blue-50/70 px-3 py-2 text-xs text-blue-900 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200">
            <span className="flex items-center gap-1.5 font-medium">
              <Lock className="h-3.5 w-3.5" />
              Zone Confidentielle (Dossier bleu) — réservée à l’orthopédagogue, jamais exportée en brut.
            </span>
            <div className="flex flex-wrap gap-1">
              {([
                ['portrait', 'Portrait d’habiletés'],
                ['cbm', 'Pistage CBM'],
                ['chronologie', 'Chronologie & Paliers'],
                ['seances', 'Séances & Traces'],
              ] as const).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setBlueSubTab(id)}
                  className={`rounded px-2.5 py-1 text-xs font-medium transition ${
                    blueSubTab === id
                      ? 'bg-blue-700 text-white'
                      : 'bg-white text-blue-800 hover:bg-blue-100 dark:bg-slate-900 dark:text-blue-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {blueSubTab === 'portrait' && (
            <SkillsPortraitTab eleve={eleve} onPushedToShareable={() => setMainTab('syntheses_partage')} />
          )}
          {blueSubTab === 'cbm' && <CbmTab eleve={eleve} />}
          {blueSubTab === 'chronologie' && <ChronologieTab eleve={eleve} />}
          {blueSubTab === 'seances' && <SessionsTracesTab eleve={eleve} />}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs font-medium text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
            <Share2 className="h-3.5 w-3.5" />
            Zone Partageable — résultats interprétés et contextualisés (PI, SPI, titulaire, DAP).
          </div>
          <ShareableTab eleve={eleve} />
        </div>
      )}
    </div>
  );
}
