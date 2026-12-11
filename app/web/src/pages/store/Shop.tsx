import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { api, errorMessage } from '../../api/client';
import type { StoreSort } from '../../api/types';
import { LoadError } from '../../components/Controls';
import { ChevronLeft, ChevronRight, Search } from '../../components/Icons';
import { useDebounced, useLoad, useTitle } from '../../lib/hooks';
import { ProductCard } from '../../store/parts';

const PAGE_SIZE = 12;
const SORTS: Array<{ value: StoreSort; label: string }> = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
  { value: 'name', label: 'Name A to Z' },
];

/** /shop: the catalog. Filters live in the URL (q, category, sort, page) so a test can open any state directly. */
export function ShopPage() {
  useTitle('Shop');
  const [params, setParams] = useSearchParams();
  const category = params.get('category') ?? '';
  const sort = (SORTS.find((s) => s.value === params.get('sort'))?.value ?? 'featured') as StoreSort;
  const page = Math.max(1, Number(params.get('page')) || 1);
  const [query, setQuery] = useState(params.get('q') ?? '');
  const q = useDebounced(query.trim(), 300);

  const set = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace: true });
  };

  useEffect(() => {
    if ((params.get('q') ?? '') !== q) set({ q: q || null, page: null });
    // Only the debounced search text drives this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const categories = useLoad('store-categories', () => api.storeCategories());
  const list = useLoad(`store-list:${q}:${category}:${sort}:${page}`, () =>
    api.storeProducts({ q: q || undefined, category: category || undefined, sort, page, pageSize: PAGE_SIZE }),
  );
  const items = list.data?.items ?? [];
  const total = list.data?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const categoryName = categories.data?.find((c) => c.slug === category)?.name;

  return (
    <div className="store-page">
      <div className="shop-head">
        <div>
          <h1>{categoryName ?? 'Shop'}</h1>
          <p className="shop-lede">
            {categoryName
              ? categories.data?.find((c) => c.slug === category)?.description
              : 'Everything Orderly sells, from sticky notes to standing desks.'}
          </p>
        </div>
      </div>

      <div className="shop-layout">
        <nav className="shop-categories" aria-label="Categories">
          <ul>
            <li>
              <Link to="/shop" aria-current={category === '' ? 'page' : undefined}>
                All products
              </Link>
            </li>
            {(categories.data ?? []).map((c) => (
              <li key={c.slug}>
                <Link
                  to={`/shop?category=${c.slug}`}
                  data-category={c.slug}
                  aria-current={category === c.slug ? 'page' : undefined}
                >
                  {c.name}
                  <span className="shop-category-count">{c.productCount}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="shop-results">
          <div className="shop-toolbar">
            <div className="field shop-search">
              <label htmlFor="shop-search" className="visually-hidden">
                Search products
              </label>
              <span className="input-icon">
                <Search size={18} />
                <input
                  id="shop-search"
                  type="search"
                  placeholder="Search products"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </span>
            </div>
            <p className="shop-count" role="status">
              {list.loading && !list.data ? 'Loading products...' : `${total} ${total === 1 ? 'product' : 'products'}`}
            </p>
            <div className="field field-inline shop-sort">
              <label htmlFor="shop-sort">Sort by</label>
              <select id="shop-sort" value={sort} onChange={(event) => set({ sort: event.target.value, page: null })}>
                {SORTS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {list.error ? (
            <LoadError message={`Products failed to load: ${errorMessage(list.error)}`} onRetry={list.reload} />
          ) : null}

          {list.data && items.length === 0 ? (
            <div className="shop-empty">
              <p>No products match “{q}”.</p>
              <button type="button" className="button" onClick={() => setQuery('')}>
                Clear search
              </button>
            </div>
          ) : (
            <ul className="product-grid" aria-busy={list.loading}>
              {items.map((product) => (
                <li key={product.sku}>
                  <ProductCard product={product} headingLevel={2} />
                </li>
              ))}
            </ul>
          )}

          {pageCount > 1 ? (
            <nav className="shop-pages" aria-label="Pages">
              <button
                type="button"
                className="button"
                disabled={page <= 1}
                onClick={() => set({ page: page - 1 > 1 ? String(page - 1) : null })}
              >
                <ChevronLeft /> Previous page
              </button>
              <span className="page-indicator">
                Page {page} of {pageCount}
              </span>
              <button
                type="button"
                className="button"
                disabled={page >= pageCount}
                onClick={() => set({ page: String(page + 1) })}
              >
                Next page <ChevronRight />
              </button>
            </nav>
          ) : null}
        </div>
      </div>
    </div>
  );
}
