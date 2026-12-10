import { useEffect, useState } from 'react';
import { Switch } from '../../components/Controls';
import { Modal } from '../../components/Modal';
import { useToast } from '../../components/Toasts';
import { Exercise, PlaygroundPage } from './Index';

export function DialogsPage() {
  const toast = useToast();
  const [alertResult, setAlertResult] = useState('Not shown yet');
  const [confirmResult, setConfirmResult] = useState('Not shown yet');
  const [promptResult, setPromptResult] = useState('Not shown yet');
  const [guard, setGuard] = useState(false);
  const [modal, setModal] = useState(false);
  const [nested, setNested] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [modalResult, setModalResult] = useState('Nothing saved');
  const [onlyOpen, setOnlyOpen] = useState(false);

  // Page-leave guard: while it is on, the browser asks before unloading.
  useEffect(() => {
    if (!guard) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [guard]);

  return (
    <PlaygroundPage title="Dialogs practice" intro="Browser dialogs, HTML dialogs and toasts.">
      <Exercise id="native" title="Browser dialogs">
        <div className="dialog-rows">
          <div>
            <button
              type="button"
              className="button"
              onClick={() => {
                window.alert('Your session will end in 5 minutes.');
                setAlertResult('Alert closed');
              }}
            >
              Show alert
            </button>
            <p className="result">Alert result: {alertResult}</p>
          </div>
          <div>
            <button
              type="button"
              className="button"
              onClick={() => setConfirmResult(window.confirm('Archive this project?') ? 'Accepted' : 'Dismissed')}
            >
              Show confirm
            </button>
            <p className="result">Confirm result: {confirmResult}</p>
          </div>
          <div>
            <button
              type="button"
              className="button"
              onClick={() => {
                const answer = window.prompt('What should we call this project?', 'Untitled');
                setPromptResult(answer === null ? 'Dismissed' : `Answered "${answer}"`);
              }}
            >
              Show prompt
            </button>
            <p className="result">Prompt result: {promptResult}</p>
          </div>
        </div>
      </Exercise>

      <Exercise id="leave-guard" title="Page-leave guard">
        <p>While this is on, reloading or closing the page triggers the browser's own "leave site" dialog.</p>
        <Switch id="leave-guard-switch" label="Ask before leaving this page" checked={guard} onChange={setGuard} />
      </Exercise>

      <Exercise id="html-dialogs" title="HTML dialogs">
        <div className="button-row">
          <button type="button" className="button" onClick={() => setModal(true)}>
            Open modal
          </button>
          <button type="button" className="button" onClick={() => setDrawer(true)}>
            Open drawer
          </button>
        </div>
        <p className="result">{modalResult}</p>
      </Exercise>

      <Exercise id="toasts" title="Toasts">
        <div className="button-row">
          <button type="button" className="button" onClick={() => toast.success('Settings saved')}>
            Show success toast
          </button>
          <button type="button" className="button" onClick={() => toast.error('Could not save settings')}>
            Show error toast
          </button>
          <button
            type="button"
            className="button"
            onClick={() => toast.show('Copied to clipboard', { kind: 'info', duration: 1500 })}
          >
            Show brief toast
          </button>
        </div>
        <p className="muted">The brief toast vanishes after 1.5 seconds. The others stay for 4 seconds.</p>
      </Exercise>

      {modal ? (
        <Modal
          id="example-modal"
          title="Edit profile"
          onClose={() => {
            setModal(false);
            setNested(false);
          }}
          actions={
            <>
              <button type="button" className="button" onClick={() => setModal(false)}>
                Cancel
              </button>
              <button type="button" className="button" onClick={() => setNested(true)}>
                Delete profile
              </button>
              <button
                type="button"
                className="button button-primary"
                onClick={() => {
                  setModalResult('Profile saved');
                  setModal(false);
                }}
              >
                Save
              </button>
            </>
          }
        >
          <div className="field">
            <label htmlFor="modal-display-name">Display name</label>
            <input id="modal-display-name" type="text" autoComplete="off" defaultValue="Sample User" />
          </div>
          {nested ? (
            <Modal
              id="nested-modal"
              title="Delete profile?"
              onClose={() => setNested(false)}
              actions={
                <>
                  <button type="button" className="button" onClick={() => setNested(false)}>
                    Keep profile
                  </button>
                  <button
                    type="button"
                    className="button button-danger"
                    onClick={() => {
                      setModalResult('Profile deleted');
                      setNested(false);
                      setModal(false);
                    }}
                  >
                    Delete
                  </button>
                </>
              }
            >
              <p>This second dialog opens on top of the first one.</p>
            </Modal>
          ) : null}
        </Modal>
      ) : null}

      {drawer ? (
        <Modal
          id="filter-drawer"
          title="Filters"
          variant="drawer"
          onClose={() => setDrawer(false)}
          actions={
            <>
              <button type="button" className="button" onClick={() => setDrawer(false)}>
                Close
              </button>
              <button
                type="button"
                className="button button-primary"
                onClick={() => {
                  setModalResult(onlyOpen ? 'Filters applied: open orders only' : 'Filters applied: all orders');
                  setDrawer(false);
                }}
              >
                Apply filters
              </button>
            </>
          }
        >
          <label className="choice">
            <input type="checkbox" checked={onlyOpen} onChange={(event) => setOnlyOpen(event.target.checked)} />
            Open orders only
          </label>
        </Modal>
      ) : null}
    </PlaygroundPage>
  );
}
