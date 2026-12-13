import type { Context } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';

/**
 * The buggy build (research/03 section 7.2, the capstone): the same app with planted defects, for students' suites to
 * find. Off unless a request asks for it, so the normal build is never affected. A request is on the buggy build when
 *   - the API call carries the header `x-orderly-build: buggy` (how a Playwright config targets it), or
 *   - its URL has `?build=buggy`; on a page load that also sets the `orderly_build` cookie, so the web app's own calls
 *     stay on the buggy build until a page is opened with `?build=normal`.
 * The defects are not listed anywhere on purpose: finding them is the exercise.
 */
export type Build = 'normal' | 'buggy';
export const BUILD_COOKIE = 'orderly_build';

export function readBuild(c: Context): Build {
  const query = c.req.query('build');
  if (!c.req.path.startsWith('/api/')) {
    if (query === 'buggy') setCookie(c, BUILD_COOKIE, 'buggy', { path: '/', sameSite: 'Lax' });
    if (query === 'normal') deleteCookie(c, BUILD_COOKIE, { path: '/' });
  }
  const value = query ?? c.req.header('x-orderly-build') ?? getCookie(c, BUILD_COOKIE);
  return value === 'buggy' ? 'buggy' : 'normal';
}

interface HasBuild {
  get(key: 'build'): Build;
}

export const isBuggy = (c: HasBuild): boolean => c.get('build') === 'buggy';
