import { render, screen } from '@testing-library/react';
import { Scene } from './Scene';

describe('Scene', () => {
  it('is decorative and hidden from assistive technology', () => {
    const { container } = render(<Scene theme="day" paused={false} />);
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('img')).toHaveAttribute('alt', '');
  });

  it('shows the landscape for the theme', () => {
    const { container, rerender } = render(<Scene theme="day" paused={false} />);
    expect(container.querySelector('img')?.getAttribute('src')).toContain('landscape-day');

    rerender(<Scene theme="night" paused={false} />);
    expect(container.querySelector('img')?.getAttribute('src')).toContain('landscape-night');
  });

  it('draws the mage and both supplied clouds', () => {
    render(<Scene theme="day" paused />);
    expect(screen.getByTestId('mage')).toBeInTheDocument();
    const clouds = screen.getByTestId('clouds').querySelectorAll('image');
    expect(clouds).toHaveLength(2);
    expect(clouds[0]?.getAttribute('href')).toContain('cloud-wide');
    expect(clouds[1]?.getAttribute('href')).toContain('cloud-wisp');
  });

  it('marks itself paused for the CSS animations', () => {
    const { container } = render(<Scene theme="night" paused />);
    expect(container.firstChild).toHaveAttribute('data-paused', 'true');
  });
});
