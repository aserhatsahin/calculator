import { expect, type Page } from '@playwright/test';

/** Spoken names of the keys that are not plain digits. */
const KEY_NAMES: Record<string, string> = {
  '.': 'Decimal point',
  '+': 'Add',
  '-': 'Subtract',
  '*': 'Multiply',
  '/': 'Divide',
  '^': 'Power',
  r: 'Square root',
  '%': 'Percent',
  '=': 'Equals',
  C: 'Clear',
  '<': 'Delete',
  n: 'Change sign',
};

/** The calculator as a user sees it: keys to press and a screen to read. */
export class Calculator {
  constructor(private readonly page: Page) {}

  async open() {
    await this.page.goto('/');
    await expect(this.page.getByRole('group', { name: 'Keypad' })).toBeVisible();
  }

  /** Clicks the keys for each character, e.g. "12+3=". */
  async press(keys: string) {
    for (const key of keys) {
      const name = KEY_NAMES[key] ?? key;
      await this.page.getByRole('button', { name, exact: true }).click();
    }
  }

  /** The number on the screen. */
  get value() {
    return this.page.locator('output');
  }

  /** The expression line above the number. */
  get expression() {
    return this.page.getByTestId('expression');
  }

  /** The error strip under the screen. */
  get error() {
    return this.page.getByRole('alert');
  }
}
