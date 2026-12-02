import { LocalizedText as Text } from '@/components/LocalizedText';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Redirect, Slot } from 'expo-router';
import { isLanguageEnabled } from '@/lib/features';
import { Typography } from '@/lib/theme';

export default function IraqiLayout() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!isLanguageEnabled('iq')) return <Redirect href={'/languages' as never} />;
  if (!ready) {
    return (
      <View style={{ flex: 1, backgroundColor: '#FDF3EC', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
        <ActivityIndicator color="#0F766E" />
        <Text style={{ fontFamily: Typography.fontFamily, color: '#9A3412' }}>در حال آماده‌کردن بخش عراقی…</Text>
      </View>
    );
  }
  return <Slot />;
}
