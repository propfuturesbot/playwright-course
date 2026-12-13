import { Link, createBrowserRouter, useParams } from 'react-router';
import { RequireAuth } from './auth';
import { Shell } from './components/Shell';
import { useTitle } from './lib/hooks';
import { CustomerDetailPage } from './pages/CustomerDetail';
import { CustomerEditPage, CustomerNewPage } from './pages/CustomerForm';
import { CustomersPage } from './pages/Customers';
import { DashboardPage } from './pages/Dashboard';
import { LoginPage } from './pages/Login';
import { PasskeyLoginPage } from './pages/PasskeyLogin';
import { PasskeysPage } from './pages/account/Passkeys';
import { OrderDetailPage, OrderNewPage } from './pages/OrderForm';
import { OrdersPage } from './pages/Orders';
import { SignupPage } from './pages/Signup';
import { TasksPage } from './pages/Tasks';
import { BrokenPage } from './pages/playground/Broken';
import { DialogsPage } from './pages/playground/Dialogs';
import { DownloadsPage } from './pages/playground/Downloads';
import { FramesPage } from './pages/playground/Frames';
import { GraphqlPage } from './pages/playground/Graphql';
import { PlaygroundIndexPage } from './pages/playground/Index';
import { InputsPage } from './pages/playground/Inputs';
import { LivePage } from './pages/playground/Live';
import { LocatorsPage } from './pages/playground/Locators';
import { MousePage } from './pages/playground/Mouse';
import { ShadowPage } from './pages/playground/Shadow';
import { WaitingPage } from './pages/playground/Waiting';
import { WindowsPage } from './pages/playground/Windows';
import { CartPage } from './pages/store/Cart';
import { CheckoutPage } from './pages/store/Checkout';
import { LandingPage } from './pages/store/Landing';
import { OrderConfirmedPage } from './pages/store/OrderConfirmed';
import { ProductPage } from './pages/store/Product';
import { ShopPage } from './pages/store/Shop';
import { StoreShell } from './store/StoreShell';

/** A fresh product page per SKU, so the quantity starts at 1 again. */
function ProductRoute() {
  const { sku = '' } = useParams();
  return <ProductPage key={sku} />;
}

function NotFoundPage() {
  useTitle('Page not found');
  return (
    <>
      <div className="page-header">
        <h1>Page not found</h1>
      </div>
      <p>There is no page at this address.</p>
      <p>
        <Link to="/dashboard">Go to the dashboard</Link>
      </p>
    </>
  );
}

export const router = createBrowserRouter([
  // The public storefront.
  {
    element: <StoreShell />,
    children: [
      { path: '/', element: <LandingPage /> },
      { path: '/shop', element: <ShopPage /> },
      { path: '/shop/:sku', element: <ProductRoute /> },
      { path: '/cart', element: <CartPage /> },
      { path: '/checkout', element: <CheckoutPage /> },
      { path: '/order-confirmed/:number', element: <OrderConfirmedPage /> },
    ],
  },
  { path: '/login', element: <LoginPage /> },
  { path: '/login/passkey', element: <PasskeyLoginPage /> },
  { path: '/signup', element: <SignupPage /> },
  {
    element: <Shell />,
    children: [
      // The one public app page: used by the very first lessons.
      { path: '/playground/locators', element: <LocatorsPage /> },
      {
        // Everything else needs a session.
        element: <RequireAuth />,
        children: [
          { path: '/dashboard', element: <DashboardPage /> },
          { path: '/customers', element: <CustomersPage /> },
          { path: '/customers/new', element: <CustomerNewPage /> },
          { path: '/customers/:id', element: <CustomerDetailPage /> },
          { path: '/customers/:id/edit', element: <CustomerEditPage /> },
          { path: '/orders', element: <OrdersPage /> },
          { path: '/orders/new', element: <OrderNewPage /> },
          { path: '/orders/:id', element: <OrderDetailPage /> },
          { path: '/tasks', element: <TasksPage /> },
          { path: '/playground', element: <PlaygroundIndexPage /> },
          { path: '/playground/inputs', element: <InputsPage /> },
          { path: '/playground/waiting', element: <WaitingPage /> },
          { path: '/playground/dialogs', element: <DialogsPage /> },
          { path: '/playground/frames', element: <FramesPage /> },
          { path: '/playground/windows', element: <WindowsPage /> },
          { path: '/playground/shadow', element: <ShadowPage /> },
          { path: '/playground/mouse', element: <MousePage /> },
          { path: '/playground/downloads', element: <DownloadsPage /> },
          { path: '/playground/broken', element: <BrokenPage /> },
          { path: '/playground/live', element: <LivePage /> },
          { path: '/playground/graphql', element: <GraphqlPage /> },
          { path: '/account/passkeys', element: <PasskeysPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);
