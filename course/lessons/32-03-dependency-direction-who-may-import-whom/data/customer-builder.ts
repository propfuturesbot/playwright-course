export type NewCustomer = { name: string; email: string };

// Bottom layer: plain data, imports nothing of ours.
export function aCustomer(
  overrides: Partial<NewCustomer> = {},
): NewCustomer {
  return {
    name: 'Ines Moreau',
    email: 'ines.moreau@example.test',
    ...overrides,
  };
}
