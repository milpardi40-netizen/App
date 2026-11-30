import { BookOpen, ClipboardList, MessageCircle, RefreshCw, Sparkles, Volume2 } from 'lucide-react-native';
import { LanguageBottomNav } from './LanguageBottomNav';
import type { StarterCourse } from '@/lib/languages/newCourses';
import { isPronunciationLanguage } from '@/lib/languages/pronunciationCourse';
export function StarterBottomNav({course}: {course: StarterCourse}) {
  // German carries the same «واژه‌ها» lab as Russian; French and Spanish keep their lesson flow only.
  const words = course.id === 'de' ? [{path:`${course.home}/vocabulary`,label:'واژه‌ها',icon:Sparkles}] : [];
  // A language without pronunciation units has no workshop — don't show a tab that bounces to the picker.
  const pronunciation = isPronunciationLanguage(course.id) ? [{path:`${course.home}/pronunciation`,label:'تلفظ',icon:Volume2}] : [];
  return <LanguageBottomNav rootPath={course.home} items={[
    {path:course.home,label:'یادگیری',icon:BookOpen},
    ...pronunciation,
    ...words,
    {path:'/conversations',label:'مکالمه',icon:MessageCircle,params:{language:course.id}},
    {path:`${course.home}/library`,label:'درس‌ها',icon:ClipboardList},
    {path:`${course.home}/review`,label:'مرور',icon:RefreshCw},
  ]} />;
}
