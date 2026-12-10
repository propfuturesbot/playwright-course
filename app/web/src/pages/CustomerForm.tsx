import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useBlocker, useNavigate, useParams } from 'react-router';
import { ApiError, api, errorMessage } from '../api/client';
import type { Customer, CustomerInput, CustomerStatus, CustomerTier } from '../api/types';
import { Combobox } from '../components/Combobox';
import { FieldError, LoadError, Switch } from '../components/Controls';
import { ConfirmDialog } from '../components/Modal';
import { useToast } from '../components/Toasts';
import { COUNTRY_OPTIONS } from '../lib/countries';
import { useLoad, useTitle } from '../lib/hooks';

const NOTES_MAX = 500;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const EMPTY: CustomerInput = {
  name: '',
  email: '',
  phone: '',
  company: '',
  country: 'US',
  status: 'active',
  tier: 'standard',
  notes: '',
  newsletter: false,
};

function toInput(customer: Customer): CustomerInput {
  return {
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    company: customer.company,
    country: customer.country,
    status: customer.status,
    tier: customer.tier,
    notes: customer.notes,
    newsletter: customer.newsletter,
  };
}

type Errors = Partial<Record<keyof CustomerInput, string>>;

function validate(values: CustomerInput): Errors {
  const errors: Errors = {};
  if (values.name.trim() === '') errors.name = 'Name is required.';
  if (values.email.trim() === '') errors.email = 'Email is required.';
  else if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = 'Enter a valid email address.';
  if (values.country === '') errors.country = 'Choose a country.';
  if (values.notes.length > NOTES_MAX) errors.notes = `Notes must be at most ${NOTES_MAX} characters.`;
  return errors;
}

const STATUS_OPTIONS: Array<{ value: CustomerStatus; label: string }> = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'lead', label: 'Lead' },
];

interface FormProps {
  id: string | null;
  initial: CustomerInput;
  etag: string | null;
}

