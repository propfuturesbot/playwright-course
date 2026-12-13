// Runs once, before any test, in the runner process.
export default async function globalSetup() {
  console.log(`[pid ${process.pid}] globalSetup`);
}
