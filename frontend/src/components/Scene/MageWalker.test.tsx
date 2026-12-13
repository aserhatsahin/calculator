import { render, screen } from '@testing-library/react';
import { MageWalker } from './MageWalker';

function renderInSvg(paused: boolean) {
  return render(
    <svg>
      <MageWalker paused={paused} />
    </svg>,
  );
}

describe('MageWalker', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('places the mage at the start of the path', () => {
    renderInSvg(true);
    const mage = screen.getByTestId('mage');
    expect(mage.getAttribute('transform')).toMatch(/^translate\(395\.0 990\.0\)/);
    expect(mage.querySelector('image')?.getAttribute('href')).toContain('mage-walk-01');
  });

  it('does not animate while paused', () => {
    const frame = vi.spyOn(window, 'requestAnimationFrame');
    renderInSvg(true);
    expect(frame).not.toHaveBeenCalled();
  });

  it('animates while not paused and stops on unmount', () => {
    const frame = vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(7);
    const cancel = vi.spyOn(window, 'cancelAnimationFrame');

    const { unmount } = renderInSvg(false);
    expect(frame).toHaveBeenCalled();

    unmount();
    expect(cancel).toHaveBeenCalledWith(7);
  });
});
