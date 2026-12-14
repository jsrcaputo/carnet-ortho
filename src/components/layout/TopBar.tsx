import {
  Building2,
  CheckCircle2,
  CircleAlert,
  Eye,
  EyeOff,
  Lock,
  Moon,
  Plus,
  Sun,
} from 'lucide-react';
import { useVaultStore } from '../../store/useVaultStore';
import { GlobalSearch } from './GlobalSearch';

export function TopBar() {
  const vault = useVaultStore((s) => s.vault);
  const selectedEcoleId = useVaultStore((s) => s.selectedEcoleId);
  const setSelectedEcoleId = useVaultStore((s) => s.setSelectedEcoleId);
  const dirtyCount = useVaultStore((s) => s.dirtyCount);
  const discreetMode = useVaultStore((s) => s.discreetMode);
  const toggleDiscreetMode = useVaultStore((s) => s.toggleDiscreetMode);
  const lockVault = useVaultStore((s) => s.lockVault);
  const theme = useVaultStore((s) => s.theme);
  const toggleTheme = useVaultStore((s) => s.toggleTheme);
  const setQuickModal = useVaultStore((s) => s.setQuickModal);
  const setSaveModalOpen = useVaultStore((s) => s.setSaveModalOpen);

  if (!vault) return null;

  const hasMultipleSchools = vault.ecoles.length >= 2;

  return (
    <header className="no-print flex h-12 shrink-0 items-center gap-2 border-b border-slate-200 bg-white px-3 dark:border-slate-800 dark:bg-slate-900">
      {/* Sélecteur d'école conditionnel (affiché uniquement si >= 2 écoles) */}
      {hasMultipleSchools && (
        <div className="flex shrink-0 items-center gap-1.5">
          <Building2 className="hidden h-3.5 w-3.5 text-slate-400 sm:block" />
          <select
            aria-label="Filtrer par école"
            value={selectedEcoleId}
            onChange={(e) => setSelectedEcoleId(e.target.value)}
            className="h-8 max-w-[175px] truncate rounded-md border border-slate-200 bg-slate-50 px-2 text-xs font-medium text-slate-800 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="toutes">Toutes les écoles ({vault.ecoles.length})</option>
            {vault.ecoles.map((ecole) => (
              <option key={ecole.id} value={ecole.id}>
                {ecole.nom}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Recherche globale */}
      <GlobalSearch />

      {/* 3 actions rapides compactes */}
      <div className="hidden shrink-0 items-center gap-1 lg:flex">
        <button
          type="button"
          onClick={() => setQuickModal('seance')}
          className="inline-flex h-8 items-center gap-1 rounded-md bg-indigo-600 px-2.5 text-xs font-medium text-white hover:bg-indigo-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Séance
        </button>
        <button
          type="button"
          onClick={() => setQuickModal('pistage')}
          className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Plus className="h-3.5 w-3.5" />
          Pistage
        </button>
        <button
          type="button"
          onClick={() => setQuickModal('concertation')}
          className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Plus className="h-3.5 w-3.5" />
          Concertation
        </button>
      </div>

      {/* Statut coffre .ortholock */}
      <button
        type="button"
        onClick={() => setSaveModalOpen(true)}
        title="Enregistrer le coffre chiffré .ortholock"
        className={`ml-auto inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium tabular-nums transition ${
          dirtyCount > 0
            ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
            : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
        }`}
      >
        {dirtyCount > 0 ? (
          <>
            <CircleAlert className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden sm:inline">
              {dirtyCount} modif{dirtyCount > 1 ? 's' : ''} non enregistrée{dirtyCount > 1 ? 's' : ''}
            </span>
            <span className="sm:hidden">{dirtyCount}</span>
          </>
        ) : (
          <>
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span className="hidden sm:inline">Sauvegardé</span>
          </>
        )}
      </button>

      {/* Mode Discret (Alt+M · Ctrl+Shift+H · double Échap) */}
      <button
        type="button"
        onClick={toggleDiscreetMode}
        aria-pressed={discreetMode}
        title="Mode Discret (Alt+M · Ctrl+Shift+H · 2× Échap)"
        className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border px-2 text-xs font-medium transition ${
          discreetMode
            ? 'border-indigo-600 bg-indigo-600 text-white'
            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
        }`}
      >
        {discreetMode ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
        <span className="hidden xl:inline">{discreetMode ? 'Discret' : 'Discret'}</span>
      </button>

      {/* Verrouillage NIP manuel */}
      <button
        type="button"
        onClick={() => void lockVault('Session verrouillée manuellement (clé purgée de la RAM).')}
        title="Verrouiller la session (NIP)"
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        <Lock className="h-3.5 w-3.5" />
      </button>

      {/* Thème clair / sombre */}
      <button
        type="button"
        onClick={toggleTheme}
        title={theme === 'light' ? 'Thème sombre' : 'Thème clair'}
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        {theme === 'light' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
      </button>
    </header>
  );
}
