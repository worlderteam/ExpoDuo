import { ScrollView, Text, TextInput, View } from 'react-native';

import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native-unistyles';

import { useDraftStore } from '@/features/inbox/store/draftStore';
import { findMessage } from '@/features/inbox/utils/sampleMessages';
import { maxWidth } from '@/shared/theme/tokens';

export type InboxDetailScreenProps = {
  messageId: string;
};

export function InboxDetailScreen({ messageId }: InboxDetailScreenProps) {
  const { t } = useTranslation('inbox');
  const draft = useDraftStore((state) => state.replies[messageId] ?? '');
  const setReply = useDraftStore((state) => state.setReply);

  const message = findMessage(messageId);

  if (!message) {
    return (
      <View style={styles.center}>
        <Text style={styles.muted}>{t('not_found')}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView edges={['left', 'right']} style={styles.root}>
      <ScrollView contentInsetAdjustmentBehavior="automatic" keyboardDismissMode="interactive">
        <View style={styles.content}>
          <Text style={styles.subject}>{message.subject}</Text>
          <Text style={styles.muted}>{t('from', { name: message.from })}</Text>
          <Text style={styles.body}>{message.body}</Text>
          <TextInput
            value={draft}
            placeholder={t('reply_placeholder')}
            accessibilityLabel={t('reply_label')}
            multiline
            style={styles.input}
            onChangeText={(text) => setReply(message.id, text)}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create((theme) => ({
  root: { flex: 1, backgroundColor: theme.colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: {
    width: '100%',
    maxWidth: maxWidth.text,
    alignSelf: 'center',
    padding: theme.space.lg,
    gap: theme.space.sm,
  },
  subject: { ...theme.typography.title, color: theme.colors.text },
  muted: { ...theme.typography.small, color: theme.colors.textMuted },
  body: { ...theme.typography.body, color: theme.colors.text, marginTop: theme.space.md },
  input: {
    ...theme.typography.body,
    minHeight: 120,
    marginTop: theme.space.lg,
    padding: theme.space.md,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    color: theme.colors.text,
    backgroundColor: theme.colors.surfaceMuted,
    textAlignVertical: 'top',
  },
}));
