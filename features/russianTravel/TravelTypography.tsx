import React from 'react';
import { LocalizedText, type LocalizedTextProps } from '@/components/LocalizedText';
import { LocalizedTextAppearanceContext, type LocalizedTextAppearance } from '@/components/LocalizedTextAppearance';

/** Same Beiruti / Inter families and sizes, now using their bundled 700 outlines.
 * Static named faces use native weight 400 to avoid fallback or double synthetic bold. */
export const TRAVEL_TEXT_APPEARANCE: LocalizedTextAppearance = {
 persianFont:'Beiruti-Bold',foreignFont:'Inter-Bold',fontWeight:'400',sizeScale:0.9,minimumSize:12,
};
export function TravelTypography({children}:{children:React.ReactNode}) {
 return <LocalizedTextAppearanceContext.Provider value={TRAVEL_TEXT_APPEARANCE}>{children}</LocalizedTextAppearanceContext.Provider>;
}

/** Preserve the travel palette without changing the shared reading-colour policy. */
export function TravelText(props:LocalizedTextProps) {
 return <LocalizedText keepColor {...props}/>;
}
