import { BookOpen, ClipboardList, MessageCircle, RefreshCw, Sparkles, Volume2 } from 'lucide-react-native';
import { LanguageBottomNav, type LanguageNavItem } from './LanguageBottomNav';
import type { StarterCourse } from '@/lib/languages/newCourses';
import { isPronunciationLanguage } from '@/lib/languages/pronunciationCourse';

/**
 * The starter-course nav items (German/French/Spanish), shared by the course shell and the unified
 * «واژه‌های شاخص» page. Every starter course now has the single vocabulary destination; a language
 * without pronunciation units has no workshop tab (it would only bounce back to the picker).
 */
export function starterNavItems(id: string, home: string): LanguageNavItem[] {
  const pronunciation = isPronunciationLanguage(id) ? [{ path: `${home}/pronunciation`, label: 'تلفظ', icon: Volume2 }] : [];
  return [
    { path: home, label: 'یادگیری', icon: BookOpen },
    ...pronunciation,
    { path: `${home}/vocabulary`, label: 'واژه‌های شاخص', icon: Sparkles },
    { path: '/conversations', label: 'مکالمه', icon: MessageCircle, params: { language: id } },
    { path: `${home}/library`, label: 'درس‌ها', icon: ClipboardList },
    { path: `${home}/review`, label: 'مرور', icon: RefreshCw },
  ];
}

export function StarterBottomNav({ course }: { course: StarterCourse }) {
  return <LanguageBottomNav rootPath={course.home} items={starterNavItems(course.id, course.home)} />;
}
