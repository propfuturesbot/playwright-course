import { useState } from 'react';
import type { ReactElement, ReactNode } from 'react';

interface SwitchProps {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

/** A toggle with role="switch" and a real <label>. */
export function Switch({ id, label, checked, onChange }: SwitchProps) {
  return (
    <div className="switch-row">
      <button
        type="button"
        id={id}
        role="switch"
        aria-checked={checked}
        className="switch"
        onClick={() => onChange(!checked)}
      >
        <span className="switch-thumb" aria-hidden="true" />
      </button>
      <label htmlFor={id}>{label}</label>
    </div>
  );
}

interface TooltipProps {
  /** Stable id of the tooltip element. */
  id: string;
  text: string;
  /** Renders the trigger; spread `describedBy` onto it as aria-describedby. */
  children: (describedBy: string) => ReactElement;
}

/** Tooltip (role="tooltip") shown while the trigger is hovered or focused. */
export function Tooltip({ id, text, children }: TooltipProps) {
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const shown = hover || focus;
  return (
    <span
      className="tooltip-root"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          setHover(false);
          setFocus(false);
        }
      }}
    >
      {children(id)}
      <span id={id} role="tooltip" className="tooltip" hidden={!shown}>
        {text}
      </span>
    </span>
  );
}

export function Badge({ tone, children }: { tone: string; children: ReactNode }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}

/** Inline error text linked from a field with aria-describedby. */
export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="field-error">
      {message}
    </p>
  );
}

/** Message for a failed page-level request. */
export function LoadError({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="notice notice-error" role="alert">
      <p>{message}</p>
      {onRetry ? (
        <button type="button" className="button" onClick={onRetry}>
          Try again
        </button>
      ) : null}
    </div>
  );
}
