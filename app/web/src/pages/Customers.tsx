import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { api, errorMessage } from '../api/client';
import type { Customer, CustomerQuery, CustomerSort, SortOrder } from '../api/types';
import { Combobox } from '../components/Combobox';
import { Badge, LoadError } from '../components/Controls';
import { Dots, SortBoth, SortDown, SortUp } from '../components/Icons';
import { MenuButton } from '../components/MenuButton';
import { ConfirmDialog } from '../components/Modal';
import { useToast } from '../components/Toasts';
import { COUNTRY_OPTIONS, countryName } from '../lib/countries';
import { capitalize, formatDate } from '../lib/format';
import { useDebounced, useLoad, useTitle } from '../lib/hooks';

const SORTS: CustomerSort[] = ['name', 'company', 'createdAt', 'status'];
const PAGE_SIZES = [10, 25, 50];
const COUNTRY_FILTER_OPTIONS = [{ value: '', label: 'Any country' }, ...COUNTRY_OPTIONS];

interface Column {
  key: string;
  label: string;
  sort?: CustomerSort;
}

const COLUMNS: Column[] = [
  { key: 'name', label: 'Name', sort: 'name' },
  { key: 'company', label: 'Company', sort: 'company' },
  { key: 'email', label: 'Email' },
  { key: 'country', label: 'Country' },
  { key: 'status', label: 'Status', sort: 'status' },
  { key: 'tier', label: 'Tier' },
  { key: 'created', label: 'Created', sort: 'createdAt' },
];

function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

type PendingDelete = { kind: 'one'; customer: Customer } | { kind: 'bulk'; ids: string[] };

/** Clicks on these keep their own meaning; modifier-click row selection ignores them. */
const INTERACTIVE = 'a, button, input, select, textarea, label, [role="menu"]';

interface RowMenu {
  customer: Customer;
  x: number;
  y: number;
}

/**
 * Right-click menu of a table row (role="menu"). Mirrors the row's own actions: Open, Edit,
 * and Copy email. Arrow keys move, Escape or a click outside closes it.
 */
function RowContextMenu({
  menu,
  onClose,
  onOpen,
  onEdit,
  onCopyEmail,
}: {
  menu: RowMenu;
  onClose: () => void;
  onOpen: () => void;
  onEdit: () => void;
  onCopyEmail: () => void;
}) {
  const ref = useRef<HTMLUListElement>(null);

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    const onPointerDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) onClose();
    };
    const onScroll = () => onClose();
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [menu, onClose]);

  const onKeyDown = (event: ReactKeyboardEvent<HTMLUListElement>) => {
    const items = Array.from(ref.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
    const index = items.indexOf(document.activeElement as HTMLElement);
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      items[(index + 1) % items.length]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      items[(index - 1 + items.length) % items.length]?.focus();
    } else if (event.key === 'Escape' || event.key === 'Tab') {
      event.preventDefault();
      onClose();
    }
  };

  const actions: Array<{ label: string; run: () => void }> = [
    { label: 'Open', run: onOpen },
    { label: 'Edit', run: onEdit },
    { label: 'Copy email', run: onCopyEmail },
  ];

  return (
    <ul
      ref={ref}
      className="context-menu row-context-menu"
      role="menu"
      aria-label={`Context menu for ${menu.customer.name}`}
      style={{ left: menu.x, top: menu.y }}
      onKeyDown={onKeyDown}
    >
      {actions.map((action) => (
        <li key={action.label} role="none">
          <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            onClick={() => {
              onClose();
              action.run();
            }}
          >
            {action.label}
          </button>
        </li>
      ))}
    </ul>
  );
}

