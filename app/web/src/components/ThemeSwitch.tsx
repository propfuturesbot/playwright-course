import { useEffect, useId, useState } from 'react';
import { type ThemeChoice, readTheme, saveTheme } from '../lib/theme';
import { Laptop, Moon, Sun } from './Icons';

const CHOICES: Array<{ value: ThemeChoice; label: string; icon: () => React.JSX.Element }> = [
  { value: 'light', label: 'Light theme', icon: () => <Sun size={16} /> },
  { value: 'dark', label: 'Dark theme', icon: () => <Moon size={16} /> },
  { value: 'system', label: 'System theme', icon: () => <Laptop size={16} /> },
];

/**
 * Theme switch: a radio group "Colour theme" with "Light theme", "Dark theme" and "System theme".
 * The choice is stored in localStorage `orderly.theme` ("light" or "dark"; "system" removes the key)
 * and applied before the first paint by the script in index.html.
 */
export function ThemeSwitch() {
  const name = useId();
  const [choice, setChoice] = useState<ThemeChoice>(readTheme);

  // Several switches can be on one page (or in other tabs): keep them in step.
  useEffect(() => {
    const sync = () => setChoice(readTheme());
    window.addEventListener('orderly-theme', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('orderly-theme', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return (
    <div className="theme-switch" role="radiogroup" aria-label="Colour theme">
      {CHOICES.map(({ value, label, icon: Icon }) => {
        const id = `${name}-${value}`;
        return (
          <span key={value}>
            <input
              type="radio"
              id={id}
              name={name}
              value={value}
              aria-label={label}
              checked={choice === value}
              onChange={() => {
                setChoice(value);
                saveTheme(value);
              }}
            />
            <label htmlFor={id} title={label}>
              <Icon />
            </label>
          </span>
        );
      })}
    </div>
  );
}
