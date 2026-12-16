import { useState, useMemo, useEffect, type ChangeEvent } from 'react';
import { useAppContext } from '../context/AppContext';
import ProductCard from '../components/ProductCard';
import { sanitizeInput } from '../utils/security';
import { api } from '../utils/api';
import type { Product } from '../types';

type SortOrder = 'default' | 'price-asc' | 'price-desc';

export default function HomePage() {
  const { state, dispatch } = useAppContext();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState<SortOrder>('default');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    api.getProducts().then((res) => {
      setLoading(false);
      if (res.success && res.data) {
        setProducts(res.data);
        setFetchError(null);
      } else {
        setFetchError(res.error?.message || 'Failed to load products');
      }
    });
  }, []);

  const categories = useMemo(() => ['All', ...new Set(products.map((p) => p.category))], [products]);

  const filtered = useMemo(
    () =>
      products.filter((p) => {
        const sanitizedSearch = sanitizeInput(search).toLowerCase();
        const matchesSearch =
          p.name.toLowerCase().includes(sanitizedSearch) ||
          p.description.toLowerCase().includes(sanitizedSearch);
        const matchesCategory = category === 'All' || p.category === category;
        return matchesSearch && matchesCategory;
      }),
    [search, category, products]
  );

  const sorted = useMemo(() => {
    if (sort === 'default') return filtered;
    const copy = [...filtered];
    copy.sort((a, b) => (sort === 'price-asc' ? a.price - b.price : b.price - a.price));
    return copy;
  }, [filtered, sort]);

  const quantityInCart = (productId: number) =>
    state.cart.find((item) => item.product.id === productId)?.quantity ?? 0;

  function handleAddToCart(product: Product) {
    if (product.stock <= 0) {
      dispatch({
        type: 'SET_ERROR',
        payload: {
          statusCode: 409,
          message: `${product.name} is out of stock.`,
          details: 'This product is currently unavailable.',
          timestamp: new Date().toISOString(),
          path: '/api/products',
        },
      });
      return;
    }
    dispatch({ type: 'ADD_TO_CART', payload: product });
  }

  if (loading) {
    return (
      <div className="page home-page">
        <div className="hero">
          <h1>Welcome to ShopEase</h1>
          <p>Discover amazing products at great prices</p>
        </div>
        <div className="filters" aria-hidden="true">
          <div className="skeleton-line skeleton-filter" />
          <div className="skeleton-line skeleton-filter skeleton-filter--fixed" />
        </div>
        <p className="visually-hidden" role="status">
          Loading products…
        </p>
        <div className="product-grid" aria-hidden="true">
          {Array.from({ length: 4 }, (_, index) => (
            <div className="skeleton-card" key={index}>
              <div className="skeleton-media" />
              <div className="skeleton-body">
                <div className="skeleton-line" />
                <div className="skeleton-line skeleton-line--short" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="page home-page">
        <div className="hero">
          <h1>Welcome to ShopEase</h1>
          <p>Discover amazing products at great prices</p>
        </div>
        <div className="state-panel state-panel--error" role="alert">
          <p className="state-panel-title">We couldn&apos;t load products</p>
          <p>{fetchError}</p>
          <button className="btn btn-primary" onClick={() => window.location.reload()}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page home-page">
      <div className="hero">
        <h1>Welcome to ShopEase</h1>
        <p>Discover amazing products at great prices</p>
      </div>
      <div className="filters">
        <div className="filter-field filter-field--search">
          <label htmlFor="product-search">Search</label>
          <input
            id="product-search"
            type="search"
            placeholder="Search products..."
            value={search}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
            className="search-input field-control"
            maxLength={100}
          />
        </div>
        <div className="filter-field">
          <label htmlFor="product-category">Category</label>
          <select
            id="product-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="category-select field-control"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
        <div className="filter-field">
          <label htmlFor="product-sort">Sort by</label>
          <select
            id="product-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOrder)}
            className="category-select field-control"
          >
            <option value="default">Default</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>
      <div className="results-row">
        {search && (
          <button type="button" className="filter-clear" onClick={() => setSearch('')}>
            Clear search
          </button>
        )}
        <p className="results-count" role="status">
          {sorted.length} {sorted.length === 1 ? 'product' : 'products'}
        </p>
      </div>
      <div className="product-grid">
        {sorted.length > 0 ? (
          sorted.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              cartQuantity={quantityInCart(product.id)}
              onAddToCart={handleAddToCart}
            />
          ))
        ) : (
          <div className="no-results state-panel state-panel--empty">
            <p className="state-panel-title">No products found</p>
            <p>Try a different search term or category.</p>
          </div>
        )}
      </div>
    </div>
  );
}
