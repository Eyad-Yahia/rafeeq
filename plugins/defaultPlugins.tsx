import React from "react";
import { AccessibilityPlugin, PluginContext } from "../types";
import {
  ZoomIn, Type, Baseline, PauseCircle,
  AlignJustify, Volume2, VolumeX, Highlighter, ImageOff,
  Glasses, Focus, Mic, BookOpen, MoveVertical, MoveHorizontal,
  Palette, Blend
} from "lucide-react";

const LargeCursorIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M5.5 2v17l4.5-4.5 3.5 7 3.5-1.75-3.5-7 6.5 0z" />
  </svg>
);

export const defaultPlugins: AccessibilityPlugin[] = [
  {
    id: "largeCursor",
    icon: <LargeCursorIcon className="w-5 h-5" />,
    title: (t) => t.largeCursor,
    action: (ctx: PluginContext) => {
      const current = ctx.largeCursor;
      if (current === "default") ctx.updateSetting("largeCursor", "big-black");
      else if (current === "big-black") ctx.updateSetting("largeCursor", "big-white");
      else ctx.updateSetting("largeCursor", "default");
    },
    isActive: (ctx: PluginContext) => ctx.largeCursor !== "default",
    currentStep: (ctx: PluginContext) => {
      if (ctx.largeCursor === "big-black") return 1;
      if (ctx.largeCursor === "big-white") return 2;
      return 0;
    },
    steps: () => 2,
    category: "Visual",
    aiIntent: "change_setting",
    aiTarget: "large_cursor"
  },
  {
    id: "colorCorrection",
    icon: <Blend className="w-6 h-6" />,
    title: (t) => t.colorCorrection,
    action: (ctx: PluginContext) => {
      const current = ctx.colorCorrection;
      if (current === "none") ctx.updateSetting("colorCorrection", "protanopia");
      else if (current === "protanopia") ctx.updateSetting("colorCorrection", "deuteranopia");
      else if (current === "deuteranopia") ctx.updateSetting("colorCorrection", "tritanopia");
      else ctx.updateSetting("colorCorrection", "none");
    },
    isActive: (ctx: PluginContext) => ctx.colorCorrection !== "none",
    currentStep: (ctx: PluginContext) => {
      if (ctx.colorCorrection === "protanopia") return 1;
      if (ctx.colorCorrection === "deuteranopia") return 2;
      if (ctx.colorCorrection === "tritanopia") return 3;
      return 0;
    },
    steps: () => 3,
    category: "Visual",
    aiIntent: "change_setting",
    aiTarget: "color_correction"
  },
  {
    id: "contrast",
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 2 A10 10 0 0 0 12 22 Z" fill="currentColor" />
      </svg>
    ),
    title: (t) => t.alternativeContrast,
    action: (ctx: PluginContext) => {
      if (ctx.contrast === "default" && ctx.saturation === "default") {
        ctx.updateSetting("contrast", "invert");
      } else if (ctx.contrast === "invert") {
        ctx.updateSetting("contrast", "yellow-black");
      } else if (ctx.contrast === "yellow-black") {
        ctx.updateSetting("contrast", "default");
        ctx.updateSetting("saturation", "mono");
      } else if (ctx.saturation === "mono") {
        ctx.updateSetting("saturation", "default");
      }
    },
    isActive: (ctx: PluginContext) => ctx.contrast !== "default" || ctx.saturation !== "default",
    steps: () => 3,
    currentStep: (ctx: PluginContext) => {
      if (ctx.contrast === "invert") return 1;
      if (ctx.contrast === "yellow-black") return 2;
      if (ctx.saturation === "mono") return 3;
      return 0;
    },
    aiIntent: "change_setting",
    aiTarget: "contrast_cycle"
  },
  {
    id: "textSize",
    icon: <Type className="w-6 h-6" />,
    title: (t) => t.textSize,
    action: (ctx: PluginContext) => {
      const ts = ctx.textSize || 100;
      if (ts < 125) ctx.updateSetting("textSize", 125);
      else if (ts < 150) ctx.updateSetting("textSize", 150);
      else if (ts < 175) ctx.updateSetting("textSize", 175);
      else if (ts < 200) ctx.updateSetting("textSize", 200);
      else ctx.updateSetting("textSize", 100);
    },
    isActive: (ctx: PluginContext) => (ctx.textSize || 100) > 100,
    steps: () => 4,
    currentStep: (ctx: PluginContext) => {
      const ts = ctx.textSize || 100;
      if (ts >= 200) return 4;
      if (ts >= 175) return 3;
      if (ts >= 150) return 2;
      if (ts >= 125) return 1;
      return 0;
    },
    aiIntent: "change_setting",
    aiTarget: "text_zoom_in"
  },
  {
    id: "fontType",
    icon: <span className="font-bold text-[22px] leading-none" style={{ fontFamily: "ui-sans-serif, system-ui, sans-serif" }}>Df</span>,
    title: (t) => t.dyslexiaFont,
    action: (ctx: PluginContext) => {
      if (ctx.fontType === "default") ctx.updateSetting("fontType", "dyslexia");
      else if (ctx.fontType === "dyslexia") ctx.updateSetting("fontType", "legible");
      else ctx.updateSetting("fontType", "default");
    },
    isActive: (ctx: PluginContext) => ctx.fontType !== "default",
    steps: () => 2,
    currentStep: (ctx: PluginContext) => {
      if (ctx.fontType === "dyslexia") return 1;
      if (ctx.fontType === "legible") return 2;
      return 0;
    },
    aiIntent: "change_setting",
    aiTarget: "font_cycle"
  },
  {
    id: "textMagnifier",
    icon: <ZoomIn className="w-6 h-6" />,
    title: (t) => t.textMagnifier,
    action: (ctx: PluginContext) => ctx.updateSetting("textMagnifier", !ctx.textMagnifier),
    isActive: (ctx: PluginContext) => !!ctx.textMagnifier,
    aiIntent: "change_setting",
    aiTarget: "magnifier_toggle"
  },
  {
    id: "readingMaskType",
    icon: <Glasses className="w-6 h-6" />,
    title: (t) => t.readingMask,
    action: (ctx: PluginContext) => {
      if (!ctx.readingRuler && ctx.readingMaskType === "none") {
        ctx.updateSetting("readingRuler", true);
      } else if (ctx.readingRuler) {
        ctx.updateSetting("readingRuler", false);
        ctx.updateSetting("readingMaskType", "tint");
      } else if (ctx.readingMaskType === "tint") {
        ctx.updateSetting("readingMaskType", "rect");
      } else if (ctx.readingMaskType === "rect") {
        ctx.updateSetting("readingMaskType", "circle");
      } else {
        ctx.updateSetting("readingMaskType", "none");
      }
    },
    isActive: (ctx: PluginContext) => !!ctx.readingRuler || ctx.readingMaskType !== "none",
    steps: () => 4,
    currentStep: (ctx: PluginContext) => {
      if (ctx.readingMaskType === "circle") return 4;
      if (ctx.readingMaskType === "rect") return 3;
      if (ctx.readingMaskType === "tint") return 2;
      if (ctx.readingRuler) return 1;
      return 0;
    },
    aiIntent: "change_setting",
    aiTarget: "reading_mask_toggle"
  },
  {
    id: "highlightMode",
    icon: <Highlighter className="w-6 h-6" />,
    title: (t) => t.highlightContent,
    action: (ctx: PluginContext) => {
      if (ctx.highlightMode === "none") ctx.updateSetting("highlightMode", "links");
      else if (ctx.highlightMode === "links") ctx.updateSetting("highlightMode", "headers");
      else if (ctx.highlightMode === "headers") ctx.updateSetting("highlightMode", "both");
      else ctx.updateSetting("highlightMode", "none");
    },
    isActive: (ctx: PluginContext) => ctx.highlightMode !== "none",
    steps: () => 3,
    currentStep: (ctx: PluginContext) => {
      if (ctx.highlightMode === "both") return 3;
      if (ctx.highlightMode === "headers") return 2;
      if (ctx.highlightMode === "links") return 1;
      return 0;
    },
    aiIntent: "change_setting",
    aiTarget: "highlight_cycle"
  },
  {
    id: "focusRing",
    icon: <Focus className="w-6 h-6" />,
    title: (t) => t.focusRing,
    action: (ctx: PluginContext) => ctx.updateSetting("focusRing", !ctx.focusRing),
    isActive: (ctx: PluginContext) => !!ctx.focusRing,
    aiIntent: "change_setting",
    aiTarget: "focus_ring"
  },
  {
    id: "lineHeight",
    icon: <MoveVertical className="w-6 h-6" />,
    title: (t) => t.lineHeight,
    action: (ctx: PluginContext) => {
      if (ctx.lineHeight === 0) ctx.updateSetting("lineHeight", 1);
      else if (ctx.lineHeight === 1) ctx.updateSetting("lineHeight", 2);
      else ctx.updateSetting("lineHeight", 0);
    },
    isActive: (ctx: PluginContext) => (ctx.lineHeight || 0) > 0,
    steps: () => 2,
    currentStep: (ctx: PluginContext) => ctx.lineHeight || 0,
    aiIntent: "change_setting",
    aiTarget: "line_height"
  },
  {
    id: "letterSpacing",
    icon: <MoveHorizontal className="w-6 h-6" />,
    title: (t) => t.letterSpacing,
    action: (ctx: PluginContext) => {
      if (ctx.letterSpacing === 0) ctx.updateSetting("letterSpacing", 1);
      else if (ctx.letterSpacing === 1) ctx.updateSetting("letterSpacing", 2);
      else if (ctx.letterSpacing === 2) ctx.updateSetting("letterSpacing", 3);
      else ctx.updateSetting("letterSpacing", 0);
    },
    isActive: (ctx: PluginContext) => (ctx.letterSpacing || 0) > 0,
    steps: () => 3,
    currentStep: (ctx: PluginContext) => ctx.letterSpacing || 0,
    aiIntent: "change_setting",
    aiTarget: "letter_spacing"
  },
  {
    id: "wordSpacing",
    icon: <AlignJustify className="w-6 h-6" />,
    title: (t) => t.wordSpacing,
    action: (ctx: PluginContext) => {
      if (ctx.wordSpacing === 0) ctx.updateSetting("wordSpacing", 1);
      else if (ctx.wordSpacing === 1) ctx.updateSetting("wordSpacing", 2);
      else if (ctx.wordSpacing === 2) ctx.updateSetting("wordSpacing", 3);
      else ctx.updateSetting("wordSpacing", 0);
    },
    isActive: (ctx: PluginContext) => (ctx.wordSpacing || 0) > 0,
    steps: () => 3,
    currentStep: (ctx: PluginContext) => ctx.wordSpacing || 0,
    aiIntent: "change_setting",
    aiTarget: "word_spacing"
  },
  {
    id: "pauseAnimations",
    icon: <PauseCircle className="w-6 h-6" />,
    title: (t) => t.pauseAnimations,
    action: (ctx: PluginContext) => ctx.updateSetting("pauseAnimations", !ctx.pauseAnimations),
    isActive: (ctx: PluginContext) => !!ctx.pauseAnimations,
    aiIntent: "change_setting",
    aiTarget: "pause_animations"
  },
  {
    id: "hideImages",
    icon: <ImageOff className="w-6 h-6" />,
    title: (t) => t.hideImages,
    action: (ctx: PluginContext) => ctx.updateSetting("hideImages", !ctx.hideImages),
    isActive: (ctx: PluginContext) => !!ctx.hideImages,
    aiIntent: "change_setting",
    aiTarget: "hide_images"
  },
  {
    id: "muteMedia",
    icon: <VolumeX className="w-6 h-6" />,
    title: (t) => t.muteMedia,
    action: (ctx: PluginContext) => ctx.updateSetting("muteMedia", !ctx.muteMedia),
    isActive: (ctx: PluginContext) => !!ctx.muteMedia,
    aiIntent: "change_setting",
    aiTarget: "mute_media"
  },
  {
    id: "dictionaryMode",
    icon: <BookOpen className="w-6 h-6" />,
    title: (t) => t.dictionary,
    action: (ctx: PluginContext) => {
      if (ctx.hasDictionaryProvider) ctx.updateSetting("dictionaryMode", !ctx.dictionaryMode);
    },
    isActive: (ctx: PluginContext) => ctx.hasDictionaryProvider && !!ctx.dictionaryMode,
    requiresProvider: "dictionary",
    badge: { text: "AI", variant: "premium" },
    aiIntent: "change_setting",
    aiTarget: "dictionary_toggle"
  },
  {
    id: "screenReader",
    icon: <Volume2 className="w-6 h-6" />,
    title: (t) => t.screenReader,
    action: (ctx: PluginContext) => ctx.updateSetting("screenReader", !ctx.screenReader),
    isActive: (ctx: PluginContext) => !!ctx.screenReader,
    aiIntent: "change_setting",
    aiTarget: "screen_reader_toggle"
  },
  {
    id: "voiceControl",
    icon: <Mic className="w-6 h-6" />,
    title: (t) => t.voiceCommand,
    action: (ctx: PluginContext) => {
      if (ctx.hasAIProvider) ctx.updateSetting("voiceControl", !ctx.voiceControl);
    },
    isActive: (ctx: PluginContext) => ctx.hasAIProvider && !!ctx.voiceControl,
    requiresProvider: "ai",
    badge: { text: "AI", variant: "premium" },
    aiIntent: "change_setting",
    aiTarget: "voice_control_toggle"
  }
];
