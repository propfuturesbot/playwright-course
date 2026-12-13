import { relative } from 'node:path';
import type {
  FullResult,
  Reporter,
  TestCase,
  TestResult,
} from '@playwright/test/reporter';

// Runs in the runner process, not in a worker. It makes no
// artifacts: it hears about each test and lists its files.
class ArtifactReporter implements Reporter {
  onBegin() {
    console.log(`reporter in runner process ${process.pid}`);
  }

  onTestEnd(test: TestCase, result: TestResult) {
    console.log(
      `${test.title}, attempt ${result.retry + 1}: ` +
        result.status,
    );
    for (const file of result.attachments) {
      const where = file.path
        ? relative(process.cwd(), file.path)
        : '(in memory)';
      console.log(`  ${file.name}: ${where}`);
    }
  }

  onEnd(result: FullResult) {
    console.log(`run ended: ${result.status}`);
  }
}

export default ArtifactReporter;
