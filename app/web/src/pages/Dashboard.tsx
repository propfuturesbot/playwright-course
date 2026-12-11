import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { api, errorMessage } from '../api/client';
import type { Order, Task } from '../api/types';
import { Badge } from '../components/Controls';
import { Close } from '../components/Icons';
import { capitalize, daysUntil, formatDate, formatMoney, formatNumber } from '../lib/format';
import { useLoad, useNow, useTitle } from '../lib/hooks';

interface Stats {
  customers: number;
  openOrders: number;
  revenueThisMonth: number;
  tasksDue: number;
  recentOrders: Order[];
}

function sameUtcMonth(iso: string, now: number): boolean {
  const date = new Date(iso);
  const today = new Date(now);
  return date.getUTCFullYear() === today.getUTCFullYear() && date.getUTCMonth() === today.getUTCMonth();
}

/** The stat cards are computed in the browser from the list endpoints. */
async function loadStats(now: number): Promise<Stats> {
  const [customers, orders, tasks] = await Promise.all([api.customers({ page: 1, pageSize: 10 }), api.orders(), api.tasks()]);
  const openOrders = orders.filter((order) => order.status === 'placed' || order.status === 'paid').length;
  const revenueThisMonth = orders
    .filter((order) => (order.status === 'paid' || order.status === 'shipped') && sameUtcMonth(order.createdAt, now))
    .reduce((sum, order) => sum + order.total, 0);
  const tasksDue = tasks.filter((task: Task) => {
    if (task.column === 'done' || !task.dueDate) return false;
    const days = daysUntil(task.dueDate, now);
    return days !== null && days <= 0;
  }).length;
  const recentOrders = [...orders]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.number.localeCompare(a.number))
    .slice(0, 5);
  return { customers: customers.total, openOrders, revenueThisMonth, tasksDue, recentOrders };
}

function StatCard({ id, label, value }: { id: string; label: string; value: string | undefined }) {
  const loading = value === undefined;
  return (
    <div className="stat-card" role="group" aria-labelledby={`${id}-label`} aria-busy={loading}>
      <div id={`${id}-label`} className="stat-label">
        {label}
      </div>
      {loading ? (
        <div className="skeleton skeleton-stat" data-testid="stat-skeleton">
          <span className="visually-hidden">Loading</span>
        </div>
      ) : (
        <div className="stat-value">
          {value}
        </div>
      )}
    </div>
  );
}

