import { create } from 'zustand';
import { storage, STORAGE_KEYS } from '../utils/storage';

interface PurchasesData {
  removeAds: boolean;
}

export interface PurchasesState extends PurchasesData {
  hydrated: boolean;
  setRemoveAds: (v: boolean) => void;
  hydrate: () => Promise<void>;
}

const defaults: PurchasesData = { removeAds: false };

function persist(data: PurchasesData) {
  void storage.set(STORAGE_KEYS.purchases, data);
}

export const usePurchasesStore = create<PurchasesState>((set) => ({
  ...defaults,
  hydrated: false,

  setRemoveAds: (removeAds) => {
    set({ removeAds });
    persist({ removeAds });
  },

  hydrate: async () => {
    const data = await storage.get<PurchasesData>(STORAGE_KEYS.purchases);
    set({ ...defaults, ...(data ?? {}), hydrated: true });
  },
}));
