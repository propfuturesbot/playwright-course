# Test review checklist

Lint and the runner check style and syntax. A reviewer checks meaning.

1. The test name says what behaviour is checked, not "test 1".
2. The test checks the thing its name promises.
3. Assertions live in the test, never in a page object.
4. Data comes from a builder: no literal emails or ids.
5. Locators are user-facing: role, label, text, then test id.
6. No sleeps, no `.first()` to quiet strict mode.
7. Each test makes its own data and needs no other test.
8. Agent-written tests get the same list, and the assertion twice.
