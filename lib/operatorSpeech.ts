import { speak as speakCourse, stop as stopCourse } from './courseSpeech';
import { speechTagFor } from './speechLanguage';
import { stopRecorded } from './content/packAudio';
import { playOperatorFallback, noteSpeechSuccess } from './content/speechFallback';
import type { CourseLanguage } from './content/readiness';

let generation = 0;
export async function stopOperatorSpeech(): Promise<void> {
  generation++;
  stopRecorded();
  await stopCourse();
}

/** Device-selected voice, normal pitch/rate; recordings only after an actual TTS failure. */
export function speakOperator(text: string, language: string, course: CourseLanguage | 'ar', onDone?: () => void): void {
  const run = ++generation;
  const current = () => run === generation;
  stopRecorded();
  let ended = false;
  let fallingBack = false;
  let successNoted = false;
  const done = () => { if (current() && !ended) { ended = true; onDone?.(); } };
  const noteTtsSuccess = () => { if (!successNoted) { successNoted = true; noteSpeechSuccess(); } };
  const failed = () => {
    if (!current() || ended || fallingBack) return;
    fallingBack = true;
    // Keep the transition guard live while an asynchronously loaded recording starts.
    void stopCourse().then(async () => {
      if (!current()) return;
      const played = await playOperatorFallback(text, 1, course === 'ar' ? undefined : course, done, current);
      if (!played) done();
    }).catch(done);
  };
  void stopCourse().then(() => {
    if (!current()) return;
    // expo-speech on Android builds a single-argument Locale from the tag, so a
    // region-tagged locale ("ar-SA") is an unknown language and the engine silently
    // falls back to the device default voice. Speak an Arabic sentence with the bare
    // language code there, exactly like the rest of the app.
    speakCourse(text, { language: speechTagFor(language), rate: 1, pitch: 1, onDone: () => { noteTtsSuccess(); done(); }, onStopped: failed, onError: failed });
  }).catch(failed);
}
