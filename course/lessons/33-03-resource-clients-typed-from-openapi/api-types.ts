// Generated from Orderly's OpenAPI document.

export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  country: string;
  status: 'active' | 'inactive' | 'lead';
  tier: 'standard' | 'gold' | 'platinum';
  notes: string;
  newsletter: boolean;
  createdAt: string;
  updatedAt: string;
  version: number;
};

export type CustomerList = {
  items: Customer[];
  page: number;
  pageSize: number;
  total: number;
};

export type CustomerCreate = {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  country?: string;
  status?: 'active' | 'inactive' | 'lead';
  tier?: 'standard' | 'gold' | 'platinum';
  notes?: string;
  newsletter?: boolean;
};
