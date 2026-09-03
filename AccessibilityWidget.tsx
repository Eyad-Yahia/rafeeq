"use client";
import React, { useState, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { AccessibilityWidgetProps, AccessibilityProfile } from "./types";
import { useAccessibility } from "./AccessibilityContext";
import { useAccessibilityStore } from "./store/useAccessibilityStore";
import { useFocusTrap } from "./hooks/useFocusTrap";

import { WidgetHeader } from "./components/WidgetHeader";
import { SearchBar } from "./components/SearchBar";
import { ExplanationBanner } from "./components/ExplanationBanner";
import { ProfilesSection } from "./components/ProfilesSection";
import { FeaturesGrid } from "./components/FeaturesGrid";
import { DictionaryTooltip } from "./components/DictionaryTooltip";
import { AiConfigurationModal } from "./components/AiConfigurationModal";
import { UniversalAccessIcon } from "./components/UniversalAccessIcon";
import { BrandingFooter } from "./components/BrandingFooter";
import { defaultPlugins } from "./plugins/defaultPlugins";
import { defaultProfiles } from "./profiles/defaultProfiles";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { AccessibilityProvider } from "./AccessibilityContext";

export function AccessibilityUI({
  triggerPosition = "bottom-right",
  triggerColor = "#059669",
  triggerSize = "medium",
  triggerIcon,
  showBranding = true,
  plugins: pluginsFactory,
  profiles
}: AccessibilityWidgetProps) {
  // 1. Context (Providers, Translations, Explanations, Theme)
  const {
    t, isRTL, explanation, showExplanation, 
    hasAIProvider, hasDictionaryProvider,
    isDarkMode, toggleTheme
  } = useAccessibility();

  // 2. Zustand Store (Core State & Actions)
  const store = useAccessibilityStore();
  const { 
    isOpen, setIsOpen, 
    readingRuler, readingMaskType, 
    activeProfile, applyProfile, resetSettings 
  } = store;

  const rulerRef = useRef<HTMLDivElement>(null);
  const maskRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const [searchQuery, setSearchQuery] = useState("");
  const [missingProviderFeature, setMissingProviderFeature] = useState<string | null>(null);

  const handleSetProfile = React.useCallback((p: AccessibilityProfile | null) => {
    if (p) store.applyProfile(p);
    else store.restoreSnapshot();
  }, [store.applyProfile, store.restoreSnapshot]);

  // We build a unified context for plugins
  const pluginContext = React.useMemo(() => ({
    ...store,
    hasAIProvider,
    hasDictionaryProvider
  }), [store, hasAIProvider, hasDictionaryProvider]);

  const pluginsList = React.useMemo(() => pluginsFactory ? pluginsFactory(pluginContext) : defaultPlugins, [pluginsFactory, pluginContext]);

  const featuresList = React.useMemo(() => [
    ...pluginsList.map(p => ({
      id: p.id,
      icon: p.icon,
      title: typeof p.title === 'function' ? p.title(t) : p.title,
      action: () => {
        const titleStr = typeof p.title === 'function' ? p.title(t) : p.title;
        if (p.requiresProvider === "ai" && !pluginContext.hasAIProvider) {
          setMissingProviderFeature(titleStr);
        } else if (p.requiresProvider === "dictionary" && !pluginContext.hasDictionaryProvider) {
          setMissingProviderFeature(titleStr);
        } else {
          p.action(pluginContext);
        }
      },
      active: p.isActive(pluginContext),
      ...(p.badge && { badge: p.badge }),
      ...(p.requiresProvider && { requiresProvider: p.requiresProvider }),
      ...(p.steps && { steps: p.steps(pluginContext) }),
      ...(p.currentStep && { currentStep: p.currentStep(pluginContext) }),
      ...(p.category && { category: p.category })
    }))
  ], [pluginsList, pluginContext, t]);

  const profilesList = React.useMemo(() => {
    return profiles || defaultProfiles;
  }, [profiles]);
  const filteredFeatures = React.useMemo(() => featuresList.filter(f => f.title.toLowerCase().includes(searchQuery.toLowerCase())), [featuresList, searchQuery]);

  const modalRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  useFocusTrap(modalRef, isOpen);

  const isMounted = React.useRef(false);
  React.useEffect(() => {
    if (isMounted.current && !isOpen) {
      triggerRef.current?.focus();
    }
    isMounted.current = true;
  }, [isOpen]);

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { if (e.key === "Escape" && isOpen) setIsOpen(false); };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, setIsOpen]);

  React.useEffect(() => {
    if (!readingRuler && readingMaskType === "none") return;

    let rafId: number;
    const updatePosition = (x: number, y: number) => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        if (readingRuler && rulerRef.current) {
          rulerRef.current.style.top = `${y}px`;
        }
        if (readingMaskType !== "none" && maskRef.current) {
          if (readingMaskType === "circle") {
            maskRef.current.style.background = `radial-gradient(circle 120px at ${x}px ${y}px, transparent 100px, rgba(0, 0, 0, 0.75) 120px)`;
          } else {
            const height = readingMaskType === "tint" ? 120 : 150;
            const opacity = readingMaskType === "tint" ? 0.4 : 0.8;
            maskRef.current.style.background = `linear-gradient(to bottom, rgba(0,0,0,${opacity}) 0%, rgba(0,0,0,${opacity}) ${y - height / 2}px, transparent ${y - height / 2}px, transparent ${y + height / 2}px, rgba(0,0,0,${opacity}) ${y + height / 2}px, rgba(0,0,0,${opacity}) 100%)`;
          }
        }
      });
    };

    const handleMouseMove = (e: MouseEvent) => updatePosition(e.clientX, e.clientY);
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        updatePosition(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      if (target && target.getBoundingClientRect) {
        const rect = target.getBoundingClientRect();
        updatePosition(rect.left + rect.width / 2, rect.top + rect.height / 2);
      }
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("touchmove", handleTouchMove, { passive: true });
    document.addEventListener("focusin", handleFocusIn);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("focusin", handleFocusIn);
      cancelAnimationFrame(rafId);
    };
  }, [readingRuler, readingMaskType, rulerRef, maskRef]);

  const triggerSizeClasses = triggerSize === 'small' ? 'w-14 h-14' : triggerSize === 'large' ? 'w-20 h-20' : 'w-16 h-16';
  const iconSizeClasses = triggerSize === 'small' ? 'w-11 h-11' : triggerSize === 'large' ? 'w-16 h-16' : 'w-14 h-14';

  return (
    <div id="accessibility-widget-root">
      {readingRuler && <div ref={rulerRef} className="fixed left-0 right-0 h-1 bg-emerald-600 pointer-events-none z-[9999]" style={{ top: '50%', boxShadow: "0 0 5px #047857" }} />}
      {readingMaskType !== "none" && <div ref={maskRef} className="fixed inset-0 pointer-events-none z-[9998]" />}

      <div
        className={`fixed z-[99999] flex flex-col !pointer-events-auto ${triggerPosition.includes('bottom') ? 'bottom-4 sm:bottom-6' : triggerPosition.includes('top') ? 'top-4 sm:top-6' : 'top-1/2 -translate-y-1/2'} ${triggerPosition.includes('left') ? 'left-4 sm:left-6 items-start' : 'right-4 sm:right-6 items-end'}`}
        dir={isRTL ? "rtl" : "ltr"}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="accessibility-modal"
              ref={modalRef}
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20, scale: shouldReduceMotion ? 1 : 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: shouldReduceMotion ? 0 : 20, scale: shouldReduceMotion ? 1 : 0.95 }}
              {...(shouldReduceMotion ? { transition: { duration: 0 } } : {})}
              className="bg-white dark:bg-gray-900 shadow-3xl rounded-3xl border border-gray-100 dark:border-gray-800 w-[calc(100vw-2rem)] sm:w-[420px] mb-4 flex flex-col max-h-[85vh] overflow-hidden"
              style={{ boxShadow: "0 24px 48px -12px rgba(0, 0, 0, 0.15)" }}
              role="dialog" aria-modal="true" aria-label={t.title}
            >
              <WidgetHeader t={t} resetAll={resetSettings} setIsOpen={setIsOpen} />
              <SearchBar searchQuery={searchQuery} setSearchQuery={setSearchQuery} t={t} isRTL={isRTL} />
              <ExplanationBanner explanation={explanation} showExplanation={showExplanation} isRTL={isRTL} />
              <div className="flex-1 overflow-y-auto bg-[#f6f8fa] dark:bg-gray-950 flex flex-col">
                <ProfilesSection 
                  profiles={profilesList} 
                  activeProfile={activeProfile} 
                  setProfile={handleSetProfile} 
                  t={t} 
                />
                <FeaturesGrid features={filteredFeatures} />
              </div>

              {/* Overlay Modal for missing AI Providers */}
              <AnimatePresence>
                {missingProviderFeature && (
                  <AiConfigurationModal
                    featureTitle={missingProviderFeature}
                    onClose={() => setMissingProviderFeature(null)}
                    isRTL={isRTL}
                  />
                )}
              </AnimatePresence>

              {showBranding && <BrandingFooter />}
            </motion.div>
          ) : (
            <motion.button
              key="accessibility-trigger"
              ref={triggerRef}
              initial={{ scale: shouldReduceMotion ? 1 : 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: shouldReduceMotion ? 1 : 0, opacity: 0 }}
              {...(shouldReduceMotion ? { transition: { duration: 0 } } : {})}
              whileHover={shouldReduceMotion ? {} : { scale: 1.05 }}
              whileTap={shouldReduceMotion ? {} : { scale: 0.95 }}
              onClick={() => setIsOpen(true)}
              aria-label={t.title}
              aria-expanded={isOpen}
              className={`relative text-white rounded-full flex flex-col items-center justify-center transition-all duration-300 border border-white/10 group outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-gray-900 focus-visible:ring-gray-900 dark:focus-visible:ring-gray-100 ${triggerSizeClasses}`}
              style={{ backgroundColor: triggerColor, boxShadow: `0 8px 25px ${triggerColor}50` }}
            >
              {triggerIcon || <UniversalAccessIcon className={`${iconSizeClasses} text-white transition-transform duration-300`} />}
            </motion.button>
          )}
        </AnimatePresence>
      </div>
      <DictionaryTooltip />
    </div>
  );
}

export function AccessibilityWidget(props: AccessibilityWidgetProps) {
  return (
    <ErrorBoundary>
      <AccessibilityProvider {...props}>
        <AccessibilityUI {...props} />
      </AccessibilityProvider>
    </ErrorBoundary>
  );
}
