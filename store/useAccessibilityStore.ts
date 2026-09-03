import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { 
  AccessibilityProfileSettings, 
  AccessibilityProfile, 
  ProfileId,
} from '../types';

export const DEFAULT_SETTINGS: Required<AccessibilityProfileSettings> = {
  textSize: 100,
  fontType: "default",
  highlightMode: "none",
  textMagnifier: false,
  contrast: "default",
  saturation: "default",
  lineHeight: 0,
  letterSpacing: 0,
  wordSpacing: 0,
  readingRuler: false,
  readingMaskType: "none",
  focusRing: false,
  pauseAnimations: false,
  hideImages: false,
  muteMedia: false,
  dictionaryMode: false,
  screenReader: false,
  voiceControl: false,
  largeCursor: "default",
  colorCorrection: "none",
};

interface AccessibilityState extends Required<AccessibilityProfileSettings> {
  isOpen: boolean;
  activeProfile: ProfileId | null;
  profileSnapshot: AccessibilityProfileSettings | null;
  
  // Actions
  setIsOpen: (isOpen: boolean) => void;
  setActiveProfile: (profileId: ProfileId | null) => void;
  setProfileSnapshot: (snapshot: AccessibilityProfileSettings | null) => void;
  updateSetting: <K extends keyof AccessibilityProfileSettings>(key: K, value: NonNullable<AccessibilityProfileSettings[K]>) => void;
  resetSettings: () => void;
  applyProfile: (profile: AccessibilityProfile) => void;
  restoreSnapshot: () => void;
}

export const useAccessibilityStore = create<AccessibilityState>()(
  persist(
    (set, get) => ({
      // Initial State
      ...DEFAULT_SETTINGS,
      isOpen: false,
      activeProfile: null,
      profileSnapshot: null,
      
      // Actions
      setIsOpen: (isOpen) => set({ isOpen }),
      setActiveProfile: (profileId) => set({ activeProfile: profileId }),
      setProfileSnapshot: (snapshot) => set({ profileSnapshot: snapshot }),
      
      updateSetting: (key, value) => set((state) => {
        // If a specific setting is updated, we clear the active profile 
        // since the state no longer matches the profile exactly.
        return { [key]: value, activeProfile: null };
      }),
      
      resetSettings: () => set({ ...DEFAULT_SETTINGS, activeProfile: null, profileSnapshot: null }),
      
      applyProfile: (profile) => set((state) => {
        const snapshot = state.activeProfile ? state.profileSnapshot : (
          Object.keys(DEFAULT_SETTINGS).reduce((acc, key) => {
            // @ts-ignore
            acc[key] = state[key];
            return acc;
          }, {} as AccessibilityProfileSettings)
        );
        
        return {
          ...snapshot,
          ...profile.settings,
          activeProfile: profile.id,
          profileSnapshot: snapshot
        };
      }),
      
      restoreSnapshot: () => set((state) => {
        if (state.profileSnapshot) {
          return {
            ...state.profileSnapshot,
            activeProfile: null,
            profileSnapshot: null
          };
        }
        return {};
      })
    }),
    {
      name: 'rafeeq-accessibility-storage',
      version: 1, // Beta 2 Migration version
      skipHydration: true, // Fixes SSR hydration mismatch in Next.js
      migrate: (persistedState: any, version: number) => {
        if (version === 0) {
          // Migration from boolean flags to Enums
          const migratedState = { ...persistedState };
          
          if (migratedState.dyslexiaFont === true) migratedState.fontType = "dyslexia";
          if (migratedState.legibleFont === true) migratedState.fontType = "legible";
          delete migratedState.dyslexiaFont;
          delete migratedState.legibleFont;
          
          if (migratedState.highlightLinks === true && migratedState.highlightHeaders === true) migratedState.highlightMode = "both";
          else if (migratedState.highlightLinks === true) migratedState.highlightMode = "links";
          else if (migratedState.highlightHeaders === true) migratedState.highlightMode = "headers";
          delete migratedState.highlightLinks;
          delete migratedState.highlightHeaders;
          
          return migratedState;
        }
        return persistedState;
      },
      partialize: (state) => {
        // Only persist settings and profile info, do not persist isOpen or active UI states
        const { isOpen, ...persistedState } = state;
        return persistedState;
      },
    }
  )
);
