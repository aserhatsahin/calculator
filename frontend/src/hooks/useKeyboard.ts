import { useEffect } from 'react';
import type { KeyAction } from '../calculator/calculatorTypes';
import { actionForKey } from '../calculator/keyboardMap';

/**
 * Lets the whole page drive the calculator from the keyboard. Shortcuts with
 * Ctrl, Alt or Meta are left to the browser, and Enter on a focused button
 * presses that button instead of "=".
 */
export function useKeyboard(onAction: (action: KeyAction) => void, onKeySound?: () => void): void {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.altKey || event.metaKey) {
        return;
      }
      if (event.key === 'Enter' && event.target instanceof HTMLButtonElement) {
        return;
      }
      const action = actionForKey(event.key);
      if (!action) {
        return;
      }
      event.preventDefault();
      onAction(action);
      if (!event.repeat) {
        onKeySound?.();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onAction, onKeySound]);
}
