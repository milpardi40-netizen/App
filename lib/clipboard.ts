import { Platform } from 'react-native';

/**
 * Copy text in the user/manager chat without pulling clipboard code into the
 * screen. Browsers expose the async Clipboard API; older browsers and insecure
 * contexts still need the hidden-textarea fallback. Native builds use
 * expo-clipboard, but the module is loaded lazily so a JS-only update can never
 * crash an older APK that does not bundle the native side yet.
 */
function webClipboard(): string | null {
  if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    return 'async';
  }
  return null;
}

function legacyWebCopy(text: string): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

/** Returns true when the text really reached the clipboard. */
export async function copyText(text: string): Promise<boolean> {
  const value = typeof text === 'string' ? text : String(text ?? '');
  if (!value) return false;

  if (Platform.OS === 'web') {
    if (webClipboard() === 'async') {
      try {
        await navigator.clipboard.writeText(value);
        return true;
      } catch {
        /* fall through to the legacy path (permission denied / iframe) */
      }
    }
    return legacyWebCopy(value);
  }

  try {
    const module = require('expo-clipboard') as { setStringAsync?: (input: string) => Promise<boolean> };
    if (typeof module.setStringAsync === 'function') {
      await module.setStringAsync(value);
      return true;
    }
  } catch {
    /* native module missing in an older binary */
  }
  return false;
}

/** True when this build can copy silently without asking the user to select text. */
export function canCopyText(): boolean {
  if (Platform.OS === 'web') return Boolean(webClipboard()) || typeof document !== 'undefined';
  try {
    const module = require('expo-clipboard') as { setStringAsync?: unknown };
    return typeof module.setStringAsync === 'function';
  } catch {
    return false;
  }
}
