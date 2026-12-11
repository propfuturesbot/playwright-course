import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { ApiError, api, errorMessage } from '../api/client';
import { useAuth } from '../auth';
import { FieldError } from '../components/Controls';
import { useTitle } from '../lib/hooks';
import { AuthLayout } from './Login';

type Field = 'name' | 'email' | 'password' | 'workspaceName' | 'terms';
type Errors = Partial<Record<Field, string>>;

const FIELD_IDS: Record<Field, string> = {
  name: 'signup-name',
  email: 'signup-email',
  password: 'signup-password',
  workspaceName: 'signup-workspace',
  terms: 'signup-terms',
};
const FIELD_ORDER: Field[] = ['name', 'email', 'password', 'workspaceName', 'terms'];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values: { name: string; email: string; password: string; workspaceName: string; terms: boolean }) {
  const errors: Errors = {};
  if (values.name.trim() === '') errors.name = 'Enter your name.';
  if (values.email.trim() === '') errors.email = 'Enter your work email.';
  else if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = 'Enter a valid email address.';
  if (values.password === '') errors.password = 'Enter a password.';
  else if (values.password.length < 8) errors.password = 'Password must be at least 8 characters.';
  if (values.workspaceName.trim() === '') errors.workspaceName = 'Enter a workspace name.';
  if (!values.terms) errors.terms = 'Accept the terms to continue.';
  return errors;
}

export function SignupPage() {
  useTitle('Create workspace');
  const { session, setSession } = useAuth();
  const navigate = useNavigate();
  const summaryRef = useRef<HTMLDivElement>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [workspaceName, setWorkspaceName] = useState('');
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (session && !busy) return <Navigate to="/dashboard" replace />;

  /**
   * Validate on blur: when a field loses focus, its own inline error appears or goes away.
   * The error summary at the top still belongs to the submit (it appears only after one).
   */
  const validateField = (field: Field) => {
    const message = validate({ name, email, password, workspaceName, terms })[field];
    setErrors((previous) => {
      if (previous[field] === message) return previous;
      const next = { ...previous };
      if (message) next[field] = message;
      else delete next[field];
      return next;
    });
  };

  const showErrors = (found: Errors) => {
    setSubmitted(true);
    setErrors(found);
    // Move focus to the summary so screen readers and keyboards land on it.
    window.requestAnimationFrame(() => summaryRef.current?.focus());
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    const found = validate({ name, email, password, workspaceName, terms });
    if (Object.keys(found).length > 0) {
      showErrors(found);
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      const result = await api.signup({
        name: name.trim(),
        email: email.trim(),
        password,
        workspaceName: workspaceName.trim(),
      });
      setSession({ user: result.user, workspace: result.workspace });
      navigate('/dashboard', { replace: true });
    } catch (caught) {
      setBusy(false);
      if (caught instanceof ApiError && Object.keys(caught.fields).length > 0) {
        const fromServer: Errors = {};
        for (const field of FIELD_ORDER) {
          if (caught.fields[field]) fromServer[field] = caught.fields[field];
        }
        if (Object.keys(fromServer).length > 0) {
          showErrors(fromServer);
          return;
        }
      }
      if (caught instanceof ApiError && caught.status === 409) {
        showErrors({ email: 'An account with this email already exists.' });
        return;
      }
      setFormError(errorMessage(caught));
    }
  };

  const errorFields = FIELD_ORDER.filter((field) => errors[field]);
  const describedBy = (field: Field) => (errors[field] ? `${FIELD_IDS[field]}-error` : undefined);
  const invalid = (field: Field) => (errors[field] ? true : undefined);

  return (
    <AuthLayout>
      <div className="auth-card">
        <h1>Create workspace</h1>

        {submitted && errorFields.length > 0 ? (
          <div
            ref={summaryRef}
            className="notice notice-error error-summary"
            role="alert"
            aria-labelledby="signup-summary-title"
            tabIndex={-1}
          >
            <h2 id="signup-summary-title">
              {errorFields.length === 1 ? 'There is 1 problem' : `There are ${errorFields.length} problems`}
            </h2>
            <ul>
              {errorFields.map((field) => (
                <li key={field}>
                  <a
                    href={`#${FIELD_IDS[field]}`}
                    onClick={(event) => {
                      event.preventDefault();
                      document.getElementById(FIELD_IDS[field])?.focus();
                    }}
                  >
                    {errors[field]}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {formError ? (
          <p className="notice notice-error" role="alert">
            {formError}
          </p>
        ) : null}

        <form onSubmit={onSubmit} noValidate>
          <div className="field">
            <label htmlFor={FIELD_IDS.name}>Name</label>
            <input
              id={FIELD_IDS.name}
              name="name"
              type="text"
              autoComplete="name"
              value={name}
              aria-required="true"
              aria-invalid={invalid('name')}
              aria-describedby={describedBy('name')}
              onChange={(event) => setName(event.target.value)}
              onBlur={() => validateField('name')}
            />
            <FieldError id={`${FIELD_IDS.name}-error`} message={errors.name} />
          </div>
          <div className="field">
            <label htmlFor={FIELD_IDS.email}>Work email</label>
            <input
              id={FIELD_IDS.email}
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              aria-required="true"
              aria-invalid={invalid('email')}
              aria-describedby={describedBy('email')}
              onChange={(event) => setEmail(event.target.value)}
              onBlur={() => validateField('email')}
            />
            <FieldError id={`${FIELD_IDS.email}-error`} message={errors.email} />
          </div>
          <div className="field">
            <label htmlFor={FIELD_IDS.password}>Password</label>
            <div className="input-with-button">
              <input
                id={FIELD_IDS.password}
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                aria-required="true"
                aria-invalid={invalid('password')}
                aria-describedby={errors.password ? `${FIELD_IDS.password}-error` : `${FIELD_IDS.password}-hint`}
                onChange={(event) => setPassword(event.target.value)}
                onBlur={() => validateField('password')}
              />
              <button
                type="button"
                className="button"
                aria-pressed={showPassword}
                onClick={() => setShowPassword((value) => !value)}
              >
                Show password
              </button>
            </div>
            <p id={`${FIELD_IDS.password}-hint`} className="field-hint">
              At least 8 characters.
            </p>
            <FieldError id={`${FIELD_IDS.password}-error`} message={errors.password} />
          </div>
          <div className="field">
            <label htmlFor={FIELD_IDS.workspaceName}>Workspace name</label>
            <input
              id={FIELD_IDS.workspaceName}
              name="workspaceName"
              type="text"
              autoComplete="organization"
              value={workspaceName}
              aria-required="true"
              aria-invalid={invalid('workspaceName')}
              aria-describedby={describedBy('workspaceName')}
              onChange={(event) => setWorkspaceName(event.target.value)}
              onBlur={() => validateField('workspaceName')}
            />
            <FieldError id={`${FIELD_IDS.workspaceName}-error`} message={errors.workspaceName} />
          </div>
          <div className="field">
            <div className="check-row">
              <input
                id={FIELD_IDS.terms}
                name="terms"
                type="checkbox"
                checked={terms}
                aria-required="true"
                aria-invalid={invalid('terms')}
                aria-describedby={describedBy('terms')}
                onChange={(event) => setTerms(event.target.checked)}
                onBlur={() => validateField('terms')}
              />
              <label htmlFor={FIELD_IDS.terms}>I accept the terms</label>
            </div>
            <FieldError id={`${FIELD_IDS.terms}-error`} message={errors.terms} />
          </div>
          <button type="submit" className="button button-primary button-wide auth-submit" disabled={busy}>
            Create workspace
          </button>
        </form>
        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </AuthLayout>
  );
}
