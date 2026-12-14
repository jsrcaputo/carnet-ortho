import { create } from 'zustand';
import { saveOrtholockFile } from '../crypto/fileAccess';
import {
  createRamLockKey,
  decryptVaultWithPassphrase,
  encryptVaultWithPassphrase,
  hashPin,
  sealPayloadForLock,
  unsealLockedPayload,
} from '../crypto/vaultCrypto';
import { createDemoVault, createEmptyVault } from '../data/demoDataset';
import {
  DEMO_PIN,
  MODAL_RESET_STATE,
  readInitialTheme,
  THEME_STORAGE_KEY,
  type VaultStoreState,
} from './vaultStoreTypes';

export { DEMO_PIN } from './vaultStoreTypes';
export type { QuickProbeContext, ToastNotice, VaultStoreState } from './vaultStoreTypes';

export const useVaultStore = create<VaultStoreState>((set, get) => ({
  vault: null,
  isDemo: false,
  sessionPosteMode: 'partage_ram',
  fileName: null,
  fileHandle: null,
  ramLockMeta: null,
  lockedBlob: null,
  isLocked: false,
  dirtyCount: 0,
  lastSavedAt: null,
  activeView: 'aujourdhui',
  selectedEcoleId: 'toutes',
  selectedEleveId: null,
  discreetMode: false,
  theme: readInitialTheme(),
  sidebarCollapsed: false,
  ...MODAL_RESET_STATE,
  toast: null,

  openDemoVault: async (posteMode = 'partage_ram') => {
    const demo = createDemoVault();
    demo.parametres.pinHash = await hashPin(DEMO_PIN);
    const ramLockMeta = await createRamLockKey(DEMO_PIN, true);
    set({
      vault: demo,
      isDemo: true,
      sessionPosteMode: posteMode,
      fileName: 'demo-carnet-ortho.ortholock',
      fileHandle: null,
      ramLockMeta,
      lockedBlob: null,
      isLocked: false,
      dirtyCount: 0,
      lastSavedAt: new Date().toISOString(),
      activeView: 'aujourdhui',
      selectedEcoleId: 'toutes',
      selectedEleveId: null,
      discreetMode: false,
      ...MODAL_RESET_STATE,
      toast: { message: 'Mode démo chargé (2 écoles, 12 élèves). NIP démo : 1234.', tone: 'info' },
    });
  },

  createNewEncryptedVault: async ({ passphrase, pin, posteMode, ...options }) => {
    const trimmedPin = pin?.trim() ?? '';
    const pinHash = trimmedPin.length >= 4 ? await hashPin(trimmedPin) : undefined;
    const payload = createEmptyVault({ ...options, pinHash });
    const { serialized, envelope } = await encryptVaultWithPassphrase(payload, passphrase);
    const saved = await saveOrtholockFile(serialized, 'carnet-ortho.ortholock');
    const ramLockMeta = await createRamLockKey(
      trimmedPin.length >= 4 ? trimmedPin : passphrase,
      trimmedPin.length >= 4,
    );

    set({
      vault: payload,
      isDemo: false,
      sessionPosteMode: posteMode,
      fileName: saved.fileName,
      fileHandle: saved.handle,
      ramLockMeta,
      lockedBlob: null,
      isLocked: false,
      dirtyCount: 0,
      lastSavedAt: envelope.savedAt,
      activeView: 'aujourdhui',
      selectedEcoleId: 'toutes',
      selectedEleveId: null,
      discreetMode: false,
      ...MODAL_RESET_STATE,
      toast: { message: `Coffre chiffré créé (${saved.fileName}).`, tone: 'success' },
    });
  },

  openEncryptedVault: async ({ rawJson, passphrase, fileName, handle, posteMode }) => {
    const { payload, envelope } = await decryptVaultWithPassphrase(rawJson, passphrase);
    const ramLockMeta = await createRamLockKey(passphrase, false);
    set({
      vault: payload,
      isDemo: false,
      sessionPosteMode: posteMode,
      fileName,
      fileHandle: handle,
      ramLockMeta,
      lockedBlob: null,
      isLocked: false,
      dirtyCount: 0,
      lastSavedAt: envelope.savedAt,
      activeView: 'aujourdhui',
      selectedEcoleId: 'toutes',
      selectedEleveId: null,
      discreetMode: false,
      ...MODAL_RESET_STATE,
      toast: { message: `Coffre déchiffré (${fileName}).`, tone: 'success' },
    });
  },

  saveVaultWithPassphrase: async (passphrase, suggestedName) => {
    const { vault, fileName, fileHandle } = get();
    if (!vault) return;
    const { serialized, envelope } = await encryptVaultWithPassphrase(vault, passphrase);
    const targetName = suggestedName ?? fileName ?? 'carnet-ortho.ortholock';
    const saved = await saveOrtholockFile(serialized, targetName, fileHandle);
    set({
      isDemo: false,
      fileName: saved.fileName,
      fileHandle: saved.handle,
      dirtyCount: 0,
      lastSavedAt: envelope.savedAt,
      saveModalOpen: false,
      toast: {
        message: saved.usedFallbackDownload
          ? `Coffre exporté (${saved.fileName}).`
          : `Coffre sauvegardé (${saved.fileName}).`,
        tone: 'success',
      },
    });
  },

  lockVault: async (reason) => {
    const { vault, ramLockMeta, isLocked } = get();
    if (!vault || isLocked || !ramLockMeta) return;
    const sealed = await sealPayloadForLock(
      vault,
      ramLockMeta.key,
      ramLockMeta.saltBase64,
      ramLockMeta.iterations,
      ramLockMeta.usesPin,
    );
    set({
      vault: null,
      ramLockMeta: null,
      lockedBlob: sealed,
      isLocked: true,
      ...MODAL_RESET_STATE,
      toast: reason ? { message: reason, tone: 'warning' } : null,
    });
  },

  unlockVault: async (secret) => {
    const { lockedBlob } = get();
    if (!lockedBlob) return;
    const { payload, key } = await unsealLockedPayload(lockedBlob, secret);
    set({
      vault: payload,
      ramLockMeta: {
        key,
        saltBase64: lockedBlob.saltBase64,
        iterations: lockedBlob.iterations,
        usesPin: lockedBlob.usesPin,
      },
      lockedBlob: null,
      isLocked: false,
      toast: { message: 'Session déverrouillée.', tone: 'success' },
    });
  },

  closeVault: () =>
    set({
      vault: null,
      isDemo: false,
      fileName: null,
      fileHandle: null,
      ramLockMeta: null,
      lockedBlob: null,
      isLocked: false,
      dirtyCount: 0,
      lastSavedAt: null,
      selectedEcoleId: 'toutes',
      selectedEleveId: null,
      discreetMode: false,
      ...MODAL_RESET_STATE,
      toast: { message: 'Coffre fermé et mémoire vive purgée.', tone: 'info' },
    }),

  updateVault: (updater) => {
    const { vault, dirtyCount } = get();
    if (!vault) return;
    set({ vault: updater(vault), dirtyCount: dirtyCount + 1 });
  },

  setActiveView: (activeView) => set({ activeView }),
  setSelectedEcoleId: (selectedEcoleId) => set({ selectedEcoleId }),
  setSelectedEleveId: (selectedEleveId) => set({ selectedEleveId }),
  toggleDiscreetMode: () => set((state) => ({ discreetMode: !state.discreetMode })),
  setDiscreetMode: (discreetMode) => set({ discreetMode }),
  toggleTheme: () =>
    set((state) => {
      const next = state.theme === 'light' ? 'dark' : 'light';
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
      return { theme: next };
    }),
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  setSessionPosteMode: (sessionPosteMode) => set({ sessionPosteMode }),
  setQuickModal: (modal) => {
    if (modal === 'seance') set({ hotSessionOpen: true, hotSessionDispositifId: null });
    else if (modal === 'pistage') set({ quickProbeOpen: true, quickProbeContext: null });
    else if (modal === 'concertation') set({ quickCollabOpen: true });
    else set(MODAL_RESET_STATE);
  },
  openHotSession: (dispositifId = null) =>
    set({ hotSessionOpen: true, hotSessionDispositifId: dispositifId ?? null }),
  closeHotSession: () => set({ hotSessionOpen: false, hotSessionDispositifId: null }),
  openQuickProbe: (context = null) =>
    set({ quickProbeOpen: true, quickProbeContext: context ?? null }),
  closeQuickProbe: () => set({ quickProbeOpen: false, quickProbeContext: null }),
  openQuickCollab: () => set({ quickCollabOpen: true }),
  closeQuickCollab: () => set({ quickCollabOpen: false }),
  setSaveModalOpen: (saveModalOpen) => set({ saveModalOpen }),
  showToast: (message, tone = 'info') => set({ toast: { message, tone } }),
  clearToast: () => set({ toast: null }),
}));
