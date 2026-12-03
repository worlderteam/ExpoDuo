import { DuoStack } from '@worlder/duo-router';
import { useTranslation } from 'react-i18next';

// Folded: a normal stack. Unfolded: index.tsx on the left, [id].tsx on the right.
export default function InboxLayout() {
  const { t } = useTranslation('inbox');

  return (
    <DuoStack>
      <DuoStack.Screen name="index" options={{ title: t('title') }} />
      <DuoStack.Screen name="[id]" options={{ title: t('message_title') }} />
    </DuoStack>
  );
}
