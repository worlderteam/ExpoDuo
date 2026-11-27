import { fireEvent, render, screen } from '@testing-library/react-native';

import { Button } from './Button';

describe('Button', () => {
  it('calls onPress', async () => {
    const onPress = jest.fn();
    await render(<Button label="Save" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('labels icon-only buttons for screen readers', async () => {
    await render(<Button leadingIcon="bell" accessibilityLabel="Notifications" />);
    expect(screen.getByRole('button', { name: 'Notifications' })).toBeOnTheScreen();
  });

  it('ignores presses while disabled or loading', async () => {
    const onPress = jest.fn();
    await render(
      <>
        <Button label="Disabled" isDisabled onPress={onPress} />
        <Button label="Loading" isLoading onPress={onPress} />
      </>,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Disabled' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Loading' }));
    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Loading', busy: true })).toBeOnTheScreen();
  });

  it('accepts a custom color and every variant', async () => {
    await render(
      <>
        <Button label="Solid" color="#E91E63" />
        <Button label="Soft" variant="soft" color="success" />
        <Button label="Outline" variant="outline" tone="danger" />
        <Button label="Ghost" variant="ghost" tone="neutral" />
      </>,
    );
    expect(screen.getAllByRole('button')).toHaveLength(4);
  });
});
