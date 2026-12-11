import { useEffect, useRef, useState } from 'react';
import type { DragEvent, FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ApiError, api, errorMessage } from '../api/client';
import type { Customer } from '../api/types';
import { Badge, FieldError, LoadError, Tooltip } from '../components/Controls';
import { Copy } from '../components/Icons';
import { Modal } from '../components/Modal';
import { TabPanel, Tabs } from '../components/Tabs';
import { useToast } from '../components/Toasts';
import { countryName } from '../lib/countries';
import { capitalize, dueLabel, formatBytes, formatDate, formatMoney } from '../lib/format';
import { useLoad, useNow, useTitle } from '../lib/hooks';

const MAX_FILE_BYTES = 2 * 1024 * 1024;
const MAX_FILES = 5;

type TabId = 'overview' | 'orders' | 'files';
const TABS: Array<{ id: TabId; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'orders', label: 'Orders' },
  { id: 'files', label: 'Files' },
];

/**
 * "Change photo": the file input does not exist until the button is clicked. The click
 * creates a hidden `<input type="file" accept="image/*">`, opens the file chooser and removes
 * the input again, so a test has to use the `filechooser` event. The photo stays in the
 * browser (an object URL); nothing is uploaded.
 */
function CustomerPhoto({ name }: { name: string }) {
  const [photo, setPhoto] = useState<{ url: string; fileName: string } | null>(null);

  useEffect(() => {
    if (!photo) return;
    return () => URL.revokeObjectURL(photo.url);
  }, [photo]);

  const choose = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.hidden = true;
    const cleanUp = () => input.remove();
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      if (file && file.type.startsWith('image/')) setPhoto({ url: URL.createObjectURL(file), fileName: file.name });
      cleanUp();
    });
    input.addEventListener('cancel', cleanUp);
    document.body.append(input);
    input.click();
  };

  return (
    <div className="customer-photo">
      {photo ? (
        <img className="customer-photo-image" src={photo.url} alt={`Photo of ${name}`} width={96} height={96} />
      ) : (
        <div className="customer-photo-empty" aria-hidden="true">
          {name
            .split(' ')
            .map((part) => part[0])
            .join('')
            .slice(0, 2)}
        </div>
      )}
      <div>
        <button type="button" className="button button-small" onClick={choose}>
          Change photo
        </button>
        <p className="field-hint">{photo ? `Preview of ${photo.fileName}. Kept in this browser only.` : 'No photo yet.'}</p>
      </div>
    </div>
  );
}

type QuickEditField = 'name' | 'email';

/** "Quick edit": a modal dialog "Edit customer" with Name and Email, Save and Cancel. */
function QuickEditDialog({
  customer,
  etag,
  onClose,
  onSaved,
}: {
  customer: Customer;
  etag: string | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const toast = useToast();
  const [name, setName] = useState(customer.name);
  const [email, setEmail] = useState(customer.email);
  const [errors, setErrors] = useState<Partial<Record<QuickEditField, string>>>({});
  const [busy, setBusy] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const found: Partial<Record<QuickEditField, string>> = {};
    if (name.trim() === '') found.name = 'Enter a name.';
    if (email.trim() === '') found.email = 'Enter an email address.';
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setBusy(true);
    try {
      await api.patchCustomer(customer.id, { name: name.trim(), email: email.trim() }, etag);
      toast.success('Customer saved');
      onSaved();
    } catch (caught) {
      setBusy(false);
      if (caught instanceof ApiError && (caught.fields.name || caught.fields.email)) {
        setErrors({ name: caught.fields.name, email: caught.fields.email });
      } else if (caught instanceof ApiError && caught.code === 'duplicate_email') {
        setErrors({ email: caught.message });
      } else {
        toast.error(errorMessage(caught));
      }
    }
  };

  return (
    <Modal
      id="quick-edit-dialog"
      title="Edit customer"
      onClose={onClose}
      actions={
        <>
          <button type="button" className="button" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form="quick-edit-form" className="button button-primary" disabled={busy}>
            Save
          </button>
        </>
      }
    >
      <form id="quick-edit-form" onSubmit={(event) => void onSubmit(event)} noValidate>
        <div className="field">
          <label htmlFor="quick-edit-name">Name</label>
          <input
            id="quick-edit-name"
            type="text"
            maxLength={100}
            value={name}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? 'quick-edit-name-error' : undefined}
            onChange={(event) => setName(event.target.value)}
          />
          <FieldError id="quick-edit-name-error" message={errors.name} />
        </div>
        <div className="field">
          <label htmlFor="quick-edit-email">Email</label>
          <input
            id="quick-edit-email"
            type="email"
            value={email}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? 'quick-edit-email-error' : undefined}
            onChange={(event) => setEmail(event.target.value)}
          />
          <FieldError id="quick-edit-email-error" message={errors.email} />
        </div>
      </form>
    </Modal>
  );
}

