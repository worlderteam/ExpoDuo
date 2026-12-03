import { useLayoutEffect } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';

import { useDuoLayout } from '@worlder/duo';
import { useShowDetail } from '@worlder/duo-router';
import { router, useNavigation } from 'expo-router';
import { useNavigationState } from 'expo-router/react-navigation';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native-unistyles';

import { MESSAGES } from '@/features/inbox/utils/sampleMessages';

import type { Message } from '@/features/inbox/utils/sampleMessages';
import type { NavigationState } from 'expo-router/react-navigation';

// The open message is navigation state, so the selection survives a fold.
function selectOpenMessageId(state: NavigationState | undefined): string | undefined {
  const route = state?.routes[state.index];
  if (route?.name !== '[id]') return undefined;
  const params = route.params;
  return params && 'id' in params && typeof params.id === 'string' ? params.id : undefined;
}

export function InboxListScreen() {
  const navigation = useNavigation();
  const { t } = useTranslation('inbox');
  const { isTwoPane } = useDuoLayout();
  const showDetail = useShowDetail();
  const openMessageId = useNavigationState(selectOpenMessageId);

  useLayoutEffect(
    function setHeaderActions() {
      navigation.setOptions({
        unstable_headerRightItems: () => [
          {
            type: 'button',
            label: t('new_message'),
            icon: { type: 'sfSymbol', name: 'square.and.pencil' },
            onPress: () => router.push('/inboxCompose'),
          },
        ],
      });
    },
    [navigation, t],
  );

  function renderMessage({ item }: { item: Message }) {
    const isSelected = isTwoPane && item.id === openMessageId;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: isSelected }}
        style={[styles.row, isSelected ? styles.rowSelected : null]}
        onPress={() => showDetail('[id]', { id: item.id })}
      >
        <Text style={styles.from}>{item.from}</Text>
        <Text style={styles.subject}>{item.subject}</Text>
        <Text numberOfLines={1} style={styles.preview}>
          {item.preview}
        </Text>
      </Pressable>
    );
  }

  return (
    <SafeAreaView edges={['left', 'right']} style={styles.root}>
      <FlatList
        data={MESSAGES}
        extraData={openMessageId}
        contentInsetAdjustmentBehavior="automatic"
        ItemSeparatorComponent={Separator}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
      />
    </SafeAreaView>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create((theme) => ({
  root: { flex: 1, backgroundColor: theme.colors.background },
  row: { paddingHorizontal: theme.space.md, paddingVertical: theme.space.md },
  rowSelected: { backgroundColor: theme.colors.primarySoft },
  from: { ...theme.typography.labelStrong, color: theme.colors.text },
  subject: { ...theme.typography.label, color: theme.colors.text, marginTop: theme.space.xs },
  preview: { ...theme.typography.small, color: theme.colors.textMuted, marginTop: theme.space.xs },
  separator: { height: 1, backgroundColor: theme.colors.border, marginStart: theme.space.md },
}));
