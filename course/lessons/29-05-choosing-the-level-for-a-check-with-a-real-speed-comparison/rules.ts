// Ten customer rules, written once, checked at two levels.
export type Rule = {
  rule: string;
  fields: Record<string, string>;
  field: string;
  message: string;
};

const name = 'Robin Vale';
const email = 'robin@example.test';

export const rules: Rule[] = [
  { rule: 'name missing', fields: { email }, field: 'name',
    message: 'Name is required.' },
  { rule: 'name only spaces', fields: { name: '   ', email },
    field: 'name', message: 'Name is required.' },
  { rule: 'name too long',
    fields: { name: 'n'.repeat(101), email }, field: 'name',
    message: 'Name must be at most 100 characters.' },
  { rule: 'email missing', fields: { name }, field: 'email',
    message: 'Email is required.' },
  { rule: 'email without @', fields: { name, email: 'robin' },
    field: 'email', message: 'Enter a valid email address.' },
  { rule: 'email without domain', fields: { name, email: 'robin@' },
    field: 'email', message: 'Enter a valid email address.' },
  { rule: 'email with a space',
    fields: { name, email: 'robin vale@example.test' },
    field: 'email', message: 'Enter a valid email address.' },
  { rule: 'phone too long',
    fields: { name, email, phone: '1'.repeat(41) },
    field: 'phone',
    message: 'Phone must be at most 40 characters.' },
  { rule: 'company too long',
    fields: { name, email, company: 'c'.repeat(101) },
    field: 'company',
    message: 'Company must be at most 100 characters.' },
  { rule: 'email already used',
    fields: { name, email: 'avery.abbot@example.test' },
    field: 'email',
    message: 'A customer with this email already exists.' },
];
