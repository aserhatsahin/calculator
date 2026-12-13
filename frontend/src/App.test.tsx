import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';
import { apiMock, http, HttpResponse, problemResponse } from './test/apiMock';

async function click(...names: string[]) {
  for (const name of names) {
    await userEvent.click(screen.getByRole('button', { name }));
  }
}

/**
 * End-to-end in the browser environment: the real App, API client and HTTP
 * client, with MSW answering in place of the Go API.
 */
describe('App', () => {
  it('has a page heading and the calculator', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Calculator' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Calculator' })).toBeInTheDocument();
  });

  it('shows a result computed by the API', async () => {
    let body = '';
    apiMock.use(
      http.post('/api/v1/operations/divide', async ({ request }) => {
        body = await request.text();
        return HttpResponse.text(
          '{"operation":"divide","operands":[1,3],"result":0.3333333333333333333333333333333333}',
        );
      }),
    );
    render(<App />);

    await click('1', 'Divide', '3', 'Equals');

    expect(await screen.findByText('0.3333333333333333')).toBeInTheDocument();
    expect(body).toBe('{"operands":[1,3]}');
  });

  it('explains a calculation error', async () => {
    apiMock.use(
      http.post('/api/v1/operations/divide', () =>
        problemResponse(422, 'division_by_zero', 'division by zero: cannot divide by zero'),
      ),
    );
    render(<App />);

    await click('5', 'Divide', '0', 'Equals');

    expect(await screen.findByRole('alert')).toHaveTextContent("Can't divide by zero");
  });

  it('explains that the server cannot be reached', async () => {
    apiMock.use(http.post('/api/v1/operations/sqrt', () => HttpResponse.error()));
    render(<App />);

    await click('9', 'Square root');

    expect(await screen.findByRole('alert')).toHaveTextContent("Can't reach the server");
  });

  it('plays only intentional calculator keys when sound is enabled', async () => {
    let volume = 1;
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function (
      this: HTMLMediaElement,
    ) {
      volume = this.volume;
      return Promise.resolve();
    });
    const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    const { unmount } = render(<App />);

    try {
      await click('1');
      expect(play).not.toHaveBeenCalled();

      await click('Audio');
      const sound = screen.getByRole('button', { name: 'Key sounds' });
      expect(sound).toHaveAttribute('aria-pressed', 'false');
      await click('Key sounds', 'Pause motion');
      await userEvent.click(screen.getByRole('radio', { name: 'Night' }));
      expect(sound).toHaveAttribute('aria-pressed', 'true');
      expect(play).not.toHaveBeenCalled();

      await click('2');
      await userEvent.keyboard('3');
      fireEvent.keyDown(window, { key: '3', repeat: true });
      expect(screen.getByRole('status')).toHaveTextContent(/^1,233$/);
      expect(play).toHaveBeenCalledTimes(2);
      expect(volume).toBeLessThan(0.3);

      await click('Audio', 'Key sounds', '4');
      expect(pause).toHaveBeenCalledOnce();
      expect(play).toHaveBeenCalledTimes(2);
      expect(screen.getByRole('status')).toHaveTextContent(/^12,334$/);
    } finally {
      unmount();
      play.mockRestore();
      pause.mockRestore();
    }
  });

  it('loops the selected scene music independently of the key sound', async () => {
    const played: { source: string; loop: boolean; volume: number }[] = [];
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function (
      this: HTMLMediaElement,
    ) {
      played.push({ source: this.src, loop: this.loop, volume: this.volume });
      return Promise.resolve();
    });
    const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    const { unmount } = render(<App />);

    try {
      await userEvent.click(screen.getByRole('radio', { name: 'Day' }));
      await click('Audio');
      const music = screen.getByRole('button', { name: 'Music' });
      expect(music).toHaveAccessibleDescription('The Old Tower Inn');
      expect(music).toHaveAttribute('aria-pressed', 'false');
      expect(play).not.toHaveBeenCalled();

      await click('Music');
      expect(played[0]?.source).toContain('the-old-tower-inn.mp3');
      expect(played[0]?.loop).toBe(true);
      expect(played[0]?.volume).toBeLessThan(0.5);
      expect(screen.getByRole('button', { name: 'Key sounds' })).toHaveAttribute(
        'aria-pressed',
        'false',
      );

      await click('2');
      expect(played).toHaveLength(1);
      await userEvent.click(screen.getByRole('radio', { name: 'Night' }));
      expect(played[1]?.source).toContain('forest-whisper-theme.mp3');
      expect(played[1]?.loop).toBe(true);

      await click('Audio');
      expect(music).toHaveAccessibleDescription('Forest Whisper Theme');
      expect(music).toHaveAttribute('aria-pressed', 'true');
      await click('Key sounds', 'Music', '3');
      expect(pause).toHaveBeenCalledOnce();
      expect(played[2]?.source).toContain('block-key-tap.wav');
      expect(played[2]?.loop).toBe(false);
      expect(screen.getByRole('status')).toHaveTextContent(/^23$/);
    } finally {
      unmount();
      play.mockRestore();
      pause.mockRestore();
    }
  });

  it('closes audio settings on Escape without clearing the calculator', async () => {
    render(<App />);

    await click('7', 'Audio');
    screen.getByRole('button', { name: 'Music' }).focus();
    await userEvent.keyboard('{Escape}');

    expect(screen.getByRole('button', { name: 'Audio' })).toHaveFocus();
    expect(screen.queryByRole('group', { name: 'Audio settings' })).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(/^7$/);
  });
});
