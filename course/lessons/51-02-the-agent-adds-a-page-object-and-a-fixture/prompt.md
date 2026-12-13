# Prompt given on camera

The Due date calendar on /orders/new has no page object yet.

1. Read the calendar with a snapshot first. Do not guess names.
2. Add `pages/date-picker.ts`: a class with its locators
   assigned in the constructor (Playwright 1.65 turned on
   `useDefineForClassFields`), and one `pick(iso)` method.
3. Register it as the `dueDate` fixture in `fixtures.ts`.
4. Add ONE test that proves it: `date-picker.spec.ts`.
5. Run, in this order, and paste the real output:
   `npm run typecheck`, `npm run lint`, `npm run lint:lessons`,
   then the test.
6. Report every element you needed that has no stable
   role, label or test id. Do not put locators in the test.
   Do not commit.
