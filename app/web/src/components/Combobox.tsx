import { useState } from 'react';
import type { KeyboardEvent } from 'react';

export interface ComboOption {
  value: string;
  label: string;
}

interface ComboboxProps {
  /** Stable id of the input; the listbox gets `${id}-listbox`. */
  id: string;
  label: string;
  value: string;
  /** Text shown for the current value. Needed when `options` may not contain it. */
  valueLabel?: string;
  options: ReadonlyArray<ComboOption>;
  onChange: (value: string, option: ComboOption) => void;
  /** Async mode: called with the typed text; the caller supplies new `options`. */
  onQueryChange?: (query: string) => void;
  loading?: boolean;
  placeholder?: string;
  required?: boolean;
  error?: string;
}

/**
 * Editable ARIA combobox with a listbox popup (WAI-ARIA 1.2 pattern).
 * The listbox is named "Options", not after the field, so the field label
 * matches the input only.
 * Type to filter, Arrow keys to move, Enter to choose, Escape to close.
 */
export function Combobox({
  id,
  label,
  value,
  valueLabel,
  options,
  onChange,
  onQueryChange,
  loading = false,
  placeholder,
  required = false,
  error,
}: ComboboxProps) {
  // null means "not typing": the input shows the label of the current value.
  const [query, setQuery] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const selectedLabel = valueLabel ?? options.find((option) => option.value === value)?.label ?? '';
  const needle = (query ?? '').trim().toLowerCase();
  const visible =
    onQueryChange || needle === '' ? options : options.filter((option) => option.label.toLowerCase().includes(needle));
  const activeIndex = Math.min(active, Math.max(visible.length - 1, 0));
  const listId = `${id}-listbox`;
  const optionId = (option: ComboOption) => `${id}-option-${option.value === '' ? 'any' : option.value}`;

  const choose = (option: ComboOption) => {
    onChange(option.value, option);
    setQuery(null);
    setOpen(false);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        setActive(Math.max(visible.findIndex((option) => option.value === value), 0));
      } else {
        setActive((activeIndex + 1) % Math.max(visible.length, 1));
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) setOpen(true);
      setActive((activeIndex - 1 + visible.length) % Math.max(visible.length, 1));
    } else if (event.key === 'Enter') {
      if (open && visible[activeIndex]) {
        event.preventDefault();
        choose(visible[activeIndex]);
      }
    } else if (event.key === 'Escape') {
      if (open || query !== null) {
        event.preventDefault();
        setOpen(false);
        setQuery(null);
      }
    }
  };

  return (
    <div className="field combobox">
      <label htmlFor={id}>{label}</label>
      <div className="combobox-control">
        <input
          id={id}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-expanded={open}
          aria-controls={open && visible.length > 0 ? listId : undefined}
          aria-autocomplete="list"
          aria-activedescendant={open && visible[activeIndex] ? optionId(visible[activeIndex]) : undefined}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          placeholder={placeholder}
          value={query ?? selectedLabel}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            setActive(0);
            onQueryChange?.(event.target.value);
          }}
          onClick={() => {
            if (!open) setActive(Math.max(visible.findIndex((option) => option.value === value), 0));
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
          onBlur={() => {
            setOpen(false);
            setQuery(null);
          }}
        />
        {open ? (
          visible.length > 0 ? (
            <ul id={listId} className="combobox-list" role="listbox" aria-label="Options">
              {visible.map((option, index) => (
                <li
                  key={option.value}
                  id={optionId(option)}
                  role="option"
                  aria-selected={option.value === value}
                  className={index === activeIndex ? 'combobox-option is-active' : 'combobox-option'}
                  // Keep focus in the input so blur does not close the list first.
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(option)}
                  onMouseEnter={() => setActive(index)}
                >
                  {option.label}
                </li>
              ))}
            </ul>
          ) : (
            <div className="combobox-list combobox-empty">{loading ? 'Searching...' : 'No matches'}</div>
          )
        ) : null}
      </div>
      {error ? (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
