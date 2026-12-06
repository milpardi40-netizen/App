/**
 * One place that knows the shape of a lesson attempt across releases.
 *
 * Two ladders have been retired:
 *  - v1 ended with a timed «دور سریع» round (8 = blitz, 9 = checks, 10 = speak).
 *  - v2 had ten stages with «واژگان از جمله» at index 5.
 *
 * The vocabulary stage is now gone from every lesson of every level of every
 * language, so the ladder is nine stages and everything after index 4 moved one
 * step earlier. A saved stage is migrated once and written back with
 * `stageVersion: 3`; without the flag a current save would keep being shifted on
 * every reload.
 */
export const LESSON_STAGE_VERSION = 3;

/** Index the retired vocabulary stage used to occupy in the ten-stage ladder. */
export const RETIRED_VOCABULARY_STAGE = 5;

/** Ten-stage (v2) index → nine-stage (v3) index. */
function dropVocabularyStage(stage: number): number {
  return stage <= RETIRED_VOCABULARY_STAGE ? stage : stage - 1;
}

/**
 * Returns the stage index to resume, or `null` when the saved value is unusable.
 *
 * `stageVersion` is the flag stored next to the stage; `stageCount` is the length
 * of the current ladder (9 for every language now that the vocabulary stage is
 * removed). A learner who was sitting on the vocabulary stage resumes at the
 * stage that followed it, so no progress is lost.
 */
export function resumeStage(stage: number, stageVersion: unknown, stageCount: number): number | null {
  if (!Number.isInteger(stage) || stage < 0) return null;
  if (stageVersion === LESSON_STAGE_VERSION) return stage < stageCount ? stage : null;
  if (stageVersion === 2) {
    const migrated = dropVocabularyStage(stage);
    return migrated < stageCount ? migrated : null;
  }
  // Legacy ladder: 0–7 unchanged, 8 was the blitz round, 9 the short assessment, 10 the speaking check.
  const blitzMigrated = stage <= 7 ? stage : stage <= 9 ? 8 : stage - 1;
  const migrated = dropVocabularyStage(blitzMigrated);
  return migrated < stageCount ? migrated : null;
}
