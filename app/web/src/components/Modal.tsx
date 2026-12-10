import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';

interface ModalProps {
  /** Stable id; the title gets `${id}-title`. */
  id: string;
  title: string;
  /** Called when the dialog closes for any reason (Escape included). */
  onClose: () => void;
  children?: ReactNode;
  /** Buttons shown at the bottom. */
  actions?: ReactNode;
  /** "drawer" docks the dialog to the right edge. */
  variant?: 'modal' | 'drawer';
}

/**
 * A modal built on the HTML <dialog> element. Render it only while it should
 * be open; it calls showModal() when it mounts. The browser provides the
 * focus trap, the backdrop and Escape-to-close.
 */
export function Modal({ id, title, onClose, children, actions, variant = 'modal' }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  // The element that had focus before the dialog opened gets it back.
  const opener = useRef<Element | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!opener.current) opener.current = document.activeElement;
    if (dialog && !dialog.open) dialog.showModal();
    return () => {
      const previous = opener.current;
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      id={id}
      className={variant === 'drawer' ? 'dialog dialog-drawer' : 'dialog'}
      aria-modal="true"
      aria-labelledby={`${id}-title`}
      onClose={(event) => {
        // Ignore the close event of a dialog nested inside this one.
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <h2 id={`${id}-title`} className="dialog-title">
        {title}
      </h2>
      <div className="dialog-body">{children}</div>
      {actions ? <div className="dialog-actions">{actions}</div> : null}
    </dialog>
  );
}

interface ConfirmProps {
  id: string;
  title: string;
  message?: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** A confirmation dialog with a cancel and a confirm button. */
export function ConfirmDialog({
  id,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancel',
  danger = false,
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmProps) {
  return (
    <Modal
      id={id}
      title={title}
      onClose={onCancel}
      actions={
        <>
          <button type="button" className="button" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={danger ? 'button button-danger' : 'button button-primary'}
            disabled={busy}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      {message ? <p>{message}</p> : null}
    </Modal>
  );
}