function Overview({ customer }: { customer: Customer }) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(customer.email);
      setCopied(true);
      toast.success('Email copied');
    } catch {
      toast.error('Copying is not allowed in this browser.');
    }
  };

  return (
    <>
    <CustomerPhoto key={customer.id} name={customer.name} />
    <dl className="details">
      <div>
        <dt>Email</dt>
        <dd>
          <span>{customer.email}</span>{' '}
          <Tooltip id="copy-email-tooltip" text={copied ? 'Copied' : 'Copy the email address to the clipboard'}>
            {(describedBy) => (
              <button type="button" className="button button-small" aria-describedby={describedBy} onClick={() => void copyEmail()}>
                <Copy /> Copy email
              </button>
            )}
          </Tooltip>
        </dd>
      </div>
      <div>
        <dt>Phone</dt>
        <dd>{customer.phone || 'None'}</dd>
      </div>
      <div>
        <dt>Company</dt>
        <dd>{customer.company || 'None'}</dd>
      </div>
      <div>
        <dt>Country</dt>
        <dd>{countryName(customer.country)}</dd>
      </div>
      <div>
        <dt>Status</dt>
        <dd>
          <Badge tone={`status-${customer.status}`}>{capitalize(customer.status)}</Badge>
        </dd>
      </div>
      <div>
        <dt>Tier</dt>
        <dd>{capitalize(customer.tier)}</dd>
      </div>
      <div>
        <dt>Newsletter</dt>
        <dd>{customer.newsletter ? 'Subscribed' : 'Not subscribed'}</dd>
      </div>
      <div>
        <dt>Created</dt>
        <dd>{formatDate(customer.createdAt)}</dd>
      </div>
      <div>
        <dt>Updated</dt>
        <dd>{formatDate(customer.updatedAt)}</dd>
      </div>
      <div className="details-wide">
        <dt>Notes</dt>
        <dd className="pre-wrap">{customer.notes || 'None'}</dd>
      </div>
    </dl>
    </>
  );
}

