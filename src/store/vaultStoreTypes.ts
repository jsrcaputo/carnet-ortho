import type { NavViewId, SessionPosteMode, VaultPayload } from '../types/schema';
import type { FileHandleLike } from '../crypto/fileAccess';
import type { SealedRamBlob } from '../crypto/vaultCrypto';
import type { NewVaultOptions } from '../data/demoDataset';

export const THEME_STORAGE_KEY = 'carnet-ortho-theme';
export const DEMO_PIN = '1234';

export interface ToastNotice {
  message: string;
  tone: 'info' | 'success' | 'warning' | 'error';
}

export interface RamLockMeta {
  key: CryptoKey;
  saltBase64: string;
  iterations: number;
  usesPin: boolean;
}

export interface QuickProbeContext {
  eleveId?: string;
  dispositifId?: string;
}

export interface VaultStoreState {
  vault: VaultPayload | null;
  isDemo: boolean;
  sessionPosteMode: SessionPosteMode;
  fileName: string | null;
  fileHandle: FileHandleLike | null;
  ramLockMeta: RamLockMeta | null;
  lockedBlob: SealedRamBlob | null;
  isLocked: boolean;
  dirtyCount: number;
  lastSavedAt: string | null;
  activeView: NavViewId;
  selectedEcoleId: string | 'toutes';
  selectedEleveId: string | null;
  discreetMode: boolean;
  theme: 'light' | 'dark';
  sidebarCollapsed: boolean;
  hotSessionOpen: boolean;
  hotSessionDispositifId: string | null;
  quickProbeOpen: boolean;
  quickProbeContext: QuickProbeContext | null;
  quickCollabOpen: boolean;
  saveModalOpen: boolean;
  toast: ToastNotice | null;

  openDemoVault: (posteMode?: SessionPosteMode) => Promise<void>;
  createNewEncryptedVault: (
    options: Omit<NewVaultOptions, 'pinHash'> & {
      passphrase: string;
      pin?: string;
      posteMode: SessionPosteMode;
    },
  ) => Promise<void>;
  openEncryptedVault: (params: {
    rawJson: string;
    passphrase: string;
    fileName: string;
    handle: FileHandleLike | null;
    posteMode: SessionPosteMode;
  }) => Promise<void>;
  saveVaultWithPassphrase: (passphrase: string, suggestedName?: string) => Promise<void>;
  updateSessionPin: (pin: string) => Promise<void>;
  lockVault: (reason?: string) => Promise<void>;
  unlockVault: (secret: string) => Promise<void>;
  closeVault: () => void;
  updateVault: (updater: (current: VaultPayload) => VaultPayload) => void;
  setActiveView: (view: NavViewId) => void;
  setSelectedEcoleId: (ecoleId: string | 'toutes') => void;
  setSelectedEleveId: (eleveId: string | null) => void;
  toggleDiscreetMode: () => void;
  setDiscreetMode: (enabled: boolean) => void;
  toggleTheme: () => void;
  toggleSidebar: () => void;
  setSessionPosteMode: (mode: SessionPosteMode) => void;
  setQuickModal: (modal: 'seance' | 'pistage' | 'concertation' | null) => void;
  openHotSession: (dispositifId?: string | null) => void;
  closeHotSession: () => void;
  openQuickProbe: (context?: QuickProbeContext | null) => void;
  closeQuickProbe: () => void;
  openQuickCollab: () => void;
  closeQuickCollab: () => void;
  setSaveModalOpen: (open: boolean) => void;
  showToast: (message: string, tone?: ToastNotice['tone']) => void;
  clearToast: () => void;
}

export const MODAL_RESET_STATE = {
  hotSessionOpen: false,
  hotSessionDispositifId: null,
  quickProbeOpen: false,
  quickProbeContext: null,
  quickCollabOpen: false,
  saveModalOpen: false,
};

export const SESSION_OPEN_RESET = {
  lockedBlob: null,
  isLocked: false,
  dirtyCount: 0,
  activeView: 'aujourdhui' as const,
  selectedEcoleId: 'toutes' as const,
  selectedEleveId: null,
  discreetMode: false,
  ...MODAL_RESET_STATE,
};

export function readInitialTheme(): 'light' | 'dark' {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage errors in restricted contexts
  }
  return 'light';
}
