export type NewCustomer = { name: string; email: string };

// Test data. Rule: built fresh, never a literal in the test.
export function aNewCustomer(): NewCustomer {
  const stamp = Date.now();
  return {
    name: `Layer Customer ${stamp}`,
    email: `layer.${stamp}@example.test`,
  };
}
