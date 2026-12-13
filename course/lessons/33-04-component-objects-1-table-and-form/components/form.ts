import type { Locator } from '@playwright/test';

// Any form: fields are found by their visible label, inside the
// form's own root. Error messages are each field's description.
export class FormComponent {
  readonly root: Locator;

  constructor(root: Locator) {
    this.root = root;
  }

  field(label: string): Locator {
    return this.root.getByLabel(label, { exact: true });
  }

  async fill(values: Record<string, string>): Promise<void> {
    for (const [label, value] of Object.entries(values)) {
      await this.field(label).fill(value);
    }
  }

  async submit(button = 'Save'): Promise<void> {
    await this.root.getByRole('button', { name: button }).click();
  }
}
