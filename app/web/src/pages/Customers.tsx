import { useEffect, useState } from 'react';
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
        <table className="table customers-table">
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
              <tr key={customer.id} className={selected.has(customer.id) ? 'is-selected' : undefined}>
                <td className="cell-check">
                  <input
                    type="checkbox"
                    aria-label={`Select ${customer.name}`}
                    checked={selected.has(customer.id)}
                    onChange={(event) => toggle(customer.id, event.target.checked)}
                  />
                </td>
                <th scope="row" className="cell-name">
                  <Link to={`/customers/${customer.id}`}>{customer.name}</Link>
                </th>
                <td>{customer.company}</td>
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
