import { useEffect, useRef, useState } from 'react';
import { setAudioModeAsync } from 'expo-audio';

/**
 * Safe access to the expo-audio recorder.
 *
 * `useAudioRecorder` hands back a native *shared object*. Its own hook
 * (`useReleasingSharedObject`) registers the release cleanup first, so on unmount
 * React destroys the native recorder BEFORE any cleanup declared after it in the
 * component. Touching the recorder afterwards — even reading `isRecording` —
 * throws `Cannot use shared object that was already released`, which surfaced as
 * the support screen freezing with
 * «The 1st argument cannot be cast to type expo.modules.audio.AudioRecorder».
 *
 * Every native read/write therefore goes through these guards, and the component
 * tracks its own recording flag instead of asking a possibly-dead object.
 */
export type VoiceRecorder = {
  readonly isRecording: boolean;
  readonly uri: string | null;
  getStatus: () => { isRecording?: boolean; durationMillis?: number };
  prepareToRecordAsync: () => Promise<void>;
  record: () => void;
  stop: () => Promise<void>;
};

/** True only when the live native recorder really is recording; never throws. */
export function recorderIsRecording(recorder: VoiceRecorder | null | undefined): boolean {
  try {
    return Boolean(recorder?.isRecording);
  } catch {
    // The shared object was already released (screen left, thread replaced).
    return false;
  }
}

/** Recording length in milliseconds, or 0 once the recorder is gone. */
export function recorderDurationMillis(recorder: VoiceRecorder | null | undefined): number {
  try {
    const value = recorder?.getStatus?.().durationMillis;
    return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

/** Stops the microphone if it is still open. Returns false when nothing was running. */
export async function stopRecorder(recorder: VoiceRecorder | null | undefined): Promise<boolean> {
  if (!recorderIsRecording(recorder)) return false;
  try {
    await recorder!.stop();
    return true;
  } catch {
    return false;
  }
}

/** The recorded file, or null when the recorder was released before we could read it. */
export function recorderFileUri(recorder: VoiceRecorder | null | undefined): string | null {
  try {
    return recorder?.uri ?? null;
  } catch {
    return null;
  }
}

/** Restores the playback audio session; a released session is not an error for the user. */
export async function releaseRecordingMode(): Promise<void> {
  try {
    await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true });
  } catch {
    /* the audio session may already be torn down */
  }
}

/**
 * Recording length for the composer timer.
 *
 * `useAudioRecorderState` from expo-audio reads `recorder.getStatus()` during
 * render and polls it unconditionally, so it can hit a released object too. This
 * replacement polls only while a recording is actually running, reads through the
 * guard above, and stops the timer before the recorder is released.
 */
export function useRecorderDurationMillis(recorder: VoiceRecorder, active: boolean, interval = 250): number {
  const [millis, setMillis] = useState(0);
  const recorderRef = useRef(recorder);
  recorderRef.current = recorder;

  useEffect(() => {
    if (!active) {
      setMillis(0);
      return;
    }
    setMillis(recorderDurationMillis(recorderRef.current));
    const timer = setInterval(() => {
      setMillis(recorderDurationMillis(recorderRef.current));
    }, interval);
    return () => clearInterval(timer);
  }, [active, interval]);

  return millis;
}
