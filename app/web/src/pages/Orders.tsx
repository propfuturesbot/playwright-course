import { Link, useSearchParams } from 'react-router';
import { api, errorMessage } from '../api/client';
import type { OrderStatus } from '../api/types';
import { Badge, LoadError } from '../components/Controls';
import { TabPanel, Tabs } from '../components/Tabs';
import { capitalize, dueLabel, formatDate, formatMoney } from '../lib/format';
import { useLoad, useNow, useTitle } from '../lib/hooks';

type Filter = 'all' | OrderStatus;

const FILTERS: Array<{ id: Filter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'draft', label: 'Draft' },
  { id: 'placed', label: 'Placed' },
  { id: 'paid', label: 'Paid' },
  { id: 'shipped', label: 'Shipped' },
  { id: 'cancelled', label: 'Cancelled' },
];

export function OrdersPage() {
  useTitle('Orders');
  const now = useNow();
  const [params, setParams] = useSearchParams();
  const statusParam = params.get('status') as Filter | null;
  const filter: Filter = statusParam && FILTERS.some((item) => item.id === statusParam) ? statusParam : 'all';

  const list = useLoad(`orders:${filter}`, () => api.orders(filter === 'all' ? {} : { status: filter }));
  const orders = list.data ?? [];

  return (
    <>
      <div className="page-header">
        <h1>Orders</h1>
        <div className="page-actions">
          <Link to="/orders/new" className="button button-primary">
            New order
          </Link>
        </div>
      </div>

      <Tabs
        idPrefix="orders"
        label="Filter orders by status"
        tabs={FILTERS}
        active={filter}
        onChange={(id) => setParams(id === 'all' ? {} : { status: id }, { replace: true })}
      />
      <TabPanel idPrefix="orders" id={filter}>
        {list.error ? <LoadError message={`Orders failed to load: ${errorMessage(list.error)}`} onRetry={list.reload} /> : null}
        <div className="table-wrap" aria-busy={list.loading}>
          <table className="table">
            <caption className="visually-hidden">Orders</caption>
            <thead>
              <tr>
                <th scope="col">Order</th>
                <th scope="col">Customer</th>
                <th scope="col">Status</th>
                <th scope="col">Priority</th>
                <th scope="col">Due</th>
                <th scope="col" className="numeric">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <th scope="row">
                    <Link to={`/orders/${order.id}`}>{order.number}</Link>
                  </th>
                  <td>{order.customerName}</td>
                  <td>
                    <Badge tone={`status-${order.status}`}>{capitalize(order.status)}</Badge>
                  </td>
                  <td>
                    <Badge tone={`priority-${order.priority}`}>{capitalize(order.priority)}</Badge>
                  </td>
                  <td>
                    <span className="due" title={order.dueDate ? formatDate(order.dueDate) : undefined}>
                      {dueLabel(order.dueDate, now)}
                    </span>
                  </td>
                  <td className="numeric">{formatMoney(order.total)}</td>
                </tr>
              ))}
              {list.data && orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty-state">
                    No orders with this status.
                  </td>
                </tr>
              ) : null}
              {!list.data && !list.error ? (
                <tr>
                  <td colSpan={6} className="empty-state">
                    Loading orders...
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </TabPanel>
    </>
  );
}
