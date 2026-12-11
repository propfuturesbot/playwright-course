import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { ApiError, api, errorMessage } from '../../api/client';
import { LoadError } from '../../components/Controls';
import { Check, Minus, Plus, Shield, Truck } from '../../components/Icons';
import { formatMoney } from '../../lib/format';
import { useLoad, useTitle } from '../../lib/hooks';
import { MAX_QUANTITY } from '../../store/cart';
import { AddToCartButton, ProductCard, Rating, StockNote } from '../../store/parts';

/** /shop/:sku: one product with a quantity stepper and "Add to cart". */
export function ProductPage() {
  const { sku = '' } = useParams();
  const product = useLoad(`store-product:${sku}`, () => api.storeProduct(sku));
  const data = product.data?.sku.toLowerCase() === sku.toLowerCase() ? product.data : undefined;
  useTitle(data ? data.name : 'Product');
  const related = useLoad(`store-related:${data?.categorySlug ?? ''}`, () =>
    data ? api.storeProducts({ category: data.categorySlug, sort: 'rating', pageSize: 4 }) : Promise.resolve(null),
  );
  const [quantity, setQuantity] = useState(1);

  if (product.error) {
    const missing = product.error instanceof ApiError && product.error.status === 404;
    return (
      <div className="store-page">
        <h1>{missing ? 'Product not found' : 'Product'}</h1>
        {missing ? (
          <p>
            There is no product with the code {sku}. <Link to="/shop">Back to the shop</Link>
          </p>
        ) : (
          <LoadError message={`The product failed to load: ${errorMessage(product.error)}`} onRetry={product.reload} />
        )}
      </div>
    );
  }
  if (!data) return <p className="page-loading">Loading product...</p>;

  const max = Math.max(1, Math.min(MAX_QUANTITY, data.stock));
  const others = (related.data?.items ?? []).filter((p) => p.sku !== data.sku).slice(0, 3);

  return (
    <div className="store-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <ol>
          <li>
            <Link to="/shop">Shop</Link>
          </li>
          <li>
            <Link to={`/shop?category=${data.categorySlug}`}>{data.category}</Link>
          </li>
          <li aria-current="page">{data.name}</li>
        </ol>
      </nav>

      <div className="pdp" data-category={data.categorySlug}>
        <div className="pdp-media">
          <img src={data.image} alt={data.name} width={640} height={640} />
        </div>
        <section className="pdp-info" aria-labelledby="pdp-name">
          <h1 id="pdp-name" className="pdp-name">
            {data.name}
          </h1>
          <Rating rating={data.rating} reviewCount={data.reviewCount} />
          <p className="pdp-price">{formatMoney(data.price)}</p>
          <p className="pdp-description">{data.description}</p>
          <dl className="pdp-facts">
            <div>
              <dt>Code</dt>
              <dd>{data.sku}</dd>
            </div>
            <div>
              <dt>Category</dt>
              <dd>{data.category}</dd>
            </div>
            <div>
              <dt>Availability</dt>
              <dd>
                <StockNote stock={data.stock} />
              </dd>
            </div>
          </dl>

          <div className="pdp-buy">
            <div className="field">
              <label htmlFor="pdp-quantity">Quantity</label>
              <div className="stepper">
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Decrease quantity"
                  disabled={!data.inStock || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  <Minus />
                </button>
                <input
                  id="pdp-quantity"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={max}
                  value={quantity}
                  disabled={!data.inStock}
                  onChange={(event) => {
                    const n = Number(event.target.value);
                    setQuantity(Number.isFinite(n) ? Math.max(1, Math.min(max, Math.round(n))) : 1);
                  }}
                />
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Increase quantity"
                  disabled={!data.inStock || quantity >= max}
                  onClick={() => setQuantity((q) => Math.min(max, q + 1))}
                >
                  <Plus />
                </button>
              </div>
            </div>
            <AddToCartButton product={data} quantity={quantity} className="button button-primary button-large pdp-add" />
          </div>

          <ul className="pdp-promises">
            <li>
              <Truck size={20} /> Free delivery, usually within 3 working days
            </li>
            <li>
              <Shield size={20} /> 30-day returns on unused items
            </li>
            <li>
              <Check size={20} /> Invoice with every order
            </li>
          </ul>
        </section>
      </div>

      {others.length > 0 ? (
        <section className="store-section" aria-labelledby="related-title">
          <h2 id="related-title" className="section-title">
            More in {data.category}
          </h2>
          <ul className="product-grid product-grid-3">
            {others.map((p) => (
              <li key={p.sku}>
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
