import { LocalizedText as Text } from '@/components/LocalizedText';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Copy, MoreHorizontal, Pencil, X } from 'lucide-react-native';
import { Colors, Radius, Spacing, Typography } from '@/lib/theme';
import type { DirectMessage } from '@/lib/conversations';
import { formatTime } from '@/lib/format';
import { ChatFileBubble, ChatImageBubble, ChatVideoBubble, ChatVoiceBubble } from './ChatAttachments';

const containsRtlScript = (value: string) => /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(value);

const rtl = StyleSheet.create({
  rtl: { fontFamily: Typography.fontFamily, textAlign: 'right', writingDirection: 'rtl' },
  ltr: { fontFamily: Typography.latinFontFamily, fontWeight: '700', textAlign: 'left', writingDirection: 'ltr' },
});

export type BubbleActions = {
  onCopy: (message: DirectMessage) => void;
  onEdit: (message: DirectMessage) => void;
};

/**
 * One message row. Every type shares the same frame so the copy / edit menu
 * works for text, voice, photos, video, files and stickers. Editing stays
 * limited to the sender's own text message, because the database only lets a
 * sender rewrite a message body.
 */
export function ChatMessageBubble({
  message,
  mine,
  onCopy,
  onEdit,
}: {
  message: DirectMessage;
  mine: boolean;
  onCopy: (message: DirectMessage) => void;
  onEdit: (message: DirectMessage) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const editable = mine && message.type === 'text';
  const sticker = message.type === 'sticker';
  const body = (message.body || '').trim();
  const showText = message.type === 'text' && Boolean(body);

  const copyable = Boolean(body) || Boolean(message.mediaPath);

  return (
    <View style={[styles.row, mine ? styles.rowEnd : styles.rowStart]}>
      <View style={[styles.stack, mine ? styles.stackEnd : styles.stackStart]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={menuOpen ? 'بستن گزینه‌های پیام' : 'گزینه‌های پیام'}
          accessibilityHint="کپی یا ویرایش این پیام"
          delayLongPress={260}
          onLongPress={() => setMenuOpen(open => !open)}
          onPress={() => setMenuOpen(open => !open)}
          style={sticker ? styles.stickerWrap : [styles.bubble, mine ? styles.mine : styles.theirs]}
        >
          {sticker ? (
            <Text style={styles.sticker}>{body}</Text>
          ) : message.type === 'voice' ? (
            <ChatVoiceBubble message={message} mine={mine} />
          ) : message.type === 'image' ? (
            <ChatImageBubble message={message} />
          ) : message.type === 'video' ? (
            <ChatVideoBubble message={message} />
          ) : message.type === 'file' ? (
            <ChatFileBubble message={message} />
          ) : (
            <Text style={[styles.messageText, containsRtlScript(body) ? rtl.rtl : rtl.ltr]}>{body}</Text>
          )}
          <View style={styles.metaRow}>
            <Text style={styles.time}>{formatTime(message.createdAt)}</Text>
            {message.editedAt ? <Text style={styles.edited}>ویرایش‌شده</Text> : null}
          </View>
        </Pressable>

        {menuOpen ? (
          <View style={[styles.menu, mine ? styles.menuEnd : styles.menuStart]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="کپی پیام"
              disabled={!copyable}
              onPress={() => { setMenuOpen(false); onCopy(message); }}
              style={[styles.menuItem, !copyable && styles.menuItemDisabled]}
            >
              <Copy size={14} color={Colors.primary[600]} />
              <Text style={styles.menuText}>کپی</Text>
            </Pressable>
            {editable ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="ویرایش پیام"
                onPress={() => { setMenuOpen(false); onEdit(message); }}
                style={styles.menuItem}
              >
                <Pencil size={14} color={Colors.primary[600]} />
                <Text style={styles.menuText}>ویرایش</Text>
              </Pressable>
            ) : null}
            <Pressable accessibilityRole="button" accessibilityLabel="بستن منوی پیام" onPress={() => setMenuOpen(false)} style={styles.menuItem}>
              <X size={14} color={Colors.neutral[400]} />
              <Text style={[styles.menuText, styles.menuTextMuted]}>بستن</Text>
            </Pressable>
          </View>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="باز کردن منوی پیام"
            onPress={() => setMenuOpen(true)}
            style={[styles.moreButton, mine ? styles.moreEnd : styles.moreStart]}
          >
            <MoreHorizontal size={14} color={Colors.neutral[400]} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { width: '100%' },
  rowEnd: { alignItems: 'flex-end' },
  rowStart: { alignItems: 'flex-start' },
  stack: { maxWidth: '86%', gap: 4 },
  stackEnd: { alignItems: 'flex-end' },
  stackStart: { alignItems: 'flex-start' },
  bubble: { borderRadius: Radius.xl, padding: Spacing.md, borderWidth: 1, gap: 4 },
  mine: { backgroundColor: '#EEF0FF', borderColor: '#DCDFFF', borderBottomRightRadius: 6 },
  theirs: { backgroundColor: '#FFFFFF', borderColor: '#E5E7EF', borderBottomLeftRadius: 6 },
  stickerWrap: { paddingVertical: 4, paddingHorizontal: 2, alignItems: 'center' },
  sticker: { fontSize: 52, lineHeight: 62 },
  messageText: { fontSize: 15, lineHeight: 23, color: '#1F2937' },
  metaRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, marginTop: 2 },
  time: { fontFamily: Typography.fontFamily, fontSize: 9, color: '#6B7280' },
  edited: { fontFamily: Typography.fontFamily, fontSize: 9, color: Colors.primary[600] },
  moreButton: { paddingHorizontal: 4, paddingVertical: 2, opacity: 0.7 },
  moreEnd: { alignSelf: 'flex-end' },
  moreStart: { alignSelf: 'flex-start' },
  menu: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EF',
    borderRadius: Radius.lg,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  menuEnd: { alignSelf: 'flex-end' },
  menuStart: { alignSelf: 'flex-start' },
  menuItem: { flexDirection: 'row-reverse', alignItems: 'center', gap: 4, paddingHorizontal: 6, paddingVertical: 2 },
  menuItemDisabled: { opacity: 0.35 },
  menuText: { fontFamily: Typography.fontFamily, fontSize: 11, color: Colors.primary[600] },
  menuTextMuted: { color: Colors.neutral[400] },
});
