import { EnglishPalette } from '@/components/EnglishSupplementTask';
import {
  ENGLISH_LEVEL_GRADIENTS,
  EnglishLevelRail,
  EnglishProgressTrack,
  EnglishSectionHeading,
} from '@/components/EnglishUI';
import { IRAQI_LEVELS, type IraqiLevelId } from '@/lib/iraqi/content';

export const IraqiPalette = {
  ...EnglishPalette,
  bg: EnglishPalette.canvas,
  surfaceSoft: EnglishPalette.tealSoft,
  gold: EnglishPalette.warning,
  goldSoft: EnglishPalette.warningSoft,
} as const;

export const IRAQI_LEVEL_GRADIENTS: Record<IraqiLevelId, readonly [string, string]> = ENGLISH_LEVEL_GRADIENTS;

export function IraqiProgressTrack({
  value,
  max,
  color = IraqiPalette.primary,
  trackColor,
  height = 7,
}: {
  value: number;
  max: number;
  color?: string;
  trackColor?: string;
  height?: number;
}) {
  const percent = max > 0 ? Math.max(0, Math.min(100, Math.round((value / max) * 100))) : 0;
  return <EnglishProgressTrack value={percent} color={color} trackColor={trackColor} height={height} />;
}

export function IraqiLevelRail({
  activeLevelId,
  counts,
  onSelect,
}: {
  activeLevelId: IraqiLevelId;
  counts?: Partial<Record<IraqiLevelId, { completed: number; total: number }>>;
  onSelect: (levelId: IraqiLevelId) => void;
}) {
  return (
    <EnglishLevelRail<IraqiLevelId>
      activeLevelId={activeLevelId}
      counts={counts}
      levels={IRAQI_LEVELS}
      direction="rtl"
      onSelect={onSelect}
    />
  );
}

export { EnglishSectionHeading as IraqiSectionHeading };
