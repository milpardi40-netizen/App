import { LocalizedText as Text } from '@/components/LocalizedText';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { usePathname, useRouter } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
import { Radius, Typography } from '@/lib/theme';
import { EnglishPalette as Palette } from '@/components/EnglishSupplementTask';
import { getChatUnreadCount, subscribeToChatUnreadCount } from '@/lib/chatNotificationState';

/**
 * Bottom navigation shell shared by every course.
 *
 * The per-language nav files were near-identical apart from the route prefix
 * and the items, so the shell lives here; each course passes its own items.
 * A chat-unread badge is shown on the «/conversations» item (and only there),
 * exactly as the former English and Arabic copies did.
 */
export interface LanguageNavItem {
  path: string;
  label: string;
  icon: LucideIcon;
  params?: Record<string, string>;
}

export function LanguageBottomNav({ items, rootPath }: {
  items: readonly LanguageNavItem[];
  /** The course home path; only this route must match exactly to be "active". */
  rootPath: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [chatUnreadCount, setChatUnreadCount] = useState(getChatUnreadCount());
  useEffect(() => subscribeToChatUnreadCount(setChatUnreadCount), []);

  return (
    <View style={styles.shell}>
      {items.map(item => {
        const active = item.path === rootPath ? pathname === rootPath : pathname.startsWith(item.path);
        const Icon = item.icon;
        const open = () => {
          if (item.params) router.replace({ pathname: item.path, params: item.params } as never);
          else router.replace(item.path as never);
        };
        return (
          <Pressable key={item.path} accessibilityRole="button" accessibilityState={{ selected: active }} style={styles.item} onPress={open}>
            <View style={[styles.iconWrap, active && styles.iconWrapActive]}>
              <Icon size={19} color={active ? Palette.primary : Palette.muted} strokeWidth={active ? 2.4 : 2} />
              {item.path === '/conversations' && chatUnreadCount > 0 && (
                <View accessibilityLabel={`${chatUnreadCount} پیام خوانده‌نشده`} style={styles.badge}>
                  <Text style={styles.badgeText}>{chatUnreadCount > 9 ? '۹+' : chatUnreadCount.toLocaleString('fa-IR')}</Text>
                </View>
              )}
            </View>
            <Text style={[styles.label, active && styles.labelActive]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** RTL navigation bar: the first item is rendered on the right. */
const styles = StyleSheet.create({
  shell: { minHeight: 72, marginHorizontal: 12, marginBottom: 10, paddingTop: 9, paddingBottom: 11, paddingHorizontal: 12, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-around', backgroundColor: Palette.surface, borderWidth: 1, borderColor: Palette.border, borderRadius: 26, shadowColor: '#211A68', shadowOpacity: 0.14, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 5 },
  item: { flex: 1, minWidth: 0, alignItems: 'center', gap: 2 },
  iconWrap: { width: 42, height: 32, borderRadius: Radius.full, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  badge: { position: 'absolute', top: -4, right: 1, minWidth: 16, height: 16, paddingHorizontal: 3, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: '#D63F52', borderWidth: 1, borderColor: Palette.surface },
  badgeText: { fontFamily: Typography.boldFontFamily, fontSize: 8, lineHeight: 11, color: '#FFFFFF', textAlign: 'center', writingDirection: 'ltr' },
  iconWrapActive: { backgroundColor: Palette.primarySoft },
  label: { fontFamily: Typography.fontFamily, fontSize: 12, color: Palette.muted },
  labelActive: { color: Palette.primaryDark, fontWeight: Typography.weights.bold },
});
