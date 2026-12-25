import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronLeft, Heart, Minus, Plus, Ruler } from 'lucide-react';
import { BRAND_CONFIG, formatInr } from '../config/brand';
import { useStore } from '../context/StoreContext';
import { ProductViewer360 } from '../components/ProductViewer360';
import { ProductCard } from '../components/ProductCard';
import { ALL_SIZES, type GarmentSize } from '../types';

export function ProductDetailPage({ slug }: { slug: string }) {
  const {
    products,
    productsLoading,
    navigate,
    addToCart,
    toggleWishlist,
    isWishlisted,
    setSizeGuideOpen,
    createStockAlert,
    user,
  } = useStore();

  const product = products.find((p) => p.slug === slug);
  const [size, setSize] = useState<GarmentSize>('32');
  const [qty, setQty] = useState(1);
  const [openAcc, setOpenAcc] = useState<string>('construction');
  const [busy, setBusy] = useState(false);
  const [alertEmail, setAlertEmail] = useState('');

  useEffect(() => {
    if (!product) return;
    const firstInStock = ALL_SIZES.find((s) => Number(product.sizes?.[s] || 0) > 0) || '32';
    setSize(firstInStock);
    setQty(1);
    setAlertEmail(user?.email || '');
  }, [product?.id, user?.email]);

  if (productsLoading && !product) {
    return (
      <section className="ob-section">
        <div className="ob-container">
          <p className="ob-mono" style={{ color: 'var(--ink-muted)' }}>Loading garment details...</p>
        </div>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="ob-section">
        <div className="ob-container" style={{ textAlign: 'center', paddingBlock: 80 }}>
          <h1 className="ob-section-title">Garment Not Found</h1>
          <p style={{ color: 'var(--ink-secondary)', margin: '14px 0 26px' }}>
            This style may have moved or is no longer in Drop 01.
          </p>
          <button type="button" className="ob-btn ob-btn-primary" onClick={() => navigate('/shop')}>
            Return to Catalogue
          </button>
        </div>
      </section>
    );
  }

  const sizeStock = Number(product.sizes?.[size] || 0);
  const isOutOfStock = sizeStock <= 0;
  const saved = isWishlisted(product.id);
  const related = products.filter((p) => p.id !== product.id).slice(0, 3);

  const handleAdd = async (goCheckout = false) => {
    setBusy(true);
    try {
      const ok = await addToCart(product.id, size, qty, !goCheckout);
      if (ok && goCheckout) {
        navigate('/checkout');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleAlertSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await createStockAlert(product.id, size, alertEmail);
    if (ok) setAlertEmail('');
  };

  return (
    <>
      <section className="ob-section" style={{ paddingTop: 28 }}>
        <div className="ob-container">
          <button
            type="button"
            className="ob-mono"
            style={{ color: 'var(--ink-muted)', display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 24 }}
            onClick={() => navigate('/shop')}
          >
            <ChevronLeft size={14} /> Back to Catalogue
          </button>

          <div className="ob-pdp">
            <ProductViewer360 product={product} />

            <div className="ob-pdp-info">
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                <span className={`ob-tag ${product.status === 'in_stock' ? 'ob-tag-light' : ''}`}>
                  {product.status === 'in_stock' ? 'Drop 01 · In Stock' : 'Upcoming Concept Study'}
                </span>
                <span className="ob-tag">{product.sku}</span>
              </div>

              <h1 className="ob-pdp-title">{product.name}</h1>
              <div style={{ fontSize: '0.94rem', color: 'var(--ink-secondary)' }}>{product.subtitle}</div>

              <div className="ob-pdp-price">{formatInr(product.priceInr)}</div>
              <div className="ob-mono" style={{ fontSize: '0.62rem', color: 'var(--ink-muted)' }}>
                INR pricing · UPI &amp; PhonePe checkout · Free India shipping over {formatInr(BRAND_CONFIG.freeShippingThresholdInr)}
              </div>

              <hr className="ob-divider" />

              {/* Available Colorways */}
              <div>
                <div className="ob-mono" style={{ fontSize: '0.68rem', color: 'var(--ink-secondary)' }}>
                  Colourway: <strong style={{ color: 'var(--ink-primary)' }}>{product.colorway}</strong>
                </div>
                <div className="ob-swatch-row">
                  {product.availableColorways.map((cw) => (
                    <button
                      key={cw.slug}
                      type="button"
                      className={`ob-color-swatch ${cw.slug === product.slug ? 'is-active' : ''}`}
                      title={cw.name}
                      aria-label={`Switch colourway to ${cw.name}`}
                      onClick={() => navigate(`/products/${cw.slug}`)}
                    >
                      <span className="ob-color-swatch-fill" style={{ background: cw.hex }} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Size Selection & Live Inventory */}
              <div style={{ marginTop: 22 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="ob-mono" style={{ fontSize: '0.68rem', color: 'var(--ink-secondary)' }}>
                    Size (Waist): <strong style={{ color: 'var(--ink-primary)' }}>{size}</strong>
                  </span>
                  <button
                    type="button"
                    id="pdp-size-guide-btn"
                    className="ob-mono"
                    style={{ fontSize: '0.66rem', color: 'var(--ink-secondary)', textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', gap: 5 }}
                    onClick={() => setSizeGuideOpen(true)}
                  >
                    <Ruler size={12} /> Size Guide
                  </button>
                </div>

                <div className="ob-size-grid">
                  {ALL_SIZES.map((sz) => {
                    const stk = Number(product.sizes?.[sz] || 0);
                    return (
                      <button
                        key={sz}
                        type="button"
                        id={`pdp-size-${sz}`}
                        className={`ob-size-btn ${size === sz ? 'is-active' : ''}`}
                        onClick={() => {
                          setSize(sz);
                          setQty(1);
                        }}
                        style={stk <= 0 ? { opacity: size === sz ? 1 : 0.4, textDecoration: 'line-through' } : undefined}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>

                <div className="ob-mono" style={{ marginTop: 10, fontSize: '0.65rem', color: isOutOfStock ? '#e3a5a5' : sizeStock <= 4 ? '#e4b58d' : 'var(--ink-muted)' }}>
                  {isOutOfStock
                    ? `Size ${size} is currently out of stock`
                    : sizeStock <= 4
                      ? `Low stock — ${sizeStock} units remaining in size ${size}`
                      : `In stock — ${sizeStock} units available in size ${size}`}
                </div>
              </div>

              {/* Actions */}
              {isOutOfStock ? (
                <form onSubmit={handleAlertSubmit} style={{ marginTop: 22 }}>
                  <div className="ob-field">
                    <label htmlFor="restock-alert-email">Notify me when size {size} restocks</label>
                    <div style={{ display: 'flex' }}>
                      <input
                        id="restock-alert-email"
                        type="email"
                        required
                        placeholder="you@domain.com"
                        className="ob-input"
                        style={{ borderRight: 'none' }}
                        value={alertEmail}
                        onChange={(e) => setAlertEmail(e.target.value)}
                      />
                      <button type="submit" className="ob-btn ob-btn-primary">Notify</button>
                    </div>
                  </div>
                </form>
              ) : (
                <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <div className="ob-qty-control" aria-label="Quantity selector">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        disabled={qty <= 1}
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                      >
                        <Minus size={14} />
                      </button>
                      <span>{qty}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        disabled={qty >= Math.min(10, sizeStock)}
                        onClick={() => setQty((q) => Math.min(10, sizeStock, q + 1))}
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <button
                      type="button"
                      id="pdp-add-to-bag-btn"
                      className="ob-btn ob-btn-primary"
                      style={{ flex: 1 }}
                      disabled={busy}
                      onClick={() => handleAdd(false)}
                    >
                      {busy ? 'Adding...' : 'Add to Bag'}
                    </button>

                    <button
                      type="button"
                      id="pdp-wishlist-btn"
                      className="ob-btn ob-btn-secondary"
                      style={{ padding: '12px 14px' }}
                      aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
                      onClick={() => toggleWishlist(product.id)}
                    >
                      <Heart size={16} fill={saved ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <button
                    type="button"
                    id="pdp-buy-now-btn"
                    className="ob-btn ob-btn-secondary"
                    style={{ width: '100%' }}
                    disabled={busy}
                    onClick={() => handleAdd(true)}
                  >
                    Buy Now — UPI / PhonePe
                  </button>
                </div>
              )}

              <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)', marginTop: 24, lineHeight: 1.7 }}>
                {product.description}
              </p>

              {/* Accordions */}
              <div className="ob-accordion">
                {[
                  {
                    id: 'construction',
                    title: 'Construction & Details',
                    content: (
                      <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <li>{product.fabricSpec}</li>
                        <li>{product.fit}</li>
                        {product.details.map((d) => (
                          <li key={d}>{d}</li>
                        ))}
                      </ul>
                    ),
                  },
                  {
                    id: 'care',
                    title: 'Garment Care',
                    content: (
                      <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {product.careInstructions.map((c) => (
                          <li key={c}>{c}</li>
                        ))}
                      </ul>
                    ),
                  },
                  {
                    id: 'shipping',
                    title: 'Shipping, Exchanges & Payment Notes',
                    content: (
                      <div>
                        <p style={{ margin: '0 0 8px' }}>
                          India dispatch: complimentary shipping on orders above {formatInr(BRAND_CONFIG.freeShippingThresholdInr)},
                          otherwise {formatInr(BRAND_CONFIG.flatShippingInr)} flat rate. Exact dispatch timelines are confirmed
                          once merchant fulfilment details are finalized.
                        </p>
                        <p style={{ margin: 0 }}>
                          Checkout supports PhonePe PG and UPI app/QR workflows. Orders are never marked paid until
                          payment is cryptographically verified by the gateway or reconciled by the merchant.
                        </p>
                      </div>
                    ),
                  },
                ].map((acc) => {
                  const isOpen = openAcc === acc.id;
                  return (
                    <div key={acc.id} className="ob-accordion-item">
                      <button
                        type="button"
                        className="ob-accordion-trigger"
                        aria-expanded={isOpen}
                        onClick={() => setOpenAcc(isOpen ? '' : acc.id)}
                      >
                        {acc.title}
                        <ChevronDown
                          size={15}
                          style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 200ms' }}
                        />
                      </button>
                      {isOpen && <div className="ob-accordion-panel">{acc.content}</div>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="ob-section">
        <div className="ob-container">
          <div className="ob-section-head">
            <div>
              <span className="ob-eyebrow">More from Drop 01</span>
              <h2 className="ob-section-title">Related Pieces</h2>
            </div>
          </div>
          <div className="ob-product-grid">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
