import { Minus, Plus, Trash2, X } from 'lucide-react';
import { BRAND_CONFIG, formatInr } from '../config/brand';
import { useStore } from '../context/StoreContext';

export function CartDrawer() {
  const {
    cartOpen,
    setCartOpen,
    cartItems,
    products,
    cartSubtotalInr,
    updateCartQuantity,
    removeCartItem,
    navigate,
    user,
    signIn,
  } = useStore();

  if (!cartOpen) return null;

  const remainingFree = Math.max(0, BRAND_CONFIG.freeShippingThresholdInr - cartSubtotalInr);
  const progress = Math.min(100, (cartSubtotalInr / BRAND_CONFIG.freeShippingThresholdInr) * 100);

  return (
    <>
      <div className="ob-backdrop" onClick={() => setCartOpen(false)} />
      <aside className="ob-drawer" role="dialog" aria-modal="true" aria-label="Shopping bag">
        <div className="ob-drawer-head">
          <span className="ob-mono">Shopping Bag ({cartItems.reduce((s, i) => s + i.quantity, 0)})</span>
          <button
            type="button"
            id="cart-close-btn"
            className="ob-icon-btn"
            aria-label="Close bag"
            onClick={() => setCartOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="ob-drawer-body">
          {!user ? (
            <div style={{ padding: '40px 0', textAlign: 'center' }}>
              <p style={{ color: 'var(--ink-secondary)', marginBottom: 20 }}>
                Sign in with Google to save your bag across devices and proceed to UPI or PhonePe checkout.
              </p>
              <button type="button" className="ob-btn ob-btn-primary" onClick={signIn}>
                Sign in with Google
              </button>
            </div>
          ) : cartItems.length === 0 ? (
            <div style={{ padding: '48px 0', textAlign: 'center' }}>
              <p className="ob-mono" style={{ color: 'var(--ink-muted)', marginBottom: 18 }}>
                Your bag is currently empty.
              </p>
              <button
                type="button"
                className="ob-btn ob-btn-secondary"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/shop');
                }}
              >
                Explore Drop 01
              </button>
            </div>
          ) : (
            <>
              <div style={{ marginBottom: 20 }}>
                <div className="ob-mono" style={{ fontSize: '0.64rem', color: 'var(--ink-secondary)', marginBottom: 8 }}>
                  {remainingFree > 0
                    ? `Add ${formatInr(remainingFree)} more for complimentary India shipping`
                    : 'Complimentary India shipping unlocked'}
                </div>
                <div style={{ height: 2, background: 'var(--line-subtle)', width: '100%' }}>
                  <div style={{ height: '100%', width: `${progress}%`, background: 'var(--ob-offwhite)', transition: 'width 300ms ease' }} />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                {cartItems.map((item) => {
                  const prod = products.find((p) => p.id === item.productId);
                  if (!prod) return null;
                  const maxStock = Number(prod.sizes?.[item.size] ?? 10);
                  return (
                    <div
                      key={item.id}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '78px minmax(0, 1fr)',
                        gap: 14,
                        paddingBottom: 18,
                        borderBottom: '1px solid var(--line-subtle)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setCartOpen(false);
                          navigate(`/products/${prod.slug}`);
                        }}
                        style={{ aspectRatio: '3 / 4', overflow: 'hidden', border: '1px solid var(--line-subtle)' }}
                      >
                        <img
                          src={prod.images.front}
                          alt={prod.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </button>

                      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                            <strong style={{ fontFamily: 'var(--font-display)', fontSize: '0.9rem' }}>
                              {prod.name}
                            </strong>
                            <span className="ob-mono">{formatInr(prod.priceInr * item.quantity)}</span>
                          </div>
                          <div className="ob-mono" style={{ color: 'var(--ink-muted)', marginTop: 4, fontSize: '0.64rem' }}>
                            {prod.colorway} · Size {item.size}
                          </div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
                          <div className="ob-qty-control" style={{ height: 32 }}>
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                            >
                              <Minus size={12} />
                            </button>
                            <span style={{ fontSize: '0.78rem' }}>{item.quantity}</span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              disabled={item.quantity >= maxStock}
                              onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                            >
                              <Plus size={12} />
                            </button>
                          </div>

                          <button
                            type="button"
                            className="ob-icon-btn"
                            aria-label="Remove item"
                            onClick={() => removeCartItem(item.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {user && cartItems.length > 0 && (
          <div className="ob-drawer-foot">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span className="ob-mono" style={{ color: 'var(--ink-secondary)' }}>Subtotal</span>
              <span className="ob-mono" style={{ fontSize: '0.95rem' }}>{formatInr(cartSubtotalInr)}</span>
            </div>
            <p style={{ fontSize: '0.74rem', color: 'var(--ink-muted)', margin: '0 0 16px' }}>
              Shipping calculated at checkout ({remainingFree > 0 ? `${formatInr(BRAND_CONFIG.flatShippingInr)} flat` : 'Complimentary'}).
            </p>
            <button
              type="button"
              id="cart-checkout-btn"
              className="ob-btn ob-btn-primary"
              style={{ width: '100%' }}
              onClick={() => {
                setCartOpen(false);
                navigate('/checkout');
              }}
            >
              Proceed to Checkout (UPI / PhonePe)
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
