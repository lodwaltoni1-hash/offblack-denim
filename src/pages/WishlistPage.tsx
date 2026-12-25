import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';

export function WishlistPage() {
  const { user, signIn, wishlistItems, products, navigate } = useStore();

  const savedProducts = wishlistItems
    .map((w) => products.find((p) => p.id === w.productId))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <section className="ob-section" style={{ minHeight: '72vh' }}>
      <div className="ob-container">
        <span className="ob-eyebrow">Saved Archive</span>
        <h1 className="ob-section-title" style={{ marginTop: 10, marginBottom: 28 }}>
          Wishlist
        </h1>

        {!user ? (
          <div className="ob-alert" style={{ maxWidth: 520 }}>
            <p style={{ margin: '0 0 16px' }}>Sign in with Google to save garments and sync your wishlist across devices.</p>
            <button type="button" className="ob-btn ob-btn-primary" onClick={signIn}>
              Sign in with Google
            </button>
          </div>
        ) : savedProducts.length === 0 ? (
          <div className="ob-alert" style={{ maxWidth: 520 }}>
            <p style={{ margin: '0 0 16px' }}>No saved pieces yet. Tap the heart icon on any garment to bookmark it here.</p>
            <button type="button" className="ob-btn ob-btn-secondary" onClick={() => navigate('/shop')}>
              Browse Catalogue
            </button>
          </div>
        ) : (
          <div className="ob-product-grid">
            {savedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
