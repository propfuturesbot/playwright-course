import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useTitle } from '../../lib/hooks';

const PAGES: { to: string; label: string; about: string; reload?: boolean }[] = [
  { to: '/playground/locators', label: 'Locators practice', about: 'Roles, labels, text, test ids, scoping and strictness.' },
  { to: '/playground/inputs', label: 'Inputs practice', about: 'Every input type, a rich-text box and keyboard shortcuts.' },
  { to: '/playground/waiting', label: 'Waiting practice', about: 'Elements that are late, moving, covered or inert, and long lists.' },
  { to: '/playground/dialogs', label: 'Dialogs practice', about: 'Browser dialogs, modals, a drawer and toasts.' },
  { to: '/playground/frames', label: 'Frames practice', about: 'Iframes, nested iframes and an iframe inside a shadow root.' },
  { to: '/playground/windows', label: 'Tabs and popups', about: 'New tabs, window.open and a popup that returns a value.' },
  { to: '/playground/shadow', label: 'Web components', about: 'Open, nested and closed shadow roots, and slots.' },
  { to: '/playground/mouse', label: 'Mouse practice', about: 'Hover, right click, double click, drawing and file drops.' },
  { to: '/playground/downloads', label: 'Downloads practice', about: 'Downloads from a link, a Blob and a delayed start.' },
  { to: '/playground/broken', label: 'Broken page', about: 'Console errors, an uncaught error and failing requests.' },
  { to: '/playground/live', label: 'Live orders', about: 'A WebSocket order feed that never shows the same orders twice.' },
  { to: '/playground/graphql', label: 'GraphQL directory', about: 'Customers read through the GraphQL endpoint, one operation per request.' },
  // A static page outside the single-page app (its service worker's scope is /offline/), so a full page load.
  { to: '/offline/', label: 'Offline catalog', about: 'A page with a service worker that keeps working offline.', reload: true },
];

export function PlaygroundIndexPage() {
  useTitle('Playground');
  return (
    <>
      <div className="page-header">
        <h1>Playground</h1>
      </div>
      <p>Small pages that each teach one testing topic. They do not change any workspace data.</p>
      <ul className="playground-index" aria-label="Playground pages">
        {PAGES.map((page) => (
          <li key={page.to}>
            {page.reload ? <a href={page.to}>{page.label}</a> : <Link to={page.to}>{page.label}</Link>}
            <span className="muted">{page.about}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

/** Common frame of a playground page: breadcrumb, h1 and an intro line. */
export function PlaygroundPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  useTitle(title);
  return (
    <>
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link to="/playground">Playground</Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{title}</span>
      </nav>
      <div className="page-header">
        <h1>{title}</h1>
      </div>
      <p className="page-intro">{intro}</p>
      {children}
    </>
  );
}

/** One exercise on a playground page: a labelled region with an h2. */
export function Exercise({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section className="panel exercise" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>
      {children}
    </section>
  );
}
