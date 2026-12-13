import { expect } from '@playwright/test';

// The shape of a customer, written with asymmetric matchers.
// A wrong type or a missing field fails the check.
export const customerShape = {
  id: expect.stringMatching(/^cus_\d{3}$/),
  name: expect.any(String),
  email: expect.any(String),
  phone: expect.any(String),
  company: expect.any(String),
  country: expect.stringMatching(/^[A-Z]{2}$/),
  status: expect.stringMatching(/^(active|inactive|lead)$/),
  tier: expect.stringMatching(/^(standard|gold|platinum)$/),
  notes: expect.any(String),
  newsletter: expect.any(Boolean),
  createdAt: expect.any(String),
  updatedAt: expect.any(String),
  version: expect.any(Number),
};

export const pageShape = {
  items: expect.any(Array),
  page: expect.any(Number),
  pageSize: expect.any(Number),
  total: expect.any(Number),
};
