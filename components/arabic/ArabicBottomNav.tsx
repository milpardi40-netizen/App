import { BookOpen, ClipboardList, MessageCircle, RefreshCw, Sparkles, Volume2 } from 'lucide-react-native';
import { LanguageBottomNav, type LanguageNavItem } from '@/components/LanguageBottomNav';

/**
 * Arabic course bottom navigation. The shell (layout, RTL mirroring and the
 * chat-unread badge) lives in `LanguageBottomNav`; this file only declares the
 * Arabic items.
 */
const items: readonly LanguageNavItem[] = [
  { path: '/learn/ar', label: 'یادگیری', icon: BookOpen },
  { path: '/learn/ar/pronunciation', label: 'تلفظ', icon: Volume2 },
  { path: '/learn/ar/vocabulary', label: 'واژه‌های شاخص', icon: Sparkles },
  { path: '/conversations', label: 'مکالمه', icon: MessageCircle, params: { language: 'ar' } },
  { path: '/learn/ar/library', label: 'درس‌ها', icon: ClipboardList },
  { path: '/learn/ar/review', label: 'مرور', icon: RefreshCw },
];

export function ArabicBottomNav() {
  return <LanguageBottomNav items={items} rootPath="/learn/ar" />;
}
