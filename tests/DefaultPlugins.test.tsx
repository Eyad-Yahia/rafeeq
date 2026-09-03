import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, act } from '@testing-library/react';
import { AccessibilityProvider } from '../AccessibilityContext';
import { useAccessibilityStore } from '../store/useAccessibilityStore';
import { defaultPlugins } from '../plugins/defaultPlugins';

describe('DefaultPlugins', () => {
  it('should not allow enabling dictionary or voice control if providers are missing', async () => {
    let internalState: any;

    function StateSpy() {
      internalState = useAccessibilityStore();
      return null;
    }

    render(
      <AccessibilityProvider>
        <StateSpy />
      </AccessibilityProvider>
    );

    const dictionaryPlugin = defaultPlugins.find(p => p.id === 'dictionaryMode');
    const voicePlugin = defaultPlugins.find(p => p.id === 'voiceControl');

    expect(dictionaryPlugin).toBeDefined();
    expect(voicePlugin).toBeDefined();

    await act(async () => {
      // Need a mock plugin context to test action
      const pluginCtx = {
        ...internalState,
        hasAIProvider: false,
        hasDictionaryProvider: false,
        updateSetting: internalState.updateSetting
      };

      dictionaryPlugin!.action(pluginCtx as any);
      voicePlugin!.action(pluginCtx as any);
    });

    // Since providers are missing, mode should not be enabled
    expect(internalState.dictionaryMode).toBe(false);
    expect(internalState.voiceControl).toBe(false);

    // Also the plugin shouldn't be active
    expect(dictionaryPlugin!.isActive({ ...internalState, hasAIProvider: false, hasDictionaryProvider: false } as any)).toBe(false);
    expect(voicePlugin!.isActive({ ...internalState, hasAIProvider: false, hasDictionaryProvider: false } as any)).toBe(false);
  });
});