function SalesReportPanel() {
  const report = useLoad('sales', () => api.salesReport());
  const [status, setStatus] = useState<'running' | 'ready' | 'unknown'>('running');

  // Poll the report status once a second until it says "ready".
  useEffect(() => {
    let live = true;
    let timer: number | undefined;
    const poll = () => {
      api.reportStatus().then(
        (result) => {
          if (!live) return;
          setStatus(result.status);
          if (result.status !== 'ready') timer = window.setTimeout(poll, 1000);
        },
        () => {
          if (live) setStatus('unknown');
        },
      );
    };
    poll();
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, []);

  const statusText = status === 'ready' ? 'Ready' : status === 'running' ? 'Running' : 'Unknown';

  return (
    <section className="panel" aria-labelledby="sales-title">
      <div className="panel-header">
        <h2 id="sales-title">Sales report</h2>
        <span className="report-status" data-testid="report-status">
          <span className="visually-hidden">Report status: </span>
          <Badge tone={status === 'ready' ? 'green' : 'amber'}>{statusText}</Badge>
        </span>
      </div>
      {report.error ? (
        <div className="notice notice-error" role="alert">
          <p>Sales report failed to load: {errorMessage(report.error)}</p>
          <button type="button" className="button" onClick={report.reload}>
            Try again
          </button>
        </div>
      ) : report.loading || !report.data ? (
        <div className="spinner-row">
          <div className="spinner" role="progressbar" aria-label="Loading sales report" />
          <span aria-hidden="true">Loading sales report...</span>
        </div>
      ) : (
        <table className="table table-compact">
          <caption className="visually-hidden">Sales by category</caption>
          <thead>
            <tr>
              <th scope="col">Category</th>
              <th scope="col" className="numeric">
                Orders
              </th>
              <th scope="col" className="numeric">
                Units
              </th>
              <th scope="col" className="numeric">
                Revenue
              </th>
            </tr>
          </thead>
          <tbody>
            {report.data.rows.map((row) => (
              <tr key={row.category}>
                <th scope="row">{row.category}</th>
                <td className="numeric">{formatNumber(row.orders)}</td>
                <td className="numeric">{formatNumber(row.units)}</td>
                <td className="numeric">{formatMoney(row.revenue)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Total</th>
              <td className="numeric">{formatNumber(report.data.totals.orders)}</td>
              <td className="numeric">{formatNumber(report.data.totals.units)}</td>
              <td className="numeric">{formatMoney(report.data.totals.revenue)}</td>
            </tr>
          </tfoot>
        </table>
      )}
    </section>
  );
}

function RatesWidget() {
  const rates = useLoad('rates', () => api.rates());
  return (
    <section className="panel" aria-labelledby="rates-title">
      <h2 id="rates-title">Exchange rates</h2>
      {rates.error ? (
        <p className="widget-error" role="alert">
          Rates are unavailable.
        </p>
      ) : !rates.data ? (
        <p className="muted">Loading rates...</p>
      ) : (
        <>
          <ul className="plain-list rates-list">
            {Object.entries(rates.data.rates)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([currency, rate]) => (
                <li key={currency}>
                  <span>
                    {rates.data?.base} to {currency}
                  </span>
                  <span>{rate.toFixed(4)}</span>
                </li>
              ))}
          </ul>
          <p className="muted">As of {formatDate(rates.data.asOf)}</p>
        </>
      )}
    </section>
  );
}

function WeatherWidget() {
  const weather = useLoad('weather', () => api.weather());
  return (
    <section className="panel" aria-labelledby="weather-title">
      <h2 id="weather-title">Weather</h2>
      {weather.error ? (
        <p className="widget-error" role="alert">
          Weather is unavailable.
        </p>
      ) : !weather.data ? (
        <p className="muted">Loading weather...</p>
      ) : (
        <p className="weather-line">
          <span className="weather-temp">{Math.round(weather.data.temperatureC)} °C</span>{' '}
          <span>
            {weather.data.condition} in {weather.data.city}
          </span>
        </p>
      )}
    </section>
  );
}

const UPGRADE_NOTICE_KEY = 'orderly.upgradeNotice';

function noticeDismissed(): boolean {
  try {
    return window.localStorage.getItem(UPGRADE_NOTICE_KEY) === 'dismissed';
  } catch {
    return false;
  }
}

/**
 * A dismissible notice: a region named "Upgrade notice". Its "See plans" link has a role
 * (link), a name (its text) and a `title` ("Compare plans"), so getByRole and getByTitle both
 * find it. Dismissing it is remembered in localStorage `orderly.upgradeNotice`.
 */
function UpgradeNotice() {
  const [hidden, setHidden] = useState(noticeDismissed);
  if (hidden) return null;
  return (
    <section className="notice notice-info upgrade-notice" aria-label="Upgrade notice">
      <p>
        Your workspace is on the Starter plan. Team plans add more users and longer order history.{' '}
        <Link to="/playground/locators#custom-attribute-title" title="Compare plans">
          See plans
        </Link>
      </p>
      <button
        type="button"
        className="icon-button"
        aria-label="Dismiss upgrade notice"
        onClick={() => {
          setHidden(true);
          try {
            window.localStorage.setItem(UPGRADE_NOTICE_KEY, 'dismissed');
          } catch {
            // Storage can be blocked; then it is hidden for this visit only.
          }
        }}
      >
        <Close />
      </button>
    </section>
  );
}

export function DashboardPage() {
  useTitle('Dashboard');
  const now = useNow();
  const stats = useLoad('stats', () => loadStats(now));
  const data = stats.data;

  return (
    <>
      <div className="page-header">
        <h1>Dashboard</h1>
      </div>

      <UpgradeNotice />

      {stats.error ? (
        <div className="notice notice-error" role="alert">
          <p>Dashboard numbers failed to load: {errorMessage(stats.error)}</p>
          <button type="button" className="button" onClick={stats.reload}>
            Try again
          </button>
        </div>
      ) : null}

      <section className="stat-grid" aria-label="Key numbers">
        <StatCard id="stat-customers" label="Customers" value={data ? formatNumber(data.customers) : undefined} />
        <StatCard id="stat-open-orders" label="Open orders" value={data ? formatNumber(data.openOrders) : undefined} />
        <StatCard
          id="stat-revenue"
          label="Revenue this month"
          value={data ? formatMoney(data.revenueThisMonth) : undefined}
        />
        <StatCard id="stat-tasks-due" label="Tasks due" value={data ? formatNumber(data.tasksDue) : undefined} />
      </section>

      <div className="dashboard-grid">
        <SalesReportPanel />
        <div className="dashboard-side">
          <RatesWidget />
          <WeatherWidget />
        </div>
      </div>

      <section className="panel" aria-labelledby="recent-title">
        <h2 id="recent-title">Recent orders</h2>
        {!data ? (
          <p className="muted">Loading recent orders...</p>
        ) : data.recentOrders.length === 0 ? (
          <p>No orders yet.</p>
        ) : (
          <ul className="plain-list recent-list" aria-labelledby="recent-title">
            {data.recentOrders.map((order) => (
              <li key={order.id}>
                <Link to={`/orders/${order.id}`}>{order.number}</Link>
                <span>{order.customerName}</span>
                <Badge tone={`status-${order.status}`}>{capitalize(order.status)}</Badge>
                <span className="numeric">{formatMoney(order.total)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
