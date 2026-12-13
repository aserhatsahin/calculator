import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AudioMenu, type AudioMenuProps } from './AudioMenu';

function renderMenu(overrides: Partial<AudioMenuProps> = {}) {
  const props: AudioMenuProps = {
    trackTitle: 'Forest Whisper Theme',
    musicEnabled: false,
    keySoundEnabled: true,
    onToggleMusic: vi.fn(),
    onToggleKeySound: vi.fn(),
    ...overrides,
  };
  render(<AudioMenu {...props} />);
  return props;
}

const trigger = () => screen.getByRole('button', { name: 'Audio' });

describe('AudioMenu', () => {
  it('starts closed', () => {
    renderMenu();
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('group', { name: 'Audio settings' })).not.toBeInTheDocument();
  });

  it('opens to show both settings with their state', async () => {
    renderMenu();
    await userEvent.click(trigger());

    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: 'Music' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('button', { name: 'Key sounds' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByText('Forest Whisper Theme')).toBeInTheDocument();
  });

  it('reports each toggle', async () => {
    const props = renderMenu();
    await userEvent.click(trigger());

    await userEvent.click(screen.getByRole('button', { name: 'Music' }));
    await userEvent.click(screen.getByRole('button', { name: 'Key sounds' }));

    expect(props.onToggleMusic).toHaveBeenCalledOnce();
    expect(props.onToggleKeySound).toHaveBeenCalledOnce();
  });

  it('closes on Escape and returns focus to the trigger', async () => {
    renderMenu();
    await userEvent.click(trigger());
    await userEvent.keyboard('{Escape}');

    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    expect(trigger()).toHaveFocus();
  });

  it('closes when pressing outside', async () => {
    renderMenu();
    await userEvent.click(trigger());
    await userEvent.click(document.body);

    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
  });
});
