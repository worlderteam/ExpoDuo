import { Alert } from 'react-native';

import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';

import { InboxComposeScreen } from './InboxComposeScreen';

jest.mock('expo-router', () => ({ router: { back: jest.fn() } }));
jest.mock('@worlder/duo', () => ({
  useDuoInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

describe('InboxComposeScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('disables Send until there is a recipient and a message', async () => {
    await render(<InboxComposeScreen />);
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();

    await fireEvent.changeText(screen.getByLabelText('Recipient'), 'a@example.com');
    await fireEvent.changeText(screen.getByLabelText('Message body'), 'Hello');

    expect(screen.getByRole('button', { name: 'Send' })).toBeEnabled();
  });

  it('closes after sending', async () => {
    await render(<InboxComposeScreen />);
    await fireEvent.changeText(screen.getByLabelText('Recipient'), 'a@example.com');
    await fireEvent.changeText(screen.getByLabelText('Message body'), 'Hello');
    await fireEvent.press(screen.getByRole('button', { name: 'Send' }));

    await waitFor(() => expect(router.back).toHaveBeenCalledTimes(1));
  });

  it('closes immediately when the form is empty', async () => {
    await render(<InboxComposeScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Cancel' }));

    expect(router.back).toHaveBeenCalledTimes(1);
  });

  it('asks before discarding a draft', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(jest.fn());
    await render(<InboxComposeScreen />);
    await fireEvent.changeText(screen.getByLabelText('Recipient'), 'a');
    await fireEvent.press(screen.getByRole('button', { name: 'Cancel' }));

    expect(alert).toHaveBeenCalled();
    expect(router.back).not.toHaveBeenCalled();
  });
});
