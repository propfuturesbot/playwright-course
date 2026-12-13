import { expect as baseExpect } from '@playwright/test';
import type { APIResponse } from '@playwright/test';

type ApiError = {
  error?: { code?: string; fields?: Record<string, string> };
};

// One name for "the API refused this field".
export const expect = baseExpect.extend({
  async toBeValidationError(
    response: APIResponse,
    field: string,
  ) {
    const name = 'toBeValidationError';
    const status = response.status();
    const body = (await response.json()) as ApiError;
    const fieldMessage = body.error?.fields?.[field];
    const pass =
      status === 422 &&
      body.error?.code === 'validation_error' &&
      fieldMessage !== undefined;

    const message = () =>
      this.utils.matcherHint(name, undefined, undefined, {
        isNot: this.isNot,
      }) +
      '\n\n' +
      `Expected: ${this.isNot ? 'not ' : ''}` +
      `422 validation_error on "${field}"\n` +
      `Received: ${status} ${JSON.stringify(body.error)}`;

    return {
      message,
      pass,
      name,
      expected: field,
      actual: body.error,
    };
  },
});
