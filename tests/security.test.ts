import { describe, it, expect } from 'vitest';
import { sanitizeProfileSettings, isSafeRedirect } from '../utils/security';
import { AccessibilityProfileSettings } from '../types';

describe('security: sanitizeProfileSettings', () => {
  it('should drop malicious keys and coerce valid keys to safe values', () => {
    const maliciousSettings = {
      textSize: 250, // Should be clamped to 200
      fontType: "invalid-type", // Should be ignored
      highlightMode: "headers", // Valid
      contrast: "invalid-contrast", // Should be ignored
      saturation: "mono", // Valid
      readingMaskType: "circle", // Valid
      lineHeight: 5, // Should be clamped to 3
      letterSpacing: -2, // Should be clamped to 0
      wordSpacing: 1.5, // Should be floored to 1
      maliciousPayload: '<script>alert(1)</script>', // Should be stripped
      __proto__: { polluter: true } // Should be stripped
    };

    const sanitized = sanitizeProfileSettings(maliciousSettings);

    // Assert strictly bounded numbers
    expect(sanitized.textSize).toBe(200); // Clamped from 250 to 200
    expect(sanitized.lineHeight).toBe(3); // Clamped from 5 to 3
    expect(sanitized.letterSpacing).toBe(0); // Clamped from -2 to 0
    expect(sanitized.wordSpacing).toBe(1); // Floored from 1.5 to 1

    // Assert enums
    expect(sanitized.fontType).toBeUndefined(); // Was invalid
    expect(sanitized.highlightMode).toBe("headers"); // Valid
    expect(sanitized.contrast).toBeUndefined(); // Was invalid
    expect(sanitized.saturation).toBe('mono');
    expect(sanitized.readingMaskType).toBe('circle');

    // Assert malicious keys are stripped
    expect((sanitized as any).maliciousPayload).toBeUndefined();
    expect((sanitized as any).polluter).toBeUndefined();
  });

  it('should verify all keys from AccessibilityProfileSettings are covered', () => {
    // This test ensures that if a developer adds a new key to AccessibilityProfileSettings,
    // they don't forget to handle it in sanitizeProfileSettings.
    
    // We can't automatically reflect types at runtime, but we can check an exhaustive dummy object
    const exhaustiveDummy: Required<AccessibilityProfileSettings> = {
      textSize: 100,
      fontType: 'dyslexia',
      highlightMode: 'links',
      textMagnifier: true,
      contrast: 'invert',
      saturation: 'mono',
      lineHeight: 1,
      letterSpacing: 1,
      wordSpacing: 1,
      readingRuler: true,
      readingMaskType: 'tint',
      focusRing: true,
      pauseAnimations: true,
      hideImages: true,
      muteMedia: true,
      dictionaryMode: true,
      screenReader: true,
      voiceControl: true,
      largeCursor: 'big-white',
      colorCorrection: 'protanopia'
    };

    const sanitized = sanitizeProfileSettings(exhaustiveDummy);
    
    // Ensure the sanitized output has all the keys that the exhaustive dummy has
    const dummyKeys = Object.keys(exhaustiveDummy).sort();
    const sanitizedKeys = Object.keys(sanitized).sort();
    
    expect(sanitizedKeys).toEqual(dummyKeys);
  });
});

describe('security: isSafeRedirect', () => {
  it('should allow standard relative paths', () => {
    expect(isSafeRedirect('/about')).toBe(true);
    expect(isSafeRedirect('/features/accessibility')).toBe(true);
  });

  it('should block protocol-relative URLs', () => {
    expect(isSafeRedirect('//evil.com')).toBe(false);
    expect(isSafeRedirect('/\\evil.com')).toBe(false);
    expect(isSafeRedirect('\\\\evil.com')).toBe(false);
  });

  it('should block URLs with javascript: protocol', () => {
    expect(isSafeRedirect('javascript:alert(1)')).toBe(false);
    expect(isSafeRedirect('JAVASCRIPT:alert(1)')).toBe(false);
  });

  it('should block absolute URLs pointing to other origins', () => {
    expect(isSafeRedirect('https://evil.com/phishing')).toBe(false);
    expect(isSafeRedirect('http://evil.com/phishing')).toBe(false);
  });

  it('should allow absolute URLs pointing to same origin', () => {
    // In test environment, window.location.origin is usually http://localhost:3000
    const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost';
    expect(isSafeRedirect(`${origin}/dashboard`)).toBe(true);
  });

  it('should handle malformed URLs securely', () => {
    // Ensure obfuscation attempts fail securely
    expect(isSafeRedirect('/%2F%2Fevil.com')).toBe(false); // decoded is ///evil.com
    expect(isSafeRedirect('/%5C%5Cevil.com')).toBe(false); // decoded is /\\evil.com
  });
});
