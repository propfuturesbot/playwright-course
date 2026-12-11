import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ChevronDown } from './Icons';
import { Modal } from './Modal';

/**
 * "Help" in the header: a disclosure button whose panel holds two links. It opens when the
 * pointer rests on it (hover), when it gets keyboard focus, and on click or tap, so a test
 * can use hover() and a keyboard or touch user still gets there. Escape closes it.
 * The panel is a list of real links (role "link"), not an ARIA menu.
 */
export function HelpMenu() {
  const [open, setOpen] = useState(false);
  const [about, setAbout] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  const focusInside = () => rootRef.current?.contains(document.activeElement) ?? false;

  return (
    <>
      <div
        className="help-menu"
        ref={rootRef}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => {
          // A keyboard user who tabbed in keeps it open until focus leaves.
          if (!focusInside()) setOpen(false);
        }}
        onFocus={() => setOpen(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && open) {
            event.preventDefault();
            setOpen(false);
            buttonRef.current?.focus();
          }
        }}
      >
        <button
          ref={buttonRef}
          type="button"
          id="help-menu-button"
          className="button button-ghost"
          aria-expanded={open}
          aria-controls={open ? 'help-menu' : undefined}
          onClick={() => setOpen(true)}
        >
          Help <ChevronDown />
        </button>
        {open ? (
          <div className="help-menu-popup">
            <ul id="help-menu" aria-label="Help links">
              <li>
                <Link to="/playground/inputs#shortcuts-title" onClick={() => setOpen(false)}>
                  Keyboard shortcuts
                </Link>
              </li>
              <li>
                <a
                  href="#about-orderly"
                  onClick={(event) => {
                    event.preventDefault();
                    setOpen(false);
                    setAbout(true);
                  }}
                >
                  About Orderly
                </a>
              </li>
            </ul>
          </div>
        ) : null}
      </div>
      {about ? (
        <Modal
          id="about-orderly"
          title="About Orderly"
          onClose={() => setAbout(false)}
          actions={
            <button type="button" className="button button-primary" onClick={() => setAbout(false)}>
              Close
            </button>
          }
        >
          <p>Orderly is a small back-office app for customers, orders and tasks. It exists to be tested.</p>
          <p className="muted">All names, companies and emails in it are invented.</p>
        </Modal>
      ) : null}
    </>
  );
}
