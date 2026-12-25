import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { formatInr } from '../config/brand';
import { useStore } from '../context/StoreContext';

export function SearchOverlay() {
  const { searchOpen, setSearchOpen, products, navigate } = useStore();
  const [term, setTerm] = useState('');

  const matches = useMemo(() => {
    const q = term.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products.filter((p) => {
      const hay = `${p.name} ${p.subtitle} ${p.colorway} ${p.sku} ${p.collections.join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [products, term]);

  if (!searchOpen) return null;

  return (
    <div className="ob-modal" role="dialog" aria-modal="true" aria-label="Search catalog">
      <div className="ob-backdrop" onClick={() => setSearchOpen(false)} />
      <div className="ob-modal-card" style={{ maxWidth: 680 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, borderBottom: '1px solid var(--line-strong)', paddingBottom: 14 }}>
          <Search size={18} color="var(--ink-muted)" />
          <input
            id="global-search-input"
            type="text"
            autoFocus
            placeholder="Search by wash, silhouette, SKU (e.g. Charcoal, Indigo, OB-D01)..."
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              fontSize: '1rem',
              color: 'var(--ink-primary)',
            }}
          />
          <button type="button" className="ob-icon-btn" aria-label="Close search" onClick={() => setSearchOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <div style={{ marginTop: 20, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 14 }}>
          {matches.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => navigate(`/products/${p.slug}`)}
              style={{ textAlign: 'left', border: '1px solid var(--line-subtle)', padding: 10, background: 'var(--ob-black)' }}
            >
              <img
                src={p.images.front}
                alt={p.name}
                style={{ width: '100%', aspectRatio: '3 / 4', objectFit: 'cover', marginBottom: 10 }}
              />
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.84rem', fontWeight: 600 }}>{p.name}</div>
              <div className="ob-mono" style={{ color: 'var(--ink-muted)', fontSize: '0.62rem', marginTop: 3 }}>
                {p.colorway} · {formatInr(p.priceInr)}
              </div>
            </button>
          ))}
          {matches.length === 0 && (
            <p className="ob-mono" style={{ color: 'var(--ink-muted)', gridColumn: '1 / -1' }}>
              No garments matched "{term}".
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
