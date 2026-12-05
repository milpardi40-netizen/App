import { BookOpen, ClipboardList, MessageCircle, RefreshCw, Sparkles, Volume2 } from 'lucide-react-native';
import { LanguageBottomNav, type LanguageNavItem } from '@/components/LanguageBottomNav';

/**
 * Iraqi course bottom navigation. The shell (layout, RTL mirroring and the
 * chat-unread badge) lives in `LanguageBottomNav`; this file only declares the
 * Iraqi items.
 */
const items: readonly LanguageNavItem[] = [
  { path: '/learn/iq', label: 'یادگیری', icon: BookOpen },
  { path: '/learn/iq/pronunciation', label: 'تلفظ', icon: Volume2 },
  { path: '/learn/iq/vocabulary', label: 'واژه‌های شاخص', icon: Sparkles },
  { path: '/conversations', label: 'مکالمه', icon: MessageCircle, params: { language: 'iq' } },
  { path: '/learn/iq/library', label: 'درس‌ها', icon: ClipboardList },
  { path: '/learn/iq/review', label: 'مرور', icon: RefreshCw },
];

export function IraqiBottomNav() {
  return <LanguageBottomNav items={items} rootPath="/learn/iq" />;
}
