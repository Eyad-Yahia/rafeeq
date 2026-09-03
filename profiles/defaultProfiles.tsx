import React from "react";
import { Accessibility, Waves, Droplet, Eye, BrainCircuit, Activity, Fingerprint } from "lucide-react";
import { AccessibilityProfile, Translations } from "../types";

export const defaultProfiles: ReadonlyArray<AccessibilityProfile> = Object.freeze([
  { 
    id: "motor", 
    label: (t: Translations) => t.motor, 
    icon: <Accessibility className="w-4 h-4" />, 
    settings: { focusRing: true, pauseAnimations: true }
  },
  { 
    id: "blind", 
    label: (t: Translations) => t.screenReader || t.blindness, 
    icon: <Waves className="w-4 h-4" />, 
    settings: { screenReader: true }
  },
  { 
    id: "colorblind", 
    label: (t: Translations) => t.colorBlindness, 
    icon: <Droplet className="w-4 h-4" />, 
    settings: { contrast: "invert" }
  },
  { 
    id: "dyslexia", 
    label: (t: Translations) => t.dyslexia, 
    icon: <span className="font-bold text-[16px] leading-none" style={{ fontFamily: "'OpenDyslexic', 'Comic Sans MS', sans-serif" }}>Df</span>, 
    settings: { fontType: "dyslexia", readingRuler: true }
  },
  { 
    id: "lowvision", 
    label: (t: Translations) => t.visuallyImpaired, 
    icon: <Eye className="w-4 h-4" />, 
    settings: { textSize: 120, textMagnifier: true }
  },
  { 
    id: "cognitive", 
    label: (t: Translations) => t.cognitive, 
    icon: <BrainCircuit className="w-4 h-4" />, 
    settings: { highlightMode: "both", pauseAnimations: true }
  },
  { 
    id: "seizure", 
    label: (t: Translations) => t.seizure, 
    icon: <Activity className="w-4 h-4" />, 
    settings: { pauseAnimations: true, muteMedia: true, saturation: "mono" }
  },
  { 
    id: "adhd", 
    label: (t: Translations) => t.adhd, 
    icon: <Fingerprint className="w-4 h-4" />, 
    settings: { readingMaskType: "tint", pauseAnimations: true, muteMedia: true }
  },
]);
