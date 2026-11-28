import React from 'react';
import { LocalizedTextAppearanceContext, type LocalizedTextAppearance } from '@/components/LocalizedTextAppearance';

/** Beirut does not cover Cyrillic: retain a regular sans-serif for Russian glyphs. */
export const TRAVEL_TEXT_APPEARANCE: LocalizedTextAppearance = {
 persianFont:'Beiruti-Regular',foreignFont:'Inter',fontWeight:'400',sizeScale:0.9,minimumSize:12,
};
export function TravelTypography({children}:{children:React.ReactNode}) {
 return <LocalizedTextAppearanceContext.Provider value={TRAVEL_TEXT_APPEARANCE}>{children}</LocalizedTextAppearanceContext.Provider>;
}
