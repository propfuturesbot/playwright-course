// The tag policy. These are the only tags this suite uses;
// a new tag needs a line here and a reason, in the same PR.
// The tag reporter reports any tag that is not listed.
export const TAG_POLICY: Record<string, string> = {
  // Fast, read-only checks that the main pages work.
  // Every pull request: --grep @smoke
  '@smoke': 'main pages open, read-only',
  // Everything else, including tests that change data.
  // Nightly: --grep @regression
  '@regression': 'full behaviour, may change data',
};

// Annotation types this suite uses. 'issue' links a test to a
// known problem in Orderly; its description says what it is.
export const ANNOTATION_TYPES = ['issue'];