function CustomerFormBody({ id, initial, etag }: FormProps) {
  const toast = useToast();
  const navigate = useNavigate();
  const [values, setValues] = useState<CustomerInput>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const dirty = JSON.stringify(values) !== JSON.stringify(initial);
  const set = <K extends keyof CustomerInput>(key: K, value: CustomerInput[K]) =>
    setValues((previous) => ({ ...previous, [key]: value }));

  // Guard 1: leaving the site or reloading with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  // Guard 2: in-app navigation with unsaved changes. A navigation that
  // carries `state.saved` is the one we do ourselves after saving.
  const blocker = useBlocker(({ nextLocation }) => {
    const state = nextLocation.state as { saved?: boolean } | null;
    return dirty && !state?.saved;
  });

  // The router updates the blocker a moment after proceed() or reset(), so
  // remember which blocked navigation was answered and close the dialog at once.
  const [answered, setAnswered] = useState<string | null>(null);

  const backTo = id ? `/customers/${id}` : '/customers';

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      const firstField = (Object.keys(found) as Array<keyof CustomerInput>)[0];
      document.getElementById(`customer-${firstField}`)?.focus();
      return;
    }
    setBusy(true);
    const input: CustomerInput = {
      ...values,
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      company: values.company.trim(),
    };
    try {
      const saved = id ? await api.updateCustomer(id, input, etag) : await api.createCustomer(input);
      toast.success('Customer saved');
      navigate(`/customers/${saved.id}`, { state: { saved: true } });
    } catch (caught) {
      setBusy(false);
      if (caught instanceof ApiError && caught.status === 409) {
        setErrors({ email: 'A customer with this email already exists.' });
        document.getElementById('customer-email')?.focus();
      } else if (caught instanceof ApiError && caught.status === 422 && Object.keys(caught.fields).length > 0) {
        setErrors(caught.fields as Errors);
      } else if (caught instanceof ApiError && caught.status === 412) {
        setFormError('Someone else changed this customer. Reload the page to see the latest version, then try again.');
      } else {
        setFormError(errorMessage(caught));
      }
    }
  };

  const describedBy = (field: keyof CustomerInput) => (errors[field] ? `customer-${field}-error` : undefined);
  const invalid = (field: keyof CustomerInput) => (errors[field] ? true : undefined);

  return (
    <>
      <form className="form" onSubmit={onSubmit} noValidate aria-label="Customer">
        {formError ? (
          <p className="notice notice-error" role="alert">
            {formError}
          </p>
        ) : null}

        <div className="form-grid">
          <div className="field">
            <label htmlFor="customer-name">Name</label>
            <input
              id="customer-name"
              name="name"
              type="text"
              value={values.name}
              aria-required="true"
              aria-invalid={invalid('name')}
              aria-describedby={describedBy('name')}
              onChange={(event) => set('name', event.target.value)}
            />
            <FieldError id="customer-name-error" message={errors.name} />
          </div>
          <div className="field">
            <label htmlFor="customer-email">Email</label>
            <input
              id="customer-email"
              name="email"
              type="email"
              value={values.email}
              aria-required="true"
              aria-invalid={invalid('email')}
              aria-describedby={describedBy('email')}
              onChange={(event) => set('email', event.target.value)}
            />
            <FieldError id="customer-email-error" message={errors.email} />
          </div>
          <div className="field">
            <label htmlFor="customer-phone">Phone</label>
            <input
              id="customer-phone"
              name="phone"
              type="tel"
              value={values.phone}
              aria-invalid={invalid('phone')}
              aria-describedby={describedBy('phone')}
              onChange={(event) => set('phone', event.target.value)}
            />
            <FieldError id="customer-phone-error" message={errors.phone} />
          </div>
          <div className="field">
            <label htmlFor="customer-company">Company</label>
            <input
              id="customer-company"
              name="company"
              type="text"
              value={values.company}
              aria-invalid={invalid('company')}
              aria-describedby={describedBy('company')}
              onChange={(event) => set('company', event.target.value)}
            />
            <FieldError id="customer-company-error" message={errors.company} />
          </div>
          <Combobox
            id="customer-country"
            label="Country"
            value={values.country}
            options={COUNTRY_OPTIONS}
            required
            error={errors.country}
            onChange={(value) => set('country', value)}
          />
          <div className="field">
            <label htmlFor="customer-tier">Tier</label>
            <select
              id="customer-tier"
              name="tier"
              value={values.tier}
              onChange={(event) => set('tier', event.target.value as CustomerTier)}
            >
              <option value="standard">Standard</option>
              <option value="gold">Gold</option>
              <option value="platinum">Platinum</option>
            </select>
          </div>
        </div>

        <fieldset className="fieldset" role="radiogroup" aria-labelledby="customer-status-legend">
          <legend id="customer-status-legend">Status</legend>
          <div className="choice-row">
            {STATUS_OPTIONS.map((option) => (
              <label key={option.value} className="choice">
                <input
                  type="radio"
                  name="status"
                  value={option.value}
                  checked={values.status === option.value}
                  onChange={() => set('status', option.value)}
                />
                {option.label}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="field">
          <label htmlFor="customer-notes">Notes</label>
          <textarea
            id="customer-notes"
            name="notes"
            rows={4}
            maxLength={NOTES_MAX}
            value={values.notes}
            aria-invalid={invalid('notes')}
            aria-describedby={errors.notes ? 'customer-notes-error customer-notes-count' : 'customer-notes-count'}
            onChange={(event) => set('notes', event.target.value)}
          />
          <p id="customer-notes-count" className="field-hint">
            {values.notes.length} / {NOTES_MAX} characters
          </p>
          <FieldError id="customer-notes-error" message={errors.notes} />
        </div>

        <Switch
          id="customer-newsletter"
          label="Newsletter"
          checked={values.newsletter}
          onChange={(checked) => set('newsletter', checked)}
        />

        <div className="form-actions">
          <button type="submit" className="button button-primary" disabled={busy}>
            Save
          </button>
          <Link to={backTo} className="button">
            Cancel
          </Link>
        </div>
      </form>

      {blocker.state === 'blocked' && answered !== blocker.location.key ? (
        <ConfirmDialog
          id="unsaved-dialog"
          title="Discard unsaved changes?"
          message="You have changes that are not saved. If you leave this page they are lost."
          confirmLabel="Discard changes"
          cancelLabel="Keep editing"
          danger
          onConfirm={() => {
            setAnswered(blocker.location.key);
            blocker.proceed();
          }}
          onCancel={() => {
            setAnswered(blocker.location.key);
            blocker.reset();
          }}
        />
      ) : null}
    </>
  );
}

export function CustomerNewPage() {
  useTitle('New customer');
  return (
    <>
      <div className="page-header">
        <h1>New customer</h1>
      </div>
      <CustomerFormBody id={null} initial={EMPTY} etag={null} />
    </>
  );
}

export function CustomerEditPage() {
  const { id = '' } = useParams();
  const loaded = useLoad(`customer:${id}`, () => api.customer(id));
  useTitle(loaded.data ? `Edit ${loaded.data.data.name}` : 'Edit customer');

  return (
    <>
      <div className="page-header">
        <h1>Edit customer</h1>
      </div>
      {loaded.error ? (
        <LoadError message={`Customer failed to load: ${errorMessage(loaded.error)}`} onRetry={loaded.reload} />
      ) : !loaded.data ? (
        <p className="muted">Loading customer...</p>
      ) : (
        <CustomerFormBody
          key={`${id}:${loaded.data.data.version}`}
          id={id}
          initial={toInput(loaded.data.data)}
          etag={loaded.data.etag}
        />
      )}
    </>
  );
}
