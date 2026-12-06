import { LocalizedText as Text } from '@/components/LocalizedText';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Colors, Radius, Spacing, Typography } from '@/lib/theme';
import type { RoomReport } from '@/lib/conversationRoom';
import type { TurnConversationPlan, TurnReport } from '@/lib/turnConversation';
import type { MistakeLedger as Ledger } from '@/lib/mistakeLedger';
import TurnReportCard from './TurnReportCard';
import RoomReportCard from './RoomReportCard';
import MistakeLedger from './MistakeLedger';

/**
 * One report, three tabs — «این درس»، «کل اتاق»، «دفتر خطا».
 *
 * The two shipped report cards are reused verbatim in embedded mode, so their
 * wording and honesty notes are unchanged; only the chrome is unified.
 */

export type ReportTab = 'lesson' | 'room' | 'ledger';

export default function RoomReportTabs({
  roomReport,
  turnReport,
  plan,
  ledger,
  initialTab = 'room',
  onClose,
  onBack,
  onInvite,
  onJump,
}: {
  roomReport: RoomReport;
  turnReport: TurnReport | null;
  plan: TurnConversationPlan | null;
  ledger: Ledger;
  initialTab?: ReportTab;
  onClose: () => void;
  onBack: () => void;
  onInvite?: () => void;
  onJump?: (messageId: string) => void;
}) {
  const [tab, setTab] = useState<ReportTab>(turnReport && plan ? initialTab : 'room');
  const tabs: { id: ReportTab; label: string; available: boolean }[] = [
    { id: 'room', label: 'کل اتاق', available: true },
    { id: 'lesson', label: 'این درس', available: Boolean(turnReport && plan) },
    { id: 'ledger', label: 'دفتر خطا', available: true },
  ];
  return (
    <View style={styles.wrap}>
      <View style={styles.tabs}>
        {tabs.filter(item => item.available).map(item => (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityLabel={`گزارش ${item.label}`}
            accessibilityState={{ selected: tab === item.id }}
            style={[styles.tab, tab === item.id && styles.tabActive]}
            onPress={() => setTab(item.id)}
          >
            <Text style={[styles.tabText, tab === item.id && styles.tabTextActive]}>{item.label}</Text>
          </Pressable>
        ))}
      </View>

      {tab === 'room' ? (
        <RoomReportCard report={roomReport} issues={ledger.entries.map(entry => ({
          ruleId: entry.ruleId,
          titleFa: entry.titleFa,
          detailFa: entry.detailFa,
          severity: entry.severity,
          ...(entry.words[0] ? { word: entry.words[0] } : {}),
          ...(entry.suggestions[0] ? { suggestion: entry.suggestions[0] } : {}),
        }))} onClose={onClose} onBack={onBack} onInvite={onInvite} embedded />
      ) : tab === 'lesson' && turnReport && plan ? (
        <TurnReportCard report={turnReport} plan={plan} onClose={onClose} onBack={onBack} embedded />
      ) : (
        <MistakeLedger ledger={ledger} onJump={onJump} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: Spacing.sm },
  tabs: { flexDirection: 'row-reverse', gap: 5 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 7, borderRadius: Radius.md, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E3E7F3' },
  tabActive: { backgroundColor: Colors.primary[500], borderColor: Colors.primary[600] },
  tabText: { fontFamily: Typography.fontFamily, fontSize: 11, color: '#7C8AA5' },
  tabTextActive: { fontFamily: Typography.boldFontFamily, color: '#FFFFFF' },
});
