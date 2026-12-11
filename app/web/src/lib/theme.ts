// The colour theme: "light", "dark" or "system", stored in localStorage `orderly.theme`.
// index.html applies the stored choice before the first paint (no flash); this module changes it.

export type ThemeChoice = 'light' | 'dark' | 'system';
export const THEME_STORAGE_KEY = 'orderly.theme';

export function readTheme(): ThemeChoice {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (value === 'light' || value === 'dark') return value;
  } catch {
    // Storage can be blocked: follow the system.
  }
  return 'system';
}

/** Sets `data-theme` on <html> ("light" or "dark"); "system" removes it so the media query decides. */
export function applyTheme(choice: ThemeChoice): void {
  const root = document.documentElement;
  if (choice === 'system') delete root.dataset.theme;
  else root.dataset.theme = choice;
}

export function saveTheme(choice: ThemeChoice): void {
  applyTheme(choice);
  try {
    if (choice === 'system') window.localStorage.removeItem(THEME_STORAGE_KEY);
    else window.localStorage.setItem(THEME_STORAGE_KEY, choice);
  } catch {
    // Not stored; the choice lasts for this page only.
  }
  window.dispatchEvent(new CustomEvent('orderly-theme', { detail: choice }));
}
