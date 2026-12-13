import { faker } from '@faker-js/faker';

export type NewCustomer = {
  name: string;
  email: string;
  phone: string;
  company: string;
  country: string;
  tier: 'standard' | 'gold' | 'platinum';
};

// A valid customer every time. A test overrides only the fields
// it cares about; Faker fills in the rest.
export function buildCustomer(
  overrides: Partial<NewCustomer> = {},
): NewCustomer {
  return {
    name: faker.person.fullName(),
    // Faker's own domain list could hit a real inbox: not here.
    email: faker.internet.email({ provider: 'example.test' }),
    phone: faker.phone.number({ style: 'international' }),
    company: faker.company.name(),
    country: faker.location.countryCode(),
    tier: 'standard',
    ...overrides,
  };
}
