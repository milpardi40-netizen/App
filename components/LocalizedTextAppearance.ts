import { createContext } from 'react';

/** Optional subtree-only typography. Null preserves all existing course defaults. */
export type LocalizedTextAppearance = {
  persianFont: string;
  foreignFont: string;
  fontWeight: '400';
  sizeScale: number;
  minimumSize: number;
};
export const LocalizedTextAppearanceContext = createContext<LocalizedTextAppearance | null>(null);
