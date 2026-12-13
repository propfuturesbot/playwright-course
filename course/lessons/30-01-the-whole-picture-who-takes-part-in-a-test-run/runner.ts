// globalSetup runs once, in the runner's own process.
export default function runner(): void {
  console.log(`runner: pid ${process.pid}`);
}
