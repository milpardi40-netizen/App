import { BookOpen, ClipboardList, MessageCircle, RefreshCw, Sparkles, Volume2 } from 'lucide-react-native';
import { LanguageBottomNav, type LanguageNavItem } from '@/components/LanguageBottomNav';

const items: readonly LanguageNavItem[] = [
  { path: '/learn/ru', label: 'یادگیری', icon: BookOpen },
  { path: '/learn/ru/pronunciation', label: 'تلفظ', icon: Volume2 },
  { path: '/learn/ru/vocabulary', label: 'واژه‌های شاخص', icon: Sparkles },
  { path: '/conversations', label: 'مکالمه', icon: MessageCircle, params: { language: 'ru' } },
  { path: '/learn/ru/library', label: 'درس‌ها', icon: ClipboardList },
  { path: '/learn/ru/review', label: 'مرور', icon: RefreshCw },
];

export function RussianBottomNav() {
  return <LanguageBottomNav items={items} rootPath="/learn/ru" />;
}
