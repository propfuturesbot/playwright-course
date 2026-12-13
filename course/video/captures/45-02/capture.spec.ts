// 45.2 The Jira reporter: two real GitHub runs, the bug they filed and the comment.
// Nothing runs here: the lesson ran on GitHub Actions (notes.md, "Real result"). The capture shows the public run
// pages, the real log lines of the test step (run-<run>.txt) and blurred stills of the vendor dashboard (see ../ci.ts).
import { test } from '@playwright/test';
import { Director } from '../lib';
import { ciTerminal, runPage, still } from '../ci';

const ID = '45-02';

test.beforeAll(() => {
  ciTerminal(ID, 'ci', ['49123869788', '49124256708']);
});

test('45.2 the real run', async ({ page }) => {
  const d = new Director(page, ID);
  await d.install();

  await d.beat('run', 14, async () => {
    await runPage(d, page, '49123869788');
  });

  await d.beat('bug', 24, async () => {
    await still(page, ID, 'jira-bug.jpg');
    await d.pause(3);
  });

  await d.beat('run2', 14, async () => {
    await runPage(d, page, '49124256708');
  });

  await d.beat('comment', 24, async () => {
    await still(page, ID, 'jira-comment.jpg');
    await d.pause(3);
  });
});
