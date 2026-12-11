import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { api } from '../../api/client';
import type { StoreProduct } from '../../api/types';
import { ArrowRight, Check, Receipt, Shield, Truck } from '../../components/Icons';
import { formatMoney } from '../../lib/format';
import { useLoad, useTitle } from '../../lib/hooks';
import { AddToCartButton, ProductCard, Rating, StockNote } from '../../store/parts';

const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const countWord = (n: number) => WORDS[n] ?? String(n);

/** The product the first viewport sells: the task chair. Fixed, so screenshots and lectures match. */
const FEATURED_SKU = 'FUR-002';

function FeaturedStage({ product }: { product: StoreProduct | undefined }) {
  return (
    <div className="stage" aria-label="Featured product" role="region">
      <img className="stage-backdrop" src="/products/hero.webp" alt="" width={1280} height={714} />
      {product ? (
        <article className="stage-card" aria-labelledby="featured-name">
          <div className="stage-card-media">
            <img src={product.image} alt={product.name} width={220} height={220} />
          </div>
          <div className="stage-card-body">
            <h2 id="featured-name" className="stage-card-name">
              <Link to={`/shop/${product.sku}`}>{product.name}</Link>
            </h2>
            <p className="stage-card-desc">{product.description}</p>
            <Rating rating={product.rating} reviewCount={product.reviewCount} compact />
            <p className="stage-card-price">{formatMoney(product.price)}</p>
            <StockNote stock={product.stock} />
            <AddToCartButton product={product} className="button button-primary stage-card-add" />
          </div>
        </article>
      ) : (
        <div className="stage-card stage-card-loading" aria-hidden="true" />
      )}
    </div>
  );
}

const STEPS = [
  {
    icon: <Receipt size={22} />,
    title: 'One cart for the whole team',
    text: 'Add chairs, cables and software seats together. The cart keeps them while you check what the team still needs.',
  },
  {
    icon: <Shield size={22} />,
    title: 'Pay with a test card',
    text: 'Checkout takes 4242 4242 4242 4242. Only the last four digits are kept, never the card number.',
  },
  {
    icon: <Truck size={22} />,
    title: 'Staff see it at once',
    text: 'The order lands in the back office as Paid, under the customer it belongs to, ready to ship.',
  },
];

