import { useRef, useState } from 'react';
import type { DragEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { api, errorMessage } from '../api/client';
import type { Customer } from '../api/types';
import { Badge, LoadError, Tooltip } from '../components/Controls';
import { Copy } from '../components/Icons';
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
    </>
  );
}