export function CustomersPage() {
  useTitle('Customers');
  const toast = useToast();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();

  // The URL holds the whole table state, so a link reproduces the same view.
  const page = Math.max(1, Number.parseInt(params.get('page') ?? '1', 10) || 1);
  const pageSizeParam = Number.parseInt(params.get('pageSize') ?? '10', 10);
  const pageSize = PAGE_SIZES.includes(pageSizeParam) ? pageSizeParam : 10;
  const sortParam = params.get('sort') as CustomerSort | null;
  const sort: CustomerSort = sortParam && SORTS.includes(sortParam) ? sortParam : 'name';
  const order: SortOrder = params.get('order') === 'desc' ? 'desc' : 'asc';
  const q = params.get('q') ?? '';
  const status = params.get('status') ?? '';
  const tier = params.get('tier') ?? '';
  const country = params.get('country') ?? '';

  const update = (changes: Record<string, string | number | null>, keepPage = false) => {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (!keepPage) next.delete('page');
        for (const [key, value] of Object.entries(changes)) {
          if (value === null || value === '') next.delete(key);
          else next.set(key, String(value));
        }
        return next;
      },
      { replace: true },
    );
  };

  // Search box: local text, written to the URL 300 ms after typing stops.
  const [search, setSearch] = useState(q);
  const debouncedSearch = useDebounced(search, 300);
  useEffect(() => {
    if (debouncedSearch !== q) update({ q: debouncedSearch });
    // Only react to the debounced text; `q` and `update` change with it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  const query: CustomerQuery = { page, pageSize, sort, order, q, status, tier, country };
  const list = useLoad(JSON.stringify(query), () => api.customers(query));
  const items = list.data?.items ?? [];
  const total = list.data?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));

  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  // The row a Shift+click range starts from: the last row selected by a click.
  const [anchorId, setAnchorId] = useState<string | null>(null);
  const [rowMenu, setRowMenu] = useState<RowMenu | null>(null);
  const [editing, setEditing] = useState<{ id: string; draft: string } | null>(null);
  const [truncated, setTruncated] = useState<ReadonlySet<string>>(new Set());
  const [companyTip, setCompanyTip] = useState<{ id: string; text: string; x: number; y: number } | null>(null);
  const tableRef = useRef<HTMLTableElement>(null);
  const closeRowMenu = useCallback(() => setRowMenu(null), []);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);
  const [busy, setBusy] = useState(false);

  // Selection only counts rows that are on the current page.
  const selectedIds = items.filter((customer) => selected.has(customer.id)).map((customer) => customer.id);
  const allSelected = items.length > 0 && selectedIds.length === items.length;

  const toggle = (id: string, checked: boolean) => {
    setSelected((previous) => {
      const next = new Set(previous);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
    if (checked) setAnchorId(id);
  };

  // Which company names do not fit their cell (CSS ellipsis)? Those get a tab stop and a tooltip.
  useEffect(() => {
    const table = tableRef.current;
    if (!table || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      const ids = new Set<string>();
      for (const span of table.querySelectorAll<HTMLElement>('[data-company-of]')) {
        if (span.scrollWidth > span.clientWidth + 1) ids.add(span.dataset.companyOf ?? '');
      }
      setTruncated((previous) =>
        previous.size === ids.size && [...ids].every((id) => previous.has(id)) ? previous : ids,
      );
    };
    const observer = new ResizeObserver(measure);
    observer.observe(table);
    for (const span of table.querySelectorAll('[data-company-of]')) observer.observe(span);
    return () => observer.disconnect();
  }, [list.data, editing]);

  const showCompanyTip = (element: HTMLElement, customer: Customer) => {
    if (element.scrollWidth <= element.clientWidth + 1) return;
    const box = element.getBoundingClientRect();
    setCompanyTip({ id: customer.id, text: customer.company, x: box.left, y: box.bottom + 6 });
  };

  /** Shift+click: select the range from the anchor row. Control/Meta+click: toggle one row. */
  const onRowClick = (event: ReactMouseEvent<HTMLTableRowElement>, customer: Customer) => {
    const toggleKey = event.ctrlKey || event.metaKey;
    if (!event.shiftKey && !toggleKey) return;
    // Shift+click on a row's own checkbox extends the range too (its change event has already checked it).
    const onRowBox = event.shiftKey && (event.target as HTMLElement).matches('input.row-select');
    if (!onRowBox && (event.target as HTMLElement).closest(INTERACTIVE)) return;
    if (!onRowBox) event.preventDefault();
    if (event.shiftKey) {
      const from = items.findIndex((row) => row.id === anchorId);
      const to = items.findIndex((row) => row.id === customer.id);
      if (from === -1) {
        toggle(customer.id, true);
        return;
      }
      const [start, end] = from < to ? [from, to] : [to, from];
      setSelected((previous) => {
        const next = new Set(previous);
        for (const row of items.slice(start, end + 1)) next.add(row.id);
        return next;
      });
    } else {
      const checked = !selected.has(customer.id);
      toggle(customer.id, checked);
      if (!checked) setAnchorId(customer.id);
    }
  };

  const onRowContextMenu = (event: ReactMouseEvent<HTMLTableRowElement>, customer: Customer) => {
    if ((event.target as HTMLElement).closest('input, textarea, select')) return;
    event.preventDefault();
    // macOS turns Control+click into a context menu event: treat it as the toggle click it is.
    if (event.button === 0 && event.ctrlKey) {
      if (!(event.target as HTMLElement).closest(INTERACTIVE)) toggle(customer.id, !selected.has(customer.id));
      return;
    }
    setRowMenu({ customer, x: event.clientX, y: event.clientY });
  };

  const copyEmail = async (customer: Customer) => {
    try {
      await navigator.clipboard.writeText(customer.email);
      toast.success('Email copied');
    } catch {
      toast.error('Copying is not allowed in this browser.');
    }
  };

  const saveCompany = async (customer: Customer, value: string) => {
    setEditing(null);
    const company = value.trim();
    if (company === customer.company) return;
    try {
      await api.patchCustomer(customer.id, { company });
      toast.success('Company saved');
      list.reload();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const onSort = (column: CustomerSort) => {
    if (sort === column) update({ sort: column, order: order === 'asc' ? 'desc' : 'asc' });
    else update({ sort: column, order: 'asc' });
  };

  const runBulk = async (action: 'activate' | 'deactivate' | 'delete', ids: string[]) => {
    setBusy(true);
    try {
      const result = await api.bulkCustomers(ids, action);
      const done = result.affected.length;
      const count = `${done} ${done === 1 ? 'customer' : 'customers'}`;
      const verb = action === 'activate' ? 'activated' : action === 'deactivate' ? 'deactivated' : 'deleted';
      if (result.skipped.length > 0) {
        toast.show(`${count} ${verb}, ${result.skipped.length} skipped`, { kind: done > 0 ? 'info' : 'error' });
      } else {
        toast.success(`${count} ${verb}`);
      }
      setSelected(new Set());
      list.reload();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
      setPendingDelete(null);
    }
  };

  const deleteOne = async (customer: Customer) => {
    setBusy(true);
    try {
      await api.deleteCustomer(customer.id);
      toast.success('Customer deleted');
      list.reload();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
      setPendingDelete(null);
    }
  };

  const exportCsv = async () => {
    try {
      const blob = await api.exportCustomersCsv({ sort, order, q, status, tier, country });
      downloadBlob(blob, 'customers.csv');
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const first = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);

  return (
    <>
      <div className="page-header">
        <h1>Customers</h1>
        <div className="page-actions">
          <button type="button" className="button" onClick={() => void exportCsv()}>
            Export CSV
          </button>
          <Link to="/customers/new" className="button button-primary">
            New customer
          </Link>
        </div>
      </div>

      <form className="filters" role="search" aria-label="Customer filters" onSubmit={(event) => event.preventDefault()}>
        <div className="field">
          <label htmlFor="customer-search">Search customers</label>
          <input
            id="customer-search"
            type="search"
            value={search}
            placeholder="Name, email or company"
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="filter-status">Status</label>
          <select id="filter-status" value={status} onChange={(event) => update({ status: event.target.value })}>
            <option value="">Any status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="lead">Lead</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="filter-tier">Tier</label>
          <select id="filter-tier" value={tier} onChange={(event) => update({ tier: event.target.value })}>
            <option value="">Any tier</option>
            <option value="standard">Standard</option>
            <option value="gold">Gold</option>
            <option value="platinum">Platinum</option>
          </select>
        </div>
        <Combobox
          id="filter-country"
          label="Country"
          value={country}
          options={COUNTRY_FILTER_OPTIONS}
          onChange={(value) => update({ country: value })}
        />
      </form>

      {selectedIds.length > 0 ? (
        <div className="bulk-bar" role="region" aria-label="Bulk actions">
          <span className="bulk-count">{selectedIds.length} selected</span>
          <button type="button" className="button" disabled={busy} onClick={() => void runBulk('activate', selectedIds)}>
            Activate
          </button>
          <button
            type="button"
            className="button"
            disabled={busy}
            onClick={() => void runBulk('deactivate', selectedIds)}
          >
            Deactivate
          </button>
          <button
            type="button"
            className="button button-danger"
            disabled={busy}
            onClick={() => setPendingDelete({ kind: 'bulk', ids: selectedIds })}
          >
            Delete
          </button>
        </div>
      ) : null}

      {list.error ? <LoadError message={`Customers failed to load: ${errorMessage(list.error)}`} onRetry={list.reload} /> : null}

      <div className="table-wrap" aria-busy={list.loading}>
        <table className="table customers-table" ref={tableRef}>
          <caption className="visually-hidden">Customers</caption>
          <thead>
            <tr>
              <th scope="col" className="cell-check">
                <input
                  type="checkbox"
                  aria-label="Select all customers on this page"
                  checked={allSelected}
                  disabled={items.length === 0}
                  onChange={(event) => {
                    const checked = event.target.checked;
                    setSelected((previous) => {
                      const next = new Set(previous);
                      for (const customer of items) {
                        if (checked) next.add(customer.id);
                        else next.delete(customer.id);
                      }
                      return next;
                    });
                  }}
                />
              </th>
              {COLUMNS.map((column) =>
                column.sort ? (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={sort === column.sort ? (order === 'asc' ? 'ascending' : 'descending') : 'none'}
                  >
                    <button type="button" className="sort-button" onClick={() => onSort(column.sort as CustomerSort)}>
                      {column.label}
                      {sort === column.sort ? order === 'asc' ? <SortUp /> : <SortDown /> : <SortBoth />}
                    </button>
                  </th>
                ) : (
                  <th key={column.key} scope="col">
                    {column.label}
                  </th>
                ),
              )}
              <th scope="col" className="cell-actions">
                <span className="visually-hidden">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((customer) => (
              <tr
                key={customer.id}
                className={selected.has(customer.id) ? 'is-selected' : undefined}
                onMouseDown={(event) => {
                  // Shift+click would select text; the click selects rows instead.
                  if (event.shiftKey && !(event.target as HTMLElement).closest(INTERACTIVE)) event.preventDefault();
                }}
                onClick={(event) => onRowClick(event, customer)}
                onContextMenu={(event) => onRowContextMenu(event, customer)}
              >
                <td className="cell-check">
                  <input
                    type="checkbox"
                    className="row-select"
                    aria-label={`Select ${customer.name}`}
                    checked={selected.has(customer.id)}
                    onChange={(event) => toggle(customer.id, event.target.checked)}
                  />
                </td>
                <th scope="row" className="cell-name">
                  <Link to={`/customers/${customer.id}`}>{customer.name}</Link>
                </th>
                <td
                  className="cell-company"
                  onDoubleClick={(event) => {
                    if ((event.target as HTMLElement).closest('input')) return;
                    setCompanyTip(null);
                    setEditing({ id: customer.id, draft: customer.company });
                  }}
                >
                  {editing?.id === customer.id ? (
                    <input
                      type="text"
                      className="cell-input"
                      aria-label={`Company for ${customer.name}`}
                      autoFocus
                      maxLength={100}
                      value={editing.draft}
                      onChange={(event) => setEditing({ id: customer.id, draft: event.target.value })}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                          event.preventDefault();
                          void saveCompany(customer, editing.draft);
                        } else if (event.key === 'Escape') {
                          event.preventDefault();
                          setEditing(null);
                        }
                      }}
                      onBlur={() => setEditing(null)}
                    />
                  ) : (
                    <span
                      className="truncate"
                      data-company-of={customer.id}
                      title={customer.company || undefined}
                      tabIndex={truncated.has(customer.id) ? 0 : undefined}
                      aria-describedby={companyTip?.id === customer.id ? 'company-tooltip' : undefined}
                      onMouseEnter={(event) => showCompanyTip(event.currentTarget, customer)}
                      onMouseLeave={() => setCompanyTip(null)}
                      onFocus={(event) => showCompanyTip(event.currentTarget, customer)}
                      onBlur={() => setCompanyTip(null)}
                      onKeyDown={(event) => {
                        if (event.key === 'Escape') setCompanyTip(null);
                      }}
                    >
                      {customer.company}
                    </span>
                  )}
                </td>
                <td>{customer.email}</td>
                <td>{countryName(customer.country)}</td>
                <td>
                  <Badge tone={`status-${customer.status}`}>{capitalize(customer.status)}</Badge>
                </td>
                <td>{capitalize(customer.tier)}</td>
                <td>{formatDate(customer.createdAt)}</td>
                <td className="cell-actions">
                  <MenuButton
                    id={`customer-actions-${customer.id}`}
                    label={`Actions for ${customer.name}`}
                    className="icon-button"
                    align="right"
                    items={[
                      { label: 'Edit', onSelect: () => navigate(`/customers/${customer.id}/edit`) },
                      { label: 'Delete', onSelect: () => setPendingDelete({ kind: 'one', customer }) },
                    ]}
                  >
                    <Dots />
                  </MenuButton>
                </td>
              </tr>
            ))}
            {list.data && items.length === 0 ? (
              <tr>
                <td colSpan={COLUMNS.length + 2} className="empty-state">
                  No customers match your filters.
                </td>
              </tr>
            ) : null}
            {!list.data && !list.error ? (
              <tr>
                <td colSpan={COLUMNS.length + 2} className="empty-state">
                  Loading customers...
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {companyTip ? (
        <div id="company-tooltip" role="tooltip" className="tooltip tooltip-fixed" style={{ left: companyTip.x, top: companyTip.y }}>
          {companyTip.text}
        </div>
      ) : null}
      {rowMenu ? (
        <RowContextMenu
          menu={rowMenu}
          onClose={closeRowMenu}
          onOpen={() => navigate(`/customers/${rowMenu.customer.id}`)}
          onEdit={() => navigate(`/customers/${rowMenu.customer.id}/edit`)}
          onCopyEmail={() => void copyEmail(rowMenu.customer)}
        />
      ) : null}

      <div className="table-footer">
        <p className="row-count">
          {total === 0 ? 'Showing 0 customers' : `Showing ${first} to ${last} of ${total} customers`}
        </p>
        <nav className="pagination" aria-label="Pagination">
          <div className="field field-inline">
            <label htmlFor="page-size">Rows per page</label>
            <select id="page-size" value={pageSize} onChange={(event) => update({ pageSize: event.target.value })}>
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            className="button"
            disabled={page <= 1}
            onClick={() => update({ page: page - 1 }, true)}
          >
            Previous
          </button>
          <span className="page-indicator">
            Page {Math.min(page, pageCount)} of {pageCount}
          </span>
          <button
            type="button"
            className="button"
            disabled={page >= pageCount}
            onClick={() => update({ page: page + 1 }, true)}
          >
            Next
          </button>
        </nav>
      </div>

      {pendingDelete?.kind === 'bulk' ? (
        <ConfirmDialog
          id="bulk-delete-dialog"
          title={`Delete ${pendingDelete.ids.length} ${pendingDelete.ids.length === 1 ? 'customer' : 'customers'}?`}
          message="This cannot be undone. Customers with open orders are skipped."
          confirmLabel="Delete"
          danger
          busy={busy}
          onConfirm={() => void runBulk('delete', pendingDelete.ids)}
          onCancel={() => setPendingDelete(null)}
        />
      ) : null}
      {pendingDelete?.kind === 'one' ? (
        <ConfirmDialog
          id="customer-delete-dialog"
          title={`Delete ${pendingDelete.customer.name}?`}
          message="This cannot be undone."
          confirmLabel="Delete"
          danger
          busy={busy}
          onConfirm={() => void deleteOne(pendingDelete.customer)}
          onCancel={() => setPendingDelete(null)}
        />
      ) : null}
    </>
  );
}
