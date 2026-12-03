import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { DuoSheet, useDuoInsets, useDuoLayout, useDuoPosture } from '@worlder/duo';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native-unistyles';

import { maxWidth } from '@/shared/theme/tokens';

// Live readout of what the Duo package sees, for checking each mode in Device Hub.
export function DuoSettingsScreen() {
  const { t } = useTranslation('duoSettings');
  const layout = useDuoLayout();
  const insets = useDuoInsets();
  const posture = useDuoPosture();
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [nickname, setNickname] = useState('');

  const rows: [string, string][] = [
    [t('width_tier'), layout.widthTier],
    [t('height_tier'), layout.heightTier],
    [t('two_panes'), layout.isTwoPane ? t('yes') : t('no')],
    [t('orientation'), layout.orientation],
    [t('window'), `${Math.round(layout.width)} x ${Math.round(layout.height)} pt`],
    [t('content_width'), `${Math.round(layout.contentWidth)} pt`],
    [t('insets'), `${insets.top} ${insets.right} ${insets.bottom} ${insets.left}`],
    [t('font_scale'), layout.fontScale.toFixed(2)],
    [t('posture'), posture.supported ? posture.posture : t('not_supported')],
    [t('nickname'), nickname || '-'],
  ];

  return (
    <SafeAreaView edges={['left', 'right']} style={styles.root}>
      <ScrollView contentInsetAdjustmentBehavior="automatic">
        <View style={styles.content}>
          <Text style={styles.heading}>{t('layout')}</Text>
          <View style={styles.card}>
            {rows.map(([label, value]) => (
              <View key={label} style={styles.infoRow}>
                <Text style={styles.label}>{label}</Text>
                <Text numberOfLines={1} style={styles.value}>
                  {value}
                </Text>
              </View>
            ))}
          </View>

          <Pressable
            accessibilityRole="button"
            style={styles.button}
            onPress={() => setIsSheetOpen(true)}
          >
            <Text style={styles.buttonText}>{t('open_sheet')}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            style={styles.button}
            onPress={() => router.push('/settings/orientation')}
          >
            <Text style={styles.buttonText}>{t('orientation_demo')}</Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* The sheet's data lives in this screen: the sheet changes shape on a fold. */}
      <DuoSheet visible={isSheetOpen} onClose={() => setIsSheetOpen(false)}>
        <Text style={styles.heading}>{t('nickname')}</Text>
        <TextInput
          value={nickname}
          placeholder={t('nickname_placeholder')}
          accessibilityLabel={t('nickname')}
          style={styles.input}
          onChangeText={setNickname}
        />
        <Pressable
          accessibilityRole="button"
          style={styles.button}
          onPress={() => setIsSheetOpen(false)}
        >
          <Text style={styles.buttonText}>{t('done')}</Text>
        </Pressable>
      </DuoSheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create((theme) => ({
  root: { flex: 1, backgroundColor: theme.colors.background },
  content: {
    width: '100%',
    maxWidth: maxWidth.form,
    alignSelf: 'center',
    padding: theme.space.md,
    gap: theme.space.md,
  },
  heading: { ...theme.typography.heading, color: theme.colors.text },
  card: {
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
    paddingVertical: theme.space.sm,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: theme.space.md,
    paddingHorizontal: theme.space.md,
    paddingVertical: theme.space.sm,
  },
  label: { ...theme.typography.label, color: theme.colors.textMuted, flexShrink: 0 },
  value: {
    ...theme.typography.labelStrong,
    flexShrink: 1,
    color: theme.colors.text,
    textAlign: 'right',
  },
  button: {
    minHeight: theme.controlHeight.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
  },
  buttonText: { ...theme.typography.bodyStrong, color: theme.colors.onPrimary },
  input: {
    ...theme.typography.body,
    marginVertical: theme.space.md,
    padding: theme.space.md,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    color: theme.colors.text,
  },
}));