export function LandingPage() {
  useTitle('Office gear for small teams');
  const featured = useLoad(`store-product:${FEATURED_SKU}`, () => api.storeProduct(FEATURED_SKU));
  const best = useLoad('store-best', () => api.storeProducts({ sort: 'featured', pageSize: 5 }));
  const categories = useLoad('store-categories', () => api.storeCategories());
  // "22 products in four categories", counted from the catalog the store serves, never typed in.
  const productCount = (categories.data ?? []).reduce((sum, c) => sum + c.productCount, 0);
  const categoryCount = categories.data?.length ?? 0;
  const catalogLine = categories.data
    ? `${productCount} ${productCount === 1 ? 'product' : 'products'} in ${countWord(categoryCount)} ${categoryCount === 1 ? 'category' : 'categories'}`
    : null;
  const location = useLocation();
  const categoriesReady = categories.data !== undefined;
  // "/#categories" from another page: jump to the row once it is there.
  useEffect(() => {
    if (location.hash === '#categories' && categoriesReady) document.getElementById('categories')?.scrollIntoView();
  }, [location.hash, categoriesReady]);
  const bestSellers = (best.data?.items ?? []).filter((p) => p.sku !== FEATURED_SKU).slice(0, 4);

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <h1 id="hero-title" className="hero-title">
            <span>Kit out the office.</span>
            <span className="hero-title-accent">Order it in one go.</span>
          </h1>
          <p className="hero-lede">
            Desks, chairs, electronics and software seats for small teams. Add what you need, pay with a test card, and
            the order lands in your back office.
          </p>
          <div className="hero-actions">
            <Link to="/shop" className="button button-primary button-large">
              Shop now <ArrowRight size={20} />
            </Link>
            <a href="#categories" className="button button-large">
              Browse categories
            </a>
          </div>
          <ul className="hero-facts">
            {catalogLine ? (
              <li>
                <Check size={18} /> {catalogLine}
              </li>
            ) : null}
            <li>
              <Check size={18} /> Free delivery, test-card checkout
            </li>
          </ul>
        </div>
        <FeaturedStage product={featured.data} />
      </section>

      <section id="categories" className="store-section" aria-labelledby="categories-title" tabIndex={-1}>
        <div className="section-head">
          <h2 id="categories-title">Shop by category</h2>
          <Link to="/shop" className="section-link">
            All products <ArrowRight size={18} />
          </Link>
        </div>
        <ul className="category-row">
          {(categories.data ?? []).map((category) => (
            <li key={category.slug}>
              <Link to={`/shop?category=${category.slug}`} className="category-tile" data-category={category.slug}>
                <span className="category-tile-text">
                  <span className="category-tile-name">{category.name}</span>
                  <span className="category-tile-count">{category.productCount} products</span>
                </span>
                <img src={category.image} alt="" width={240} height={240} />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="store-section" aria-labelledby="best-title">
        <div className="section-head">
          <h2 id="best-title">Best sellers this month</h2>
          <Link to="/shop?sort=rating" className="section-link">
            Top rated <ArrowRight size={18} />
          </Link>
        </div>
        <ul className="product-grid product-grid-4">
          {bestSellers.map((product) => (
            <li key={product.sku}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      </section>

      <section className="store-section how" aria-labelledby="how-title">
        <div className="how-copy">
          <h2 id="how-title">How ordering works for teams</h2>
          <p>
            Orderly is a shop and a back office in one. What a buyer pays for here is what the staff pick up there: same
            order, same customer, same total.
          </p>
          <ol className="how-steps">
            {STEPS.map((step) => (
              <li key={step.title}>
                <span className="how-step-icon">{step.icon}</span>
                <span>
                  <strong>{step.title}</strong>
                  <span className="how-step-text">{step.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
        <figure className="how-demo">
          <div className="how-demo-window" aria-hidden="true">
            <div className="how-demo-bar">
              <span />
              <span />
              <span />
              <span className="how-demo-url">Back office · Orders</span>
            </div>
            <table className="how-demo-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Status</th>
                  <th className="numeric">Total</th>
                </tr>
              </thead>
              <tbody>
                <tr className="how-demo-new">
                  <td>ORD-1041</td>
                  <td>Robin Vale</td>
                  <td>
                    <span className="badge badge-status-paid">Paid</span>
                  </td>
                  <td className="numeric">{formatMoney(18900 + 2 * 450)}</td>
                </tr>
                <tr>
                  <td>ORD-1040</td>
                  <td>Imani Holloway</td>
                  <td>
                    <span className="badge badge-status-placed">Placed</span>
                  </td>
                  <td className="numeric">{formatMoney(11800)}</td>
                </tr>
                <tr>
                  <td>ORD-1039</td>
                  <td>Harper Garrow</td>
                  <td>
                    <span className="badge badge-status-shipped">Shipped</span>
                  </td>
                  <td className="numeric">{formatMoney(42900)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <figcaption>
            Example: a web order for a task chair and two notebooks, as staff see it in the orders list. Sample data.
          </figcaption>
        </figure>
      </section>

      <section className="close" aria-labelledby="close-title">
        <h2 id="close-title">The next order for your team is a few clicks away.</h2>
        <p>{catalogLine ? `Browse ${catalogLine.replace(' in ', ' across ')}. ` : ''}Everything ships together.</p>
        <div className="hero-actions">
          <Link to="/shop" className="button button-primary button-large">
            Start shopping <ArrowRight size={20} />
          </Link>
          <Link to="/login" className="button button-large close-secondary">
            Staff sign-in
          </Link>
        </div>
      </section>
    </>
  );
}