function CustomerOrders({ customerId }: { customerId: string }) {
  const now = useNow();
  const orders = useLoad(`orders:${customerId}`, () => api.orders({ customerId }));
  if (orders.error) return <LoadError message={`Orders failed to load: ${errorMessage(orders.error)}`} onRetry={orders.reload} />;
  if (!orders.data) return <p className="muted">Loading orders...</p>;
  if (orders.data.length === 0) return <p>This customer has no orders.</p>;
  return (
    <table className="table table-compact">
      <caption className="visually-hidden">Orders of this customer</caption>
      <thead>
        <tr>
          <th scope="col">Order</th>
          <th scope="col">Status</th>
          <th scope="col">Due</th>
          <th scope="col" className="numeric">
            Total
          </th>
        </tr>
      </thead>
      <tbody>
        {orders.data.map((order) => (
          <tr key={order.id}>
            <th scope="row">
              <Link to={`/orders/${order.id}`}>{order.number}</Link>
            </th>
            <td>
              <Badge tone={`status-${order.status}`}>{capitalize(order.status)}</Badge>
            </td>
            <td>
              <span title={order.dueDate ? formatDate(order.dueDate) : undefined}>{dueLabel(order.dueDate, now)}</span>
            </td>
            <td className="numeric">{formatMoney(order.total)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Files({ customerId }: { customerId: string }) {
  const toast = useToast();
  const files = useLoad(`files:${customerId}`, () => api.attachments(customerId));
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const upload = async (picked: File[]) => {
    if (picked.length === 0) return;
    const tooBig = picked.find((file) => file.size > MAX_FILE_BYTES);
    if (tooBig) {
      setError(`${tooBig.name} is larger than 2 MB.`);
      return;
    }
    if (picked.length > MAX_FILES) {
      setError(`You can upload at most ${MAX_FILES} files at a time.`);
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await api.uploadAttachments(customerId, picked);
      toast.success(picked.length === 1 ? 'File uploaded' : `${picked.length} files uploaded`);
      files.reload();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragOver(false);
    void upload(Array.from(event.dataTransfer.files));
  };

  const remove = async (attachmentId: string) => {
    try {
      await api.deleteAttachment(customerId, attachmentId);
      toast.success('File removed');
      files.reload();
    } catch (caught) {
      toast.error(errorMessage(caught));
    }
  };

  return (
    <div className="files">
      <div className="field">
        <label htmlFor="file-input">Add files</label>
        <input
          ref={inputRef}
          id="file-input"
          type="file"
          multiple
          disabled={busy}
          aria-describedby={error ? 'file-error file-hint' : 'file-hint'}
          aria-invalid={error ? true : undefined}
          onChange={(event) => void upload(Array.from(event.target.files ?? []))}
        />
        <p id="file-hint" className="field-hint">
          Up to {MAX_FILES} files at a time, 2 MB each.
        </p>
      </div>
      <div
        className={dragOver ? 'drop-zone is-over' : 'drop-zone'}
        data-testid="file-drop-zone"
        onDragEnter={(event) => {
          event.preventDefault();
          setDragOver(true);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          event.dataTransfer.dropEffect = 'copy';
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
      >
        Drop files here to upload
      </div>
      {error ? (
        <p id="file-error" className="field-error" role="alert">
          {error}
        </p>
      ) : null}

      <h2 id="files-title">Attachments</h2>
      {files.error ? (
        <LoadError message={`Files failed to load: ${errorMessage(files.error)}`} onRetry={files.reload} />
      ) : !files.data ? (
        <p className="muted">Loading files...</p>
      ) : files.data.length === 0 ? (
        <p>No files yet.</p>
      ) : (
        <ul className="plain-list attachment-list" aria-labelledby="files-title">
          {files.data.map((file) => (
            <li key={file.id}>
              <span className="attachment-name">{file.fileName}</span>
              <span className="muted">{formatBytes(file.size)}</span>
              <a className="button button-small" href={api.attachmentDownloadUrl(customerId, file.id)} download={file.fileName}>
                Download
              </a>
              <button type="button" className="button button-small" onClick={() => void remove(file.id)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function CustomerDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const loaded = useLoad(`customer:${id}`, () => api.customer(id));
  const customer = loaded.data?.data;
  useTitle(customer ? customer.name : 'Customer');
  const [tab, setTab] = useState<TabId>('overview');
  const [quickEdit, setQuickEdit] = useState(false);

  if (loaded.error) {
    return (
      <>
        <div className="page-header">
          <h1>Customer</h1>
        </div>
        <LoadError message={`Customer failed to load: ${errorMessage(loaded.error)}`} onRetry={loaded.reload} />
        <p>
          <Link to="/customers">Back to customers</Link>
        </p>
      </>
    );
  }
  if (!customer) {
    return (
      <>
        <div className="page-header">
          <h1>Customer</h1>
        </div>
        <p className="muted">Loading customer...</p>
      </>
    );
  }

  const onDelete = async () => {
    // A native confirm() on purpose: the course handles browser dialogs here.
    if (!window.confirm(`Delete ${customer.name}? This cannot be undone.`)) return;
    try {
      await api.deleteCustomer(customer.id);
      toast.success('Customer deleted');
      navigate('/customers');
    } catch (caught) {
      toast.error(errorMessage(caught));
    }
  };

  return (
    <>
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <Link to="/customers">Customers</Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{customer.name}</span>
      </nav>
      <div className="page-header">
        <h1>{customer.name}</h1>
        <div className="page-actions">
          <button type="button" className="button" onClick={() => setQuickEdit(true)}>
            Quick edit
          </button>
          <Link to={`/customers/${customer.id}/edit`} className="button">
            Edit
          </Link>
          <button type="button" className="button button-danger" onClick={() => void onDelete()}>
            Delete customer
          </button>
        </div>
      </div>

      <Tabs idPrefix="customer" label="Customer sections" tabs={TABS} active={tab} onChange={setTab} />
      {tab === 'overview' ? (
        <TabPanel idPrefix="customer" id="overview">
          <Overview customer={customer} />
        </TabPanel>
      ) : null}
      {tab === 'orders' ? (
        <TabPanel idPrefix="customer" id="orders">
          <CustomerOrders customerId={customer.id} />
        </TabPanel>
      ) : null}
      {tab === 'files' ? (
        <TabPanel idPrefix="customer" id="files">
          <Files customerId={customer.id} />
        </TabPanel>
      ) : null}
      {quickEdit ? (
        <QuickEditDialog
          customer={customer}
          etag={loaded.data?.etag ?? null}
          onClose={() => setQuickEdit(false)}
          onSaved={() => {
            setQuickEdit(false);
            loaded.reload();
          }}
        />
      ) : null}
    </>
  );
}
