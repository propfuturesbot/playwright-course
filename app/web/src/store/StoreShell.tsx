import { Link, NavLink, Outlet } from 'react-router';
import { Bag, LogoMark } from '../components/Icons';
import { ThemeSwitch } from '../components/ThemeSwitch';
import { itemsLabel, useCart } from './cart';

/** The cart link in the store header: its name says the live count ("Cart, 2 items"). */
export function CartLink() {
  const { count } = useCart();
  return (
    <Link to="/cart" className="store-cart" aria-label={`Cart, ${itemsLabel(count)}`}>
      <Bag size={20} />
      <span className="store-cart-label" aria-hidden="true">
        Cart
      </span>
      <span className="store-cart-count" aria-hidden="true" data-empty={count === 0 ? 'true' : undefined}>
        {count}
      </span>
    </Link>
  );
}

/** Frame of the public storefront: header (banner), main, footer (contentinfo). */
export function StoreShell() {
  return (
    <div className="store">
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <header className="store-header">
        <div className="store-header-inner">
          <Link to="/" className="brand" aria-label="Orderly home">
            <LogoMark size={30} />
            <span aria-hidden="true">Orderly</span>
          </Link>
          <nav aria-label="Store" className="store-nav">
            <ul>
              <li>
                <NavLink to="/shop" end>
                  Shop
                </NavLink>
              </li>
              <li>
                <Link to="/#categories">Categories</Link>
              </li>
              <li>
                <Link to="/dashboard">Back office</Link>
              </li>
            </ul>
          </nav>
          <div className="store-tools">
            <ThemeSwitch />
            <Link to="/login" className="button button-ghost store-signin">
              Sign in
            </Link>
            <CartLink />
          </div>
        </div>
      </header>
      <main id="main" className="store-main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="store-footer">
        <div className="store-footer-inner">
          <div className="store-footer-brand">
            <Link to="/" className="brand" aria-label="Orderly home, footer">
              <LogoMark size={26} />
              <span aria-hidden="true">Orderly</span>
            </Link>
            <p>
              Orderly is a fictional store, built as the app under test for a Playwright course. Products, prices,
              reviews and people are invented test data. Payments take test cards only.
            </p>
          </div>
          <nav aria-label="Footer" className="store-footer-nav">
            <h2>Store</h2>
            <ul>
              <li>
                <Link to="/shop">All products</Link>
              </li>
              <li>
                <Link to="/shop?category=furniture">Furniture</Link>
              </li>
              <li>
                <Link to="/shop?category=electronics">Electronics</Link>
              </li>
              <li>
                <Link to="/cart">Your cart</Link>
              </li>
            </ul>
          </nav>
          <nav aria-label="For staff and learners" className="store-footer-nav">
            <h2>Staff and learners</h2>
            <ul>
              <li>
                <Link to="/dashboard">Back office</Link>
              </li>
              <li>
                <Link to="/playground/locators">Locators practice</Link>
              </li>
              <li>
                <a href="/api/docs">API reference</a>
              </li>
            </ul>
          </nav>
        </div>
      </footer>
    </div>
  );
}
