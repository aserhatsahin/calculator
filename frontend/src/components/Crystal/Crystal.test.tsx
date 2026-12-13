import { render } from '@testing-library/react';
import { Crystal } from './Crystal';

function litFacets(container: HTMLElement) {
  const group = container.querySelector('[data-flashing]');
  if (!group) {
    throw new Error('the lit facets are missing');
  }
  return group;
}

describe('Crystal', () => {
  it('is decorative and hidden from assistive technology', () => {
    const { container } = render(<Crystal flashKey={0} />);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('does not flash before anything has succeeded', () => {
    const { container } = render(<Crystal flashKey={0} />);
    expect(litFacets(container)).toHaveAttribute('data-flashing', 'false');
  });

  it('flashes two facets after a success, and again after the next one', () => {
    const { container, rerender } = render(<Crystal flashKey={1} />);
    const first = litFacets(container);
    expect(first).toHaveAttribute('data-flashing', 'true');
    expect(first.querySelectorAll('polygon')).toHaveLength(2);

    rerender(<Crystal flashKey={2} />);
    // A new element restarts the CSS animation.
    expect(litFacets(container)).not.toBe(first);
  });
});
