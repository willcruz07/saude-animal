'use client';

import { useTheme } from 'next-themes';
import { useCallback, useMemo } from 'react';

import { TIconTypes } from '@/models/appTypes';

import { Sun, MoonStar } from 'lucide-react';

import { Button } from './Button';

export function ToggleThemes() {
  const { setTheme, theme } = useTheme();

  const IconTheme = useMemo(() => {
    const themes: Record<string, TIconTypes> = {
      light: Sun,
      dark: MoonStar,
    };

    return theme ? themes[theme] : Sun;
  }, [theme]);

  const handleSetTheme = useCallback(() => {
    const themes: Record<string, () => void> = {
      light: () => setTheme('dark'),
      dark: () => setTheme('light'),
    };

    return theme ? themes[theme]() : setTheme('light');
  }, [setTheme, theme]);

  return (
    <Button label="" className="text-slate-600" onClick={handleSetTheme} variant={'ghost'} lefIcon={<IconTheme />} />
  );
}
