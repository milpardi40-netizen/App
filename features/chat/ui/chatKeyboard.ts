import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { KeyboardEvents } from '@/components/KeyboardRuntime';

/**
 * Height of the software keyboard that still hides part of the chat.
 *
 * The composer is glued to the keyboard by `KeyboardAttachedView`, but the
 * message list keeps its full height, so the last bubbles stay underneath the
 * keyboard. This hook reports the overlap that the list must give back.
 *
 * - Native: react-native-keyboard-controller reports the exact window inset.
 *   `keyboardWillShow` is used where the platform has it, and the `did` events
 *   correct platforms that only report after the animation.
 * - Web: the layout is resized by Chrome/Android, so the difference is 0 there;
 *   iOS Safari only resizes the visual viewport, where the difference is the
 *   real overlap. `visualViewport` therefore covers both without double-counting.
 */
export function useKeyboardOverlap(): number {
  const [overlap, setOverlap] = useState(0);
  const lastValue = useRef(0);

  const commit = (value: number) => {
    const next = Math.max(0, Math.round(value));
    if (Math.abs(next - lastValue.current) < 1) return;
    lastValue.current = next;
    setOverlap(next);
  };

  useEffect(() => {
    if (Platform.OS === 'web') {
      if (typeof window === 'undefined') return;
      const viewport = window.visualViewport;
      if (!viewport) return;
      const measure = () => {
        const hidden = window.innerHeight - viewport.height - (viewport.offsetTop || 0);
        commit(hidden > 40 ? hidden : 0);
      };
      measure();
      viewport.addEventListener('resize', measure);
      viewport.addEventListener('scroll', measure);
      window.addEventListener('orientationchange', measure);
      return () => {
        viewport.removeEventListener('resize', measure);
        viewport.removeEventListener('scroll', measure);
        window.removeEventListener('orientationchange', measure);
      };
    }

    const show = (event: { height: number }) => commit(event?.height ?? 0);
    const hide = () => commit(0);
    const subscriptions = [
      KeyboardEvents.addListener('keyboardWillShow', show),
      KeyboardEvents.addListener('keyboardDidShow', show),
      KeyboardEvents.addListener('keyboardWillHide', hide),
      KeyboardEvents.addListener('keyboardDidHide', hide),
    ];
    return () => subscriptions.forEach(subscription => subscription.remove());
  }, []);

  return overlap;
}
