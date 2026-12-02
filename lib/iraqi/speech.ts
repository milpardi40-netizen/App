import * as Speech from '@/lib/courseSpeech';
import { speechTagFor } from '@/lib/speechLanguage';
import { stopRecorded } from '@/lib/content/packAudio';
import { playPreferredRecording, playFallbackRecording, noteSpeechSuccess, noteSpeechFailure } from '@/lib/content/speechFallback';
import { ensureRecordedAudio } from '@/lib/content/coreAudio';
import { ttsSafeText } from '@/lib/arabic/ttsText';

export const IRAQI_SPEECH_LOCALE = 'ar-IQ';
export const IRAQI_NORMAL_SPEECH_RATE = 1;
export const IRAQI_SLOW_SPEECH_RATE = 0.55;
export const IRAQI_NATURAL_SPEECH_RATE = 1.08;

let activeRequestId = 0;
let speaking = false;
let warmed = false;

export function playIraqiSpeech(
  text: string,
  options?: {
    slow?: boolean;
    rate?: number;
    /** Optional voice colour: 0..2, below 1 sounds deeper. Used for the dialogue-room operator. */
    pitch?: number;
    onDone?: () => void;
    onError?: () => void;
  },
) {
  // Strip only the characters a speech engine misreads (kashida inside a word, zero-width and
  // bidi controls) and collapse spacing; harakat stay so the vowels are read correctly.
  const trimmed = ttsSafeText(text);
  if (!trimmed) {
    options?.onDone?.();
    return;
  }

  const reqId = ++activeRequestId;
  const rate = options?.rate ?? (options?.slow ? IRAQI_SLOW_SPEECH_RATE : IRAQI_NORMAL_SPEECH_RATE);
  const isCurrent = () => reqId === activeRequestId;
  const finish = (cb?: () => void) => {
    if (!isCurrent()) return;
    speaking = false;
    cb?.();
  };

  const start = () => {
    if (!isCurrent()) return;
    speaking = true;
    const startedAt = Date.now();
    let finished = false;
    const failed = () => {
      if (!isCurrent()) return;
      speaking = false;
      // Three TTS failures in a row switch this device to the recorded pack; the
      // fallback itself is a recording that, unlike the device engine, needs no
      // Iraqi voice installed on the phone.
      void playFallbackRecording(trimmed, rate, 'iq', () => finish(options?.onDone)).then(ok => {
        if (!isCurrent()) return;
        if (!ok) {
          speaking = false;
          options?.onError?.();
        }
      });
    };
    try {
      Speech.speak(trimmed, {
        language: speechTagFor(IRAQI_SPEECH_LOCALE),
        rate,
        pitch: options?.pitch ?? 1.0,
        onDone: () => {
          if (!isCurrent()) return;
          finished = true;
          noteSpeechSuccess();
          finish(options?.onDone);
        },
        onStopped: () => {
          if (!isCurrent()) return;
          speaking = false;
          // A playback cut off almost immediately is the closest JS signal we have
          // for a choppy / interrupted engine. Three such events switch the device.
          if (!finished && Date.now() - startedAt < 600) void noteSpeechFailure();
        },
        onError: failed,
      });
    } catch {
      failed();
    }
  };

  const begin = () => {
    // Device TTS stays primary; recordings are used only on devices that opted in
    // or were auto-switched after repeated engine failures (phones without any
    // Iraqi voice — common on Samsung — fall back to the bundled pack).
    void playPreferredRecording(trimmed, rate, 'iq', () => finish(options?.onDone))
      .catch(() => false)
      .then(played => {
        if (played || !isCurrent()) return;
        start();
      });
  };

  if (speaking) {
    void Speech.stop().then(stopRecorded).catch(() => undefined).finally(begin);
  } else {
    begin();
  }
}

export function stopIraqiSpeech() {
  activeRequestId += 1;
  speaking = false;
  stopRecorded();
  return Speech.stop().catch(() => undefined);
}

export function warmIraqiSpeech() {
  // Register the Iraqi recorded pack alongside the silent engine warm-up. On a
  // phone with no Iraqi TTS this is what makes the lesson audible at all.
  void ensureRecordedAudio('iq').catch(() => undefined);
  if (warmed) return;
  warmed = true;
}
