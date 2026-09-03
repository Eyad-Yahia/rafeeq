"use client";
import React, { createContext, useContext, ReactNode, useMemo, useState, useEffect } from "react";
import { deepMerge } from "./utils/deepMerge";
import { AccessibilityWidgetProps, Translations, AIProvider, TTSProvider, DictionaryProvider } from "./types";
import { DEFAULT_TRANSLATIONS } from "./constants/translations";
import { useAccessibilityDOMInjection } from "./hooks/useAccessibilitySettings";
import { useAutoScroll } from "./hooks/useAutoScroll";
import { useScreenReader } from "./hooks/useScreenReader";
import { useDictionary, TooltipState } from "./hooks/useDictionary";
import { useVoiceControl } from "./hooks/useVoiceControl";
import { useThemeSync } from "./hooks/useThemeSync";
import { useAccessibilityStore } from "./store/useAccessibilityStore";
import { defaultPlugins } from "./plugins/defaultPlugins";

export interface AccessibilityContextState {
  t: Translations;
  isRTL: boolean;
  hasAIProvider: boolean;
  hasDictionaryProvider: boolean;
  aiProvider?: AIProvider | undefined;
  ttsProvider?: TTSProvider | undefined;
  dictionaryProvider?: DictionaryProvider | undefined;
  
  explanation: string | null;
  showExplanation: (text: string | null) => void;
  
  dictionaryTooltip: TooltipState | null;
  setDictionaryTooltip: (state: TooltipState | null) => void;
  
  isDarkMode: boolean;
  toggleTheme: () => void;
}

export const AccessibilityContext = createContext<AccessibilityContextState | null>(null);

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error("useAccessibility must be used within an AccessibilityProvider");
  }
  return context;
};

const DEFAULT_SCROLL_SELECTORS = ['div.overflow-y-auto', '[data-lenis-prevent="true"]', '.overflow-y-scroll'];
const DEFAULT_EXCLUDE_SELECTORS = ['.acc-modal'];
const DEFAULT_REDACT_SELECTORS = ['input[type="password"]', '[data-private]', '.private-info'];

export const AccessibilityProvider = ({
  children,
  isDarkMode: externalIsDarkMode,
  onThemeChange,
  scrollContainerSelectors = DEFAULT_SCROLL_SELECTORS,
  excludeSelectors = DEFAULT_EXCLUDE_SELECTORS,
  redactSelectors = DEFAULT_REDACT_SELECTORS,
  voiceLanguage = "auto",
  aiLanguage = "auto",
  direction = "auto",
  translations: customTranslations,
  aiProvider: providedAiProvider,
  ttsProvider,
  dictionaryProvider: providedDictionaryProvider,
  voiceRecognitionProvider,
  plugins,
  confirmNavigation = true,
  onAction,
}: AccessibilityWidgetProps & { children: ReactNode }) => {
  
  // 1. Initialize DOM Injection (The core of the widget's visual changes)
  useAccessibilityDOMInjection();

  // 2. Initialize Zustand Store selections
  const dictionaryMode = useAccessibilityStore(state => state.dictionaryMode);
  const screenReader = useAccessibilityStore(state => state.screenReader);
  const voiceControl = useAccessibilityStore(state => state.voiceControl);

  const t = useMemo(() => deepMerge(DEFAULT_TRANSLATIONS, customTranslations || {}), [customTranslations]);

  const [explanation, setExplanation] = useState<string | null>(null);
  const [isRTL, setIsRTL] = useState(false);

  // 3. Hydrate Zustand store on mount to fix SSR mismatch
  useEffect(() => {
    useAccessibilityStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    if (direction === "auto") {
      setIsRTL(document.documentElement.dir === "rtl" || document.documentElement.lang.startsWith("ar"));
    } else {
      setIsRTL(direction === "rtl");
    }
  }, [direction]);

  const { isDarkMode, toggleTheme } = useThemeSync(externalIsDarkMode, onThemeChange);
  const { dictionaryTooltip, setDictionaryTooltip } = useDictionary(!!dictionaryMode, providedDictionaryProvider, t, aiLanguage);
  useAutoScroll(scrollContainerSelectors, excludeSelectors);
  const { speakText, stopSpeaking } = useScreenReader(!!screenReader, excludeSelectors, voiceLanguage, ttsProvider);
  
  useVoiceControl(
    !!voiceControl,
    (v) => useAccessibilityStore.getState().updateSetting('voiceControl', v),
    providedAiProvider,
    voiceRecognitionProvider,
    voiceLanguage,
    aiLanguage,
    excludeSelectors,
    redactSelectors,
    t,
    setExplanation,
    speakText,
    (intent: string, target: string) => {
      const state = useAccessibilityStore.getState();
      if (intent === 'navigate') {
        const msg = t.confirmNavigationMessage.replace('{{target}}', target);
        if (!confirmNavigation || window.confirm(msg)) {
          if (onAction) onAction('navigate', target);
          else window.location.href = target;
        }
      } else if (intent.startsWith('scroll_')) {
        const amount = window.innerHeight * 0.8;
        if (intent === 'scroll_down') {
          requestAnimationFrame(() => window.scrollBy({ top: amount, behavior: 'smooth' }));
        } else if (intent === 'scroll_up') {
          requestAnimationFrame(() => window.scrollBy({ top: -amount, behavior: 'smooth' }));
        } else if (intent === 'scroll_top') {
          requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
        } else if (intent === 'scroll_bottom') {
          requestAnimationFrame(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }));
        }
      } else if (intent === 'change_setting') {
        // Handle setting toggles dynamically if matched by AI
        if (target === 'dark_mode') {
          if (!isDarkMode) toggleTheme();
        }
        else {
          // If we want AI to trigger plugins dynamically we can add logic here
          const pluginContext = {
            ...state,
            hasAIProvider: !!providedAiProvider,
            hasDictionaryProvider: !!providedDictionaryProvider,
            updateSetting: state.updateSetting
          };
          const pluginsList = plugins ? plugins(pluginContext as any) : defaultPlugins;
          const pluginsMap = pluginsList.find(p => p.aiTarget === target);
          if (pluginsMap) pluginsMap.action(pluginContext as any);
        }
      }
    }
  );

  const value = useMemo(() => ({
    t,
    isRTL,
    hasAIProvider: !!providedAiProvider,
    hasDictionaryProvider: !!providedDictionaryProvider,
    aiProvider: providedAiProvider,
    ttsProvider,
    dictionaryProvider: providedDictionaryProvider,
    explanation,
    showExplanation: setExplanation,
    dictionaryTooltip,
    setDictionaryTooltip,
    isDarkMode,
    toggleTheme,
  }), [t, isRTL, providedAiProvider, providedDictionaryProvider, ttsProvider, explanation, dictionaryTooltip, isDarkMode, toggleTheme]) as AccessibilityContextState;

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
    </AccessibilityContext.Provider>
  );
};
