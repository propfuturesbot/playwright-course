import {
  expect as baseExpect,
  type APIResponse,
} from '@playwright/test';

// expect(response).toHaveErrorCode(422, 'validation_error')
export const expect = baseExpect.extend({
  async toHaveErrorCode(
    response: APIResponse,
    status: number,
    code: string,
  ) {
    const body = (await response.json()) as {
      error?: { code?: string };
    };
    const actual = `${response.status()} ${body.error?.code}`;
    const wanted = `${status} ${code}`;
    const pass = actual === wanted;
    return {
      pass,
      name: 'toHaveErrorCode',
      expected: wanted,
      actual,
      message: () =>
        `expected error ${this.isNot ? 'not ' : ''}${wanted},` +
        ` got ${actual}`,
    };
  },
});
