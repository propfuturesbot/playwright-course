// The agreed shape of an Orderly customer (part of it).
export interface Customer {
  id: string;
  name: string;
  email: string;
  company: string;
  status: 'active' | 'inactive' | 'lead';
  tier: 'standard' | 'gold' | 'platinum';
}

// A type alias can describe a shape too.
export type CustomerFixtures = {
  firstCustomer: Customer;
};
