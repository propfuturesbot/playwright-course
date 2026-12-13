// Run with: node check-node.mjs
// Playwright supports the latest Node.js 22.x, 24.x or 26.x.
const supported = [22, 24, 26];
const major = Number(process.versions.node.split('.')[0]);

if (supported.includes(major)) {
  console.log(`Node.js ${process.version}: supported`);
} else {
  console.log(`Node.js ${process.version}: NOT supported`);
  console.log(`Install one of: ${supported.join(', ')}`);
  process.exitCode = 1;
}
