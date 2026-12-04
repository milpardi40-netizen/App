import { LocalizedText as Text } from '@/components/LocalizedText';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, View } from 'react-native';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useVideoPlayer, VideoView } from 'expo-video';
import { FileText, Pause, Play, Download, TriangleAlert } from 'lucide-react-native';
import { Colors, Radius, Spacing, Typography } from '@/lib/theme';
import type { DirectMessage } from '@/lib/conversations';
import { fileNameOf, formatDuration, formatFileSize, openMediaExternally, resolveMessageUrl, voiceLength } from './chatMedia';

const DARK_TEXT = '#1F2937';
const MUTED = '#64748B';

/** Resolves the private signed URL once per bubble and reports failures inline. */
function useMediaUrl(message: DirectMessage) {
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    setUrl(null);
    setFailed(false);
    resolveMessageUrl(message)
      .then(next => { if (active) setUrl(next); })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [message.id, message.mediaPath, message.type]);
  return { url, failed };
}

export function ChatVoiceBubble({ message, mine }: { message: DirectMessage; mine: boolean }) {
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const loadedFor = useRef<string | null>(null);
  // The player is a native shared object released on unmount; a signed URL that resolves
  // after the bubble is gone must not touch it.
  const aliveRef = useRef(true);
  useEffect(() => {
    aliveRef.current = true;
    return () => { aliveRef.current = false; };
  }, []);
  const length = voiceLength(message);

  const toggle = async () => {
    if (failed) return;
    try {
      if (!url) {
        setLoading(true);
        const next = await resolveMessageUrl(message);
        if (!aliveRef.current) return;
        if (loadedFor.current && loadedFor.current !== next) forgetLoaded(player);
        player.replace(next);
        loadedFor.current = next;
        setUrl(next);
        setLoading(false);
      }
      if (status.playing) player.pause();
      else player.play();
    } catch {
      if (!aliveRef.current) return;
      setLoading(false);
      setFailed(true);
    }
  };

  const played = Math.max(0, status.currentTime || 0);
  const total = status.duration && status.duration > 0 ? status.duration : length;
  const progress = total > 0 ? Math.min(1, played / total) : 0;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={status.playing ? 'توقف پیام صوتی' : 'پخش پیام صوتی'}
      onPress={() => void toggle()}
      style={[styles.voiceRow, mine ? styles.voiceRowMine : null]}
    >
      <View style={styles.voiceButton}>
        {loading ? <ActivityIndicator size="small" color="#FFFFFF" /> : status.playing ? <Pause size={16} color="#FFFFFF" /> : <Play size={16} color="#FFFFFF" />}
      </View>
      <View style={styles.voiceTrack}>
        <View style={[styles.voiceFill, { width: `${Math.round(progress * 100)}%` }]} />
      </View>
      <Text style={styles.voiceTime}>
        {failed ? 'صوت باز نشد' : formatDuration(status.playing || played > 0 ? played : total)}
      </Text>
    </Pressable>
  );
}

function forgetLoaded(player: ReturnType<typeof useAudioPlayer>) {
  try {
    player.pause();
  } catch {
    /* the player may already be released */
  }
}

export function ChatImageBubble({ message }: { message: DirectMessage }) {
  const { url, failed } = useMediaUrl(message);
  const [ratio, setRatio] = useState(0.75);
  const caption = message.body && !message.body.startsWith('📷') ? message.body : '';

  if (failed) return <MediaError label="عکس باز نشد" />;
  if (!url) return <MediaSpinner label="در حال دریافت عکس…" />;

  return (
    <View style={styles.mediaWrap}>
      <Pressable accessibilityRole="imagebutton" accessibilityLabel="بزرگ‌کردن عکس" onPress={() => void openMediaExternally(url)}>
        <Image
          source={{ uri: url }}
          style={[styles.image, { aspectRatio: 1 / ratio }]}
          resizeMode="cover"
          onLoad={event => {
            const source = event?.nativeEvent?.source;
            if (source?.width && source?.height) setRatio(Math.min(1.4, Math.max(0.6, source.height / source.width)));
          }}
          accessibilityLabel="عکس پیام"
        />
      </Pressable>
      {caption ? <Text style={styles.mediaCaption}>{caption}</Text> : null}
    </View>
  );
}

function VideoSurface({ url }: { url: string }) {
  const player = useVideoPlayer(url, instance => {
    instance.loop = false;
  });
  return <VideoView player={player} style={styles.video} nativeControls contentFit="contain" accessibilityLabel="ویدیو پیام" />;
}

