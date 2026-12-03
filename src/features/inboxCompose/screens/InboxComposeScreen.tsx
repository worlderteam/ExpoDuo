import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useDuoInsets } from '@worlder/duo';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native-unistyles';

import { maxWidth } from '@/shared/theme/tokens';

// Full-window screen (fullScreenModal): covers both Duo panes. Insets stay on their
// physical side, the form is capped at 560 pt, and actions sit away from the fold.
export function InboxComposeScreen() {
  const { t } = useTranslation('inboxCompose');
  const insets = useDuoInsets();
  const [to, setTo] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [isSending, setIsSending] = useState(false);

  const isDirty = to.length > 0 || subject.length > 0 || body.length > 0;
  const canSend = to.trim().length > 0 && body.trim().length > 0 && !isSending;

  function close() {
    if (!isDirty) {
      router.back();
      return;
    }
    Alert.alert(t('discard_title'), t('discard_body'), [
      { text: t('keep_editing'), style: 'cancel' },
      { text: t('discard'), style: 'destructive', onPress: () => router.back() },
    ]);
  }

  async function send() {
    if (!canSend) return;
    setIsSending(true);
    try {
      await new Promise<void>((resolve) => setTimeout(resolve, 500));
      router.back();
    } catch {
      Alert.alert(t('send_failed_title'), t('send_failed_body'));
    } finally {
      setIsSending(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.flex}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent(insets.left, insets.right)}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.form}>
          <Text style={styles.label}>{t('to')}</Text>
          <TextInput
            value={to}
            placeholder={t('to_placeholder')}
            accessibilityLabel={t('recipient')}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            textContentType="emailAddress"
            returnKeyType="next"
            style={styles.input}
            onChangeText={setTo}
          />

          <Text style={styles.label}>{t('subject')}</Text>
          <TextInput
            value={subject}
            placeholder={t('subject')}
            accessibilityLabel={t('subject')}
            returnKeyType="next"
            style={styles.input}
            onChangeText={setSubject}
          />

          <Text style={styles.label}>{t('message')}</Text>
          <TextInput
            value={body}
            placeholder={t('message_placeholder')}
            accessibilityLabel={t('message_body')}
            multiline
            textAlignVertical="top"
            style={[styles.input, styles.body]}
            onChangeText={setBody}
          />
        </View>
      </ScrollView>

      <View style={styles.actionBar(insets.left, insets.right, insets.bottom)}>
        <View style={[styles.form, styles.actionRow]}>
          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.button,
              styles.secondary,
              pressed ? styles.pressed : null,
            ]}
            onPress={close}
          >
            <Text style={styles.secondaryText}>{t('cancel')}</Text>
          </Pressable>

          <Pressable
            disabled={!canSend}
            accessibilityRole="button"
            accessibilityState={{ disabled: !canSend, busy: isSending }}
            style={({ pressed }) => [
              styles.button,
              styles.primary,
              canSend ? null : styles.disabled,
              pressed ? styles.pressed : null,
            ]}
            onPress={send}
          >
            <Text style={styles.primaryText}>{isSending ? t('sending') : t('send')}</Text>
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create((theme) => ({
  flex: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: (insetLeft: number, insetRight: number) => ({
    paddingTop: theme.space.md,
    paddingBottom: theme.space.lg,
    paddingLeft: insetLeft + theme.space.md,
    paddingRight: insetRight + theme.space.md,
    alignItems: 'center',
  }),
  form: {
    width: '100%',
    maxWidth: maxWidth.form,
  },
  label: {
    ...theme.typography.caption,
    color: theme.colors.textMuted,
    marginTop: theme.space.md,
    marginBottom: theme.space.xs,
  },
  input: {
    ...theme.typography.body,
    paddingHorizontal: theme.space.sm,
    paddingVertical: theme.space.sm,
    borderRadius: theme.radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    color: theme.colors.text,
  },
  body: {
    minHeight: 200,
  },
  actionBar: (insetLeft: number, insetRight: number, insetBottom: number) => ({
    paddingTop: theme.space.sm,
    paddingLeft: insetLeft + theme.space.md,
    paddingRight: insetRight + theme.space.md,
    paddingBottom: Math.max(insetBottom, theme.space.sm),
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.surfaceMuted,
  }),
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: theme.space.sm,
  },
  button: {
    minHeight: theme.controlHeight.md,
    minWidth: 96,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: theme.colors.primary },
  primaryText: { ...theme.typography.bodyStrong, color: theme.colors.onPrimary },
  secondary: { backgroundColor: 'transparent' },
  secondaryText: { ...theme.typography.body, color: theme.colors.primary },
  disabled: { opacity: theme.opacity.disabled },
  pressed: { opacity: theme.opacity.pressed },
}));
