import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { COLLECTION_CATALOG } from '../config/brand';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';

export function ShopPage({ collectionSlug }: { collectionSlug?: string }) {
  const { products, productsLoading, productsError, navigate } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'newest' | 'price_asc' | 'price_desc'>('featured');
  const [maxPrice, setMaxPrice] = useState<number>(1500);

  const activeCollection = COLLECTION_CATALOG.find((c) => c.slug === collectionSlug);

  const filtered = useMemo(() => {
    let list = [...products];
    if (collectionSlug && collectionSlug !== 'all') {
      list = list.filter((p) => p.collections.includes(collectionSlug));
    }
    const q = searchTerm.trim().toLowerCase();
    if (q) {
      list = list.filter((p) =>
        `${p.name} ${p.subtitle} ${p.colorway} ${p.sku} ${p.description}`.toLowerCase().includes(q)
      );
    }
    list = list.filter((p) => p.priceInr <= maxPrice);

    if (sortBy === 'price_asc') list.sort((a, b) => a.priceInr - b.priceInr);
    else if (sortBy === 'price_desc') list.sort((a, b) => b.priceInr - a.priceInr);
    else if (sortBy === 'newest') list.sort((a, b) => Number(b.isNewArrival) - Number(a.isNewArrival));
    else list.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));

    return list;
  }, [products, collectionSlug, searchTerm, sortBy, maxPrice]);

  return (
    <section className="ob-section" style={{ minHeight: '72vh' }}>
      <div className="ob-container">
        <div style={{ marginBottom: 32 }}>
          <span className="ob-eyebrow">{activeCollection ? activeCollection.eyebrow : 'Catalogue / All Releases'}</span>
          <h1 className="ob-section-title" style={{ marginTop: 12 }}>
            {activeCollection ? activeCollection.title : 'All Denim'}
          </h1>
          <p style={{ color: 'var(--ink-secondary)', maxWidth: '58ch', marginTop: 10 }}>
            {activeCollection
              ? activeCollection.description
              : 'Explore live Drop 01 garments alongside clearly labeled wash and graphic concept studies.'}
          </p>
        </div>

        {/* Collection Filter Strip */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 24 }}>
          <button
            type="button"
            className={`ob-chip ${!collectionSlug ? 'is-active' : ''}`}
            onClick={() => navigate('/shop')}
          >
            All ({products.length})
          </button>
          {COLLECTION_CATALOG.map((col) => (
            <button
              key={col.slug}
              type="button"
              className={`ob-chip ${collectionSlug === col.slug ? 'is-active' : ''}`}
              onClick={() => navigate(`/collections/${col.slug}`)}
            >
              {col.title}
            </button>
          ))}
        </div>

        {/* Search, Price Filter & Sort Bar */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            padding: '16px 0',
            borderTop: '1px solid var(--line-subtle)',
            borderBottom: '1px solid var(--line-subtle)',
            marginBottom: 32,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 220, flex: '1 1 260px', maxWidth: 420 }}>
            <Search size={16} color="var(--ink-muted)" />
            <label htmlFor="catalog-search-input" className="ob-sr-only">Search catalog</label>
            <input
              id="catalog-search-input"
              type="text"
              placeholder="Filter by wash, name, or SKU..."
              className="ob-input"
              style={{ padding: '9px 12px' }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <label htmlFor="price-cap-range" className="ob-mono" style={{ color: 'var(--ink-muted)', fontSize: '0.64rem' }}>
                Max ₹{maxPrice}
              </label>
              <input
                id="price-cap-range"
                type="range"
                min={730}
                max={1500}
                step={50}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                style={{ width: 110 }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <label htmlFor="sort-select" className="ob-mono" style={{ color: 'var(--ink-muted)', fontSize: '0.64rem' }}>
                Sort
              </label>
              <select
                id="sort-select"
                className="ob-select"
                style={{ width: 'auto', padding: '8px 12px', fontSize: '0.78rem' }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              >
                <option value="featured">Featured</option>
                <option value="newest">New Arrivals</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {productsError && (
          <div className="ob-alert ob-alert-err" role="alert" style={{ marginBottom: 24 }}>
            {productsError}
          </div>
        )}

        {productsLoading ? (
          <p className="ob-mono" style={{ color: 'var(--ink-muted)' }}>Loading garments...</p>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '48px 0', textAlign: 'center' }}>
            <p className="ob-mono" style={{ color: 'var(--ink-muted)', marginBottom: 16 }}>
              No garments matched your current filters.
            </p>
            <button
              type="button"
              className="ob-btn ob-btn-secondary"
              onClick={() => {
                setSearchTerm('');
                setMaxPrice(1500);
                navigate('/shop');
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="ob-product-grid">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
