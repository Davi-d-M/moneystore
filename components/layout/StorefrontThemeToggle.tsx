'use client';

import { useEffect, useState } from 'react';
import { Palette } from 'lucide-react';
import { useSettings } from '@/lib/useSettings';
import {
  STOREFRONT_THEME_PREFERENCE_KEY,
  STOREFRONT_THEME_PRESETS,
  THEME_UPDATED_EVENT,
  getStorefrontThemePreset,
  isStorefrontThemePreset,
  type StorefrontThemePreset
} from '@/lib/themeColors';

export default function StorefrontThemeToggle() {
  const { settings } = useSettings();
  const [preset, setPreset] = useState<StorefrontThemePreset>(
    () => getStorefrontThemePreset(settings.theme_config)
  );

  useEffect(() => {
    let preference: string | null = null;
    try {
      preference = window.localStorage.getItem(STOREFRONT_THEME_PREFERENCE_KEY);
    } catch (error) {
      console.warn('[Theme] Could not read the saved storefront color preference:', error);
    }

    setPreset(isStorefrontThemePreset(preference)
      ? preference
      : getStorefrontThemePreset(settings.theme_config));
  }, [settings.theme_config]);

  const nextPreset = preset === 'classic' ? 'futuristic' : 'classic';

  const toggleTheme = () => {
    try {
      window.localStorage.setItem(STOREFRONT_THEME_PREFERENCE_KEY, nextPreset);
    } catch (error) {
      console.warn('[Theme] Could not save the storefront color preference:', error);
    }

    setPreset(nextPreset);
    window.dispatchEvent(new CustomEvent(THEME_UPDATED_EVENT, {
      detail: STOREFRONT_THEME_PRESETS[nextPreset]
    }));
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${nextPreset === 'classic' ? 'classic amber' : 'futuristic teal'} colors`}
      title={`Switch to ${nextPreset === 'classic' ? 'classic amber' : 'futuristic teal'} colors`}
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-primary transition hover:border-primary/40 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:h-10 sm:w-10"
    >
      <Palette aria-hidden="true" className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
      <span className="sr-only">Storefront color theme</span>
    </button>
  );
}
