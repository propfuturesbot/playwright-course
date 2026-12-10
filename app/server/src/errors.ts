export type Fields = Record<string, string>;

/** An error that becomes `{ "error": { code, message, fields? } }` with the given status. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields?: Fields,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function errorBody(code: string, message: string, fields?: Fields) {
  return { error: fields ? { code, message, fields } : { code, message } };
}

export const unauthorized = () => new ApiError(401, 'unauthorized', 'Sign in to continue.');
export const forbidden = () => new ApiError(403, 'forbidden', 'Your role does not allow this action.');
export const notFound = (what: string) => new ApiError(404, 'not_found', `${what} not found.`);
export const invalid = (fields: Fields, message = 'Validation failed.') =>
  new ApiError(422, 'validation_error', message, fields);
