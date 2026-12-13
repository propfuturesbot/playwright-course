import { z } from 'zod';

// Orderly's customer, written by hand from the Customer schema
// in /api/openapi.json. Every field is required there, too.
export const Customer = z.object({
  id: z.string(),
  name: z.string(),
  email: z.email(),
  phone: z.string(),
  company: z.string(),
  country: z.string().length(2),
  status: z.enum(['active', 'inactive', 'lead']),
  tier: z.enum(['standard', 'gold', 'platinum']),
  notes: z.string(),
  newsletter: z.boolean(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  version: z.int(),
});

// One page of customers: CustomerList in the same document.
export const CustomerList = z.object({
  items: z.array(Customer),
  page: z.int(),
  pageSize: z.int(),
  total: z.int(),
});
