import { useState } from 'react';
import {
  BookOpen,
  FolderOpen,
  HardDrive,
  Laptop,
  Moon,
  Play,
  PlusCircle,
  ShieldCheck,
  Sun,
  WifiOff,
} from 'lucide-react';
import { openOrtholockFile, type OpenVaultFileResult } from '../../crypto/fileAccess';
import { useVaultStore } from '../../store/useVaultStore';
import { CreateVaultModal } from './CreateVaultModal';
import { OpenVaultModal } from './OpenVaultModal';

export function LandingView() {
  const openDemoVault = useVaultStore((s) => s.openDemoVault);
  const sessionPosteMode = useVaultStore((s) => s.sessionPosteMode);
  const setSessionPosteMode = useVaultStore((s) => s.setSessionPosteMode);
  const theme = useVaultStore((s) => s.theme);
  const toggleTheme = useVaultStore((s) => s.toggleTheme);

  const [pendingFile, setPendingFile] = useState<OpenVaultFileResult | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [busyDemo, setBusyDemo] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handlePickFile = async () => {
    setErrorMsg(null);
    try {
      const result = await openOrtholockFile();
      setPendingFile(result);
    } catch (error) {
      if (error instanceof Error && error.message !== 'Ouverture annulée.') {
        setErrorMsg(error.message);
      }
    }
  };

  const handleLaunchDemo = async () => {
    setErrorMsg(null);
    setBusyDemo(true);
    try {
      await openDemoVault(sessionPosteMode);
    } finally {
      setBusyDemo(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-slate-50 px-4 py-8 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Fond papier quadrillé SVG inline — 100 % hors ligne, zéro image externe */}
      <svg
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 h-full w-full text-slate-200/80 dark:text-slate-800/60"
      >
        <defs>
          <pattern id="ortho-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="currentColor" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#ortho-grid)" />
      </svg>

      {/* Bascule thème discret en coin supérieur droit */}
      <button
        type="button"
        onClick={toggleTheme}
        title={theme === 'light' ? 'Activer le thème sombre' : 'Activer le thème clair'}
        className="fixed top-4 right-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
      </button>

      <main className="relative z-10 w-full max-w-lg rounded-lg border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {/* Identité sobre famille Carnet de notes */}
        <div className="flex items-center gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-indigo-600 text-white">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight">Carnet Ortho</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Suivi orthopédagogique local-first · Préscolaire et primaire (Québec)
            </p>
          </div>
        </div>

        {/* Choix du mode de poste (RAM partagé vs personnel) */}
        <div className="mt-4">
          <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
            Type de poste de travail
          </span>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSessionPosteMode('partage_ram')}
              className={`flex items-center gap-2 rounded-md border px-3 py-2 text-left text-xs transition ${
                sessionPosteMode === 'partage_ram'
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-950/60 dark:text-indigo-300'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              <Laptop className="h-4 w-4 shrink-0" />
              <span>
                <strong className="block font-medium">Poste partagé (RAM)</strong>
                Purge stricte à la fermeture
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSessionPosteMode('personnel')}
              className={`flex items-center gap-2 rounded-md border px-3 py-2 text-left text-xs transition ${
                sessionPosteMode === 'personnel'
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-400 dark:bg-indigo-950/60 dark:text-indigo-300'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              <HardDrive className="h-4 w-4 shrink-0" />
              <span>
                <strong className="block font-medium">Poste personnel</strong>
                Coffre .ortholock local
              </span>
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="mt-3 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300">
            {errorMsg}
          </div>
        )}

        {/* 3 entrées hiérarchisées */}
        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            onClick={() => void handlePickFile()}
            className="flex w-full items-center justify-between rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <span className="flex items-center gap-2.5">
              <FolderOpen className="h-4 w-4" />
              Ouvrir un coffre .ortholock
            </span>
            <span className="font-mono text-xs text-indigo-200">AES-256</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setCreateModalOpen(true);
            }}
            className="flex w-full items-center justify-between rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            <span className="flex items-center gap-2.5">
              <PlusCircle className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              Créer un nouveau coffre chiffré
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">Phrase + NIP</span>
          </button>

          <button
            type="button"
            disabled={busyDemo}
            onClick={() => void handleLaunchDemo()}
            className="flex w-full items-center justify-between rounded-md border border-indigo-200 bg-indigo-50/70 px-4 py-2.5 text-sm font-medium text-indigo-700 hover:bg-indigo-100/70 disabled:opacity-60 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-300 dark:hover:bg-indigo-950/70"
          >
            <span className="flex items-center gap-2.5">
              <Play className="h-4 w-4" />
              {busyDemo ? 'Chargement de la démo…' : 'Explorer la démo en 1 clic'}
            </span>
            <span className="text-xs text-indigo-600/80 dark:text-indigo-400">
              2 écoles · 12 élèves
            </span>
          </button>
        </div>

        {/* Garanties Loi 25 / hors ligne */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span className="inline-flex items-center gap-1">
            <WifiOff className="h-3.5 w-3.5" /> 100 % hors ligne
          </span>
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            AES-256-GCM · PBKDF2 310k
          </span>
          <span>Zéro serveur · Zéro IA · Loi 25</span>
        </div>
      </main>

      {pendingFile && (
        <OpenVaultModal
          file={pendingFile}
          posteMode={sessionPosteMode}
          onClose={() => setPendingFile(null)}
        />
      )}

      {createModalOpen && (
        <CreateVaultModal
          posteMode={sessionPosteMode}
          onClose={() => setCreateModalOpen(false)}
        />
      )}
    </div>
  );
}
