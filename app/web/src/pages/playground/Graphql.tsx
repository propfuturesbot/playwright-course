import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { api, errorMessage } from '../../api/client';
import type { GraphqlResult } from '../../api/types';
import { capitalize } from '../../lib/format';
import { Exercise, PlaygroundPage } from './Index';

// Every read on this page goes through POST /api/graphql, one named operation each:
// Viewer, DirectoryStats and Customers. All three share one address, so only the
// operation name in the request body tells them apart.

const VIEWER = `query Viewer { me { name role } workspace { name } }`;
const STATS = `query DirectoryStats { stats { customers activeCustomers openOrders products } }`;
const CUSTOMERS = `query Customers($q: String, $pageSize: Int) {
  customers(q: $q, pageSize: $pageSize) { total items { id name company email status } }
}`;

interface Viewer { me: { name: string; role: string }; workspace: { name: string } }
interface Stats { stats: { customers: number; activeCustomers: number; openOrders: number; products: number } }
interface CustomerItem { id: string; name: string; company: string; email: string; status: string }
interface Customers { customers: { total: number; items: CustomerItem[] } }

/** The data of a GraphQL result, or an Error with the first message from `errors`. */
function dataOf<T>(result: GraphqlResult<T>): T {
  if (result.errors?.length || !result.data) throw new Error(result.errors?.[0]?.message ?? 'The query returned no data.');
  return result.data;
}

export function GraphqlPage() {
  const [viewer, setViewer] = useState<Viewer | null>(null);
  const [stats, setStats] = useState<Stats['stats'] | null>(null);
  const [customers, setCustomers] = useState<Customers['customers'] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const loadCustomers = useCallback((q: string) => {
    api
      .graphql<Customers>('Customers', CUSTOMERS, { q: q || null, pageSize: 10 })
      .then((result) => setCustomers(dataOf(result).customers))
      .catch((caught: unknown) => setError(errorMessage(caught)));
  }, []);

  useEffect(() => {
    const fail = (caught: unknown) => setError(errorMessage(caught));
    api.graphql<Viewer>('Viewer', VIEWER).then((result) => setViewer(dataOf(result))).catch(fail);
    api.graphql<Stats>('DirectoryStats', STATS).then((result) => setStats(dataOf(result).stats)).catch(fail);
    loadCustomers('');
  }, [loadCustomers]);

  const onSearch = (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setCustomers(null);
    loadCustomers(search.trim());
  };

  return (
    <PlaygroundPage
      title="GraphQL directory"
      intro="The same customers as the Customers page, read through the GraphQL endpoint. Every request goes to one address."
    >
      {error ? (
        <p className="notice notice-error" role="alert">
          {error}
        </p>
      ) : null}
      <Exercise id="gql-summary" title="Summary">
        <p data-testid="gql-viewer">
          {viewer ? `Signed in as ${viewer.me.name} (${capitalize(viewer.me.role)}) in ${viewer.workspace.name}` : 'Loading...'}
        </p>
        <p data-testid="gql-stats">
          {stats
            ? `${stats.customers} customers (${stats.activeCustomers} active), ${stats.openOrders} open orders, ${stats.products} products`
            : 'Loading...'}
        </p>
      </Exercise>
      <Exercise id="gql-customers" title="Customers">
        <form className="button-row" role="search" aria-label="Directory" onSubmit={onSearch}>
          <label htmlFor="gql-search" className="visually-hidden">
            Search the directory
          </label>
          <input
            id="gql-search"
            type="search"
            placeholder="Name, email or company"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <button type="submit" className="button">
            Search
          </button>
        </form>
        <p className="muted">
          {customers ? `${customers.total} ${customers.total === 1 ? 'customer' : 'customers'} found` : 'Loading customers...'}
        </p>
        <div className="table-wrap" aria-busy={customers === null}>
          <table className="table">
            <caption className="visually-hidden">Directory customers</caption>
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Company</th>
                <th scope="col">Email</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {customers?.items.map((customer) => (
                <tr key={customer.id}>
                  <th scope="row">{customer.name}</th>
                  <td>{customer.company}</td>
                  <td>{customer.email}</td>
                  <td>{capitalize(customer.status)}</td>
                </tr>
              ))}
              {customers && customers.items.length === 0 ? (
                <tr>
                  <td colSpan={4} className="empty-state">
                    No customers found.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </Exercise>
    </PlaygroundPage>
  );
}
