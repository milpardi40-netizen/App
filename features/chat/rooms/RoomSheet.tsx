import { LocalizedText as Text } from '@/components/LocalizedText';
import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { BarChart3, Handshake, ListChecks, Users, X } from 'lucide-react-native';
import { Colors, Radius, Spacing, Typography } from '@/lib/theme';

/**
 * «برگهٔ اتاق» — everything that is not the conversation itself.
 *
 * Seats and invitations, level negotiation, the lesson list and the report are
 * four tabs of one sheet, so the main screen keeps only rail + ribbon + stage +
 * dock. Nothing was removed; it moved out of the transcript's way.
 */

export type RoomSheetTab = 'room' | 'level' | 'lessons' | 'report';

const TABS: { id: RoomSheetTab; label: string; icon: typeof Users }[] = [
  { id: 'room', label: 'اتاق', icon: Users },
  { id: 'level', label: 'سطح', icon: Handshake },
  { id: 'lessons', label: 'درس‌ها', icon: ListChecks },
  { id: 'report', label: 'گزارش', icon: BarChart3 },
];

export default function RoomSheet({
  visible,
  tab,
  onTab,
  onClose,
  panels,
}: {
  visible: boolean;
  tab: RoomSheetTab;
  onTab: (tab: RoomSheetTab) => void;
  onClose: () => void;
  panels: Record<RoomSheetTab, ReactNode>;
}) {
  return (
    <Modal transparent animationType="slide" visible={visible} onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable accessibilityRole="button" accessibilityLabel="بستن برگهٔ اتاق" style={styles.scrim} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title}>اتاق مکالمه</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="بستن برگهٔ اتاق" style={styles.close} onPress={onClose}>
              <X size={17} color={Colors.neutral[400]} />
            </Pressable>
          </View>
          <View style={styles.tabs}>
            {TABS.map(item => {
              const Icon = item.icon;
              const active = item.id === tab;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityLabel={`تب ${item.label}`}
                  accessibilityState={{ selected: active }}
                  style={[styles.tab, active && styles.tabActive]}
                  onPress={() => onTab(item.id)}
                >
                  <Icon size={13} color={active ? Colors.primary[700] : Colors.neutral[400]} />
                  <Text style={[styles.tabText, active && styles.tabTextActive]}>{item.label}</Text>
                </Pressable>
              );
            })}
          </View>
          <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {panels[tab]}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(17,24,39,0.45)', justifyContent: 'flex-end' },
  scrim: { flex: 1 },
  sheet: { maxHeight: '86%', backgroundColor: '#F8FAFF', borderTopLeftRadius: Radius.xl, borderTopRightRadius: Radius.xl, paddingBottom: Spacing.md },
  handle: { alignSelf: 'center', width: 42, height: 4, borderRadius: 2, backgroundColor: '#D7DCEA', marginTop: 8 },
  header: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.md, paddingTop: Spacing.sm },
  title: { fontFamily: Typography.boldFontFamily, fontSize: Typography.sizes.md, color: '#211A68' },
  close: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E3E7F3', alignItems: 'center', justifyContent: 'center' },
  tabs: { flexDirection: 'row-reverse', gap: 5, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm },
  tab: { flex: 1, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 7, borderRadius: Radius.md, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E3E7F3' },
  tabActive: { backgroundColor: Colors.primary[100], borderColor: Colors.primary[300] },
  tabText: { fontFamily: Typography.fontFamily, fontSize: 10.5, color: '#7C8AA5' },
  tabTextActive: { fontFamily: Typography.boldFontFamily, color: Colors.primary[700] },
  body: { flexGrow: 0 },
  bodyContent: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.lg, gap: Spacing.sm },
});
