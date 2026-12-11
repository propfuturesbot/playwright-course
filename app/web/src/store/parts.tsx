import { useId } from 'react';
import { Link } from 'react-router';
import type { StoreProduct } from '../api/types';
import { Bag, Star } from '../components/Icons';
import { useToast } from '../components/Toasts';
import { formatMoney } from '../lib/format';
import { useCart } from './cart';

/** "4.6 out of 5 stars, 276 reviews": five drawn stars, one text alternative. */
export function Rating({ rating, reviewCount, compact = false }: { rating: number; reviewCount: number; compact?: boolean }) {
  const label = `Rated ${rating.toFixed(1)} out of 5 from ${reviewCount} reviews`;
  return (
    <p className="rating" role="img" aria-label={label}>
      <span className="rating-stars">
        {[0, 1, 2, 3, 4].map((i) => (
          <Star key={i} size={compact ? 14 : 16} fill={Math.max(0, Math.min(1, rating - i))} />
        ))}
      </span>
      <span className="rating-text" aria-hidden="true">
        {rating.toFixed(1)}
        <span className="rating-count"> ({reviewCount})</span>
      </span>
    </p>
  );
}

export function StockNote({ stock }: { stock: number }) {
  if (stock <= 0) return <p className="stock stock-out">Out of stock</p>;
  if (stock <= 9) return <p className="stock stock-low">Only {stock} left</p>;
  return <p className="stock stock-in">In stock</p>;
}

/** Adds a product to the cart and says so in the toast region. Disabled when out of stock. */
export function AddToCartButton({
  product,
  quantity = 1,
  className = 'button button-primary',
}: {
  product: StoreProduct;
  quantity?: number;
  className?: string;
}) {
  const cart = useCart();
  const toast = useToast();
  return (
    <button
      type="button"
      className={className}
      disabled={!product.inStock}
      onClick={() => {
        cart.add(product, quantity);
        toast.success(quantity > 1 ? `${quantity} x ${product.name} added to cart` : `${product.name} added to cart`);
      }}
    >
      <Bag size={18} />
      {product.inStock ? 'Add to cart' : 'Out of stock'}
    </button>
  );
}

/** A product in a grid: an article named by the product, with its own "Add to cart". */
export function ProductCard({ product, headingLevel = 3 }: { product: StoreProduct; headingLevel?: 2 | 3 }) {
  const titleId = useId();
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <article className="product-tile" data-category={product.categorySlug} aria-labelledby={titleId}>
      <Link to={`/shop/${product.sku}`} className="product-tile-media" tabIndex={-1} aria-hidden="true">
        <img src={product.image} alt="" width={320} height={320} />
      </Link>
      <div className="product-tile-body">
        <Heading id={titleId} className="product-tile-name">
          <Link to={`/shop/${product.sku}`}>{product.name}</Link>
        </Heading>
        <div className="product-tile-meta">
          <Rating rating={product.rating} reviewCount={product.reviewCount} compact />
          <p className="product-tile-category">{product.category}</p>
        </div>
        <div className="product-tile-foot">
          <p className="price">{formatMoney(product.price)}</p>
          <AddToCartButton product={product} className="button button-small product-tile-add" />
        </div>
      </div>
    </article>
  );
}
