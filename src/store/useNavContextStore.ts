import { create } from 'zustand';
import type { TypeBilan } from '../types/schema';

export interface BilanLaunchRequest {
  eleveId: string;
  type?: TypeBilan;
  bilanId?: string;
}

interface NavContextState {
  directoryClasseFilterId: string | 'toutes';
  bilanLaunchRequest: BilanLaunchRequest | null;
  setDirectoryClasseFilterId: (classeId: string | 'toutes') => void;
  requestOpenBilan: (req: BilanLaunchRequest) => void;
  consumeBilanLaunchRequest: () => void;
}

export const useNavContextStore = create<NavContextState>((set) => ({
  directoryClasseFilterId: 'toutes',
  bilanLaunchRequest: null,
  setDirectoryClasseFilterId: (directoryClasseFilterId) => set({ directoryClasseFilterId }),
  requestOpenBilan: (bilanLaunchRequest) => set({ bilanLaunchRequest }),
  consumeBilanLaunchRequest: () => set({ bilanLaunchRequest: null }),
}));
