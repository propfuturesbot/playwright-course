// Every call gives a new customer: no literal shared data.
let next = 0;

export function buildCustomer() {
  const id = `${Date.now()}-${++next}`;
  return {
    name: `Customer ${id}`,
    email: `customer.${id}@example.test`,
  };
}