export function ChatVideoBubble({ message }: { message: DirectMessage }) {
  const { url, failed } = useMediaUrl(message);
  if (failed) return <MediaError label="ویدیو باز نشد" />;
  if (!url) return <MediaSpinner label="در حال دریافت ویدیو…" />;
  return (
    <View style={styles.mediaWrap}>
      <VideoSurface url={url} />
      <Pressable accessibilityRole="button" accessibilityLabel="باز کردن ویدیو در پخش‌کنندهٔ دستگاه" onPress={() => void openMediaExternally(url)} style={styles.mediaAction}>
        <Download size={13} color={MUTED} />
        <Text style={styles.mediaActionText}>باز کردن بیرونی</Text>
      </Pressable>
    </View>
  );
}

export function ChatFileBubble({ message }: { message: DirectMessage }) {
  const { url, failed } = useMediaUrl(message);
  const size = formatFileSize(message.mediaSize);
  return (
    <View style={styles.fileRow}>
      <View style={styles.fileIcon}><FileText size={18} color={Colors.primary[600]} /></View>
      <View style={styles.fileText}>
        <Text numberOfLines={1} style={styles.fileName}>{fileNameOf(message)}</Text>
        <Text style={styles.fileMeta}>{failed ? 'فایل باز نشد' : size || 'فایل پیوست'}</Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`باز کردن فایل ${fileNameOf(message)}`}
        disabled={!url}
        onPress={() => { if (url) void openMediaExternally(url); }}
        style={[styles.fileOpen, !url && styles.disabled]}
      >
        {url ? <Download size={15} color="#FFFFFF" /> : <ActivityIndicator size="small" color="#FFFFFF" />}
      </Pressable>
    </View>
  );
}

function MediaSpinner({ label }: { label: string }) {
  return (
    <View style={styles.mediaPending}>
      <ActivityIndicator size="small" color={Colors.primary[500]} />
      <Text style={styles.mediaPendingText}>{label}</Text>
    </View>
  );
}

function MediaError({ label }: { label: string }) {
  return (
    <View style={styles.mediaPending}>
      <TriangleAlert size={15} color={Colors.error[300]} />
      <Text style={[styles.mediaPendingText, styles.mediaErrorText]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  mediaWrap: { maxWidth: 240, gap: 6 },
  image: { width: 240, maxWidth: 240, borderRadius: Radius.lg, backgroundColor: '#EEF1F8' },
  video: { width: 240, height: 150, borderRadius: Radius.lg, backgroundColor: '#0F172A' },
  mediaCaption: { fontFamily: Typography.fontFamily, fontSize: 13, color: DARK_TEXT, textAlign: 'right' },
  mediaAction: { flexDirection: 'row-reverse', alignItems: 'center', gap: 4, alignSelf: 'flex-start' },
  mediaActionText: { fontFamily: Typography.fontFamily, fontSize: 10, color: MUTED },
  mediaPending: { flexDirection: 'row-reverse', alignItems: 'center', gap: 6, paddingVertical: 6 },
  mediaPendingText: { fontFamily: Typography.fontFamily, fontSize: 11, color: MUTED },
  mediaErrorText: { color: Colors.error[300] },
  voiceRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.sm, minWidth: 180 },
  voiceRowMine: { minWidth: 190 },
  voiceButton: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.primary[500], alignItems: 'center', justifyContent: 'center' },
  voiceTrack: { flex: 1, height: 4, borderRadius: 2, backgroundColor: '#CBD5E1', overflow: 'hidden' },
  voiceFill: { height: 4, borderRadius: 2, backgroundColor: Colors.primary[500] },
  voiceTime: { fontFamily: Typography.fontFamily, fontSize: 11, color: MUTED, minWidth: 46, textAlign: 'left' },
  fileRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.sm, minWidth: 210 },
  fileIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: Colors.primary[500] + '18', alignItems: 'center', justifyContent: 'center' },
  fileText: { flex: 1, gap: 2 },
  fileName: { fontFamily: Typography.fontFamily, fontSize: 13, color: DARK_TEXT, textAlign: 'right' },
  fileMeta: { fontFamily: Typography.fontFamily, fontSize: 10, color: MUTED, textAlign: 'right' },
  fileOpen: { width: 34, height: 34, borderRadius: 17, backgroundColor: Colors.primary[500], alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.4 },
});
