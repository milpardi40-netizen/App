import { BookOpen, ClipboardList, MessageCircle, RefreshCw, Sparkles, Volume2 } from 'lucide-react-native';
import { LanguageBottomNav, type LanguageNavItem } from '@/components/LanguageBottomNav';

/**
 * English course bottom navigation. The shell (layout, RTL mirroring and the
 * chat-unread badge) lives in `LanguageBottomNav`; this file only declares the
 * English items. Kept as its own module so the English route tree keeps a
 * single import point.
 */
const items: readonly LanguageNavItem[] = [
  { path: '/lang', label: 'یادگیری', icon: BookOpen },
  { path: '/learn/en/pronunciation', label: 'تلفظ', icon: Volume2 },
  { path: '/learn/en/vocabulary', label: 'واژه‌های شاخص', icon: Sparkles },
  { path: '/conversations', label: 'مکالمه', icon: MessageCircle, params: { language: 'en' } },
  { path: '/lang/library', label: 'درس‌ها', icon: ClipboardList },
  { path: '/review', label: 'مرور', icon: RefreshCw },
];

export function AppBottomNav() {
  return <LanguageBottomNav items={items} rootPath="/lang" />;
}
