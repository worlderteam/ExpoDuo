import { Spinner } from './Spinner';
import { Stack } from './Stack';

export function LoadingState() {
  return (
    <Stack isFlex align="center" justify="center" padding="xl">
      <Spinner size="large" />
    </Stack>
  );
}
