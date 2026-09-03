/**
 * Validates a URL to ensure it is safe for redirection.
 * Prevents Open Redirect vulnerabilities by restricting redirects to the same origin.
 * 
 * @param url - The target URL to validate.
 * @returns True if the redirect is safe (same origin or relative path), false otherwise.
 */
export const isSafeRedirect = (url: string): boolean => {
  if (!url || typeof url !== 'string') return false;
  
  // Trim and strip control characters
  const cleanUrl = url.trim().replace(/[\x00-\x1F\x7F-\x9F]/g, '');
  if (!cleanUrl) return false;

  try {
    // Decode percent-encoded characters to catch obfuscated bypasses like /%2F%2F
    const decodedUrl = decodeURIComponent(cleanUrl);
    // Strictly reject deceptive relative paths like //attacker.com or /\attacker.com
    if (decodedUrl.startsWith('//') || decodedUrl.startsWith('/\\') || decodedUrl.startsWith('\\\\')) return false;
  } catch {
    // If decodeURIComponent fails, assume it's unsafe malformed input
    return false;
  }

  // Allow standard absolute paths explicitly (e.g. /about)
  if (cleanUrl.startsWith('/')) {
    // Double check it's not a bypassed protocol relative url on the raw clean string
    if (cleanUrl.startsWith('//') || cleanUrl.startsWith('/\\') || cleanUrl.startsWith('\\\\')) return false;
    return true;
  }

  try {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost';
    const parsed = new URL(cleanUrl, origin);
    const expectedOrigin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost';
    
    return (parsed.protocol === "http:" || parsed.protocol === "https:") && 
           parsed.origin === expectedOrigin;
  } catch {
    // If it can't be parsed and doesn't start with '/', it's not a safe relative or absolute URL
    return cleanUrl.startsWith('#') || cleanUrl.startsWith('?');
  }
};

import { AccessibilityProfileSettings, Contrast, Saturation, ReadingMaskType, LargeCursorType, ColorCorrectionType, FontType, HighlightType } from "../types";
import { DEFAULT_SETTINGS } from "../store/useAccessibilityStore";

/**
 * Validates and sanitizes Accessibility Profile settings to prevent malicious or broken configurations.
 */
export const sanitizeProfileSettings = (settings: unknown): Partial<AccessibilityProfileSettings> => {
  if (!settings || typeof settings !== 'object') return {};

  const source = settings as Record<string, unknown>;
  const safeSettings = Object.create(null) as Partial<AccessibilityProfileSettings>;

  const ENUM_VALUES = {
    fontType: ["default", "dyslexia", "legible"],
    highlightMode: ["none", "links", "headers", "both"],
    contrast: ["default", "invert", "light", "yellow-black"],
    saturation: ["default", "mono"],
    readingMaskType: ["none", "tint", "rect", "circle"],
    largeCursor: ["default", "big-black", "big-white"],
    colorCorrection: ["none", "protanopia", "deuteranopia", "tritanopia"]
  } as const;

  for (const key of Object.keys(DEFAULT_SETTINGS) as (keyof AccessibilityProfileSettings)[]) {
    if (!Object.prototype.hasOwnProperty.call(source, key)) continue;
    
    const value = source[key];
    const defaultValue = DEFAULT_SETTINGS[key];
    
    // Boolean types
    if (typeof defaultValue === 'boolean' && typeof value === 'boolean') {
      (safeSettings as any)[key] = value;
    }
    // Enum String types
    else if (typeof defaultValue === 'string' && typeof value === 'string') {
      const allowedValues = ENUM_VALUES[key as keyof typeof ENUM_VALUES];
      if (allowedValues && (allowedValues as readonly string[]).includes(value)) {
        (safeSettings as any)[key] = value;
      }
    }
    // Number types (with specific bounds)
    else if (typeof defaultValue === 'number' && typeof value === 'number' && Number.isFinite(value)) {
      if (key === 'textSize') {
        safeSettings.textSize = Math.min(Math.max(value, 50), 200);
      } else {
        (safeSettings as any)[key] = Math.max(0, Math.min(3, Math.floor(value)));
      }
    }
  }

  return safeSettings;
};
