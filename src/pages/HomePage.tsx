import React, { useState } from 'react';
import { ArrowRight, RotateCw } from 'lucide-react';
import { BRAND_CONFIG, COLLECTION_CATALOG, formatInr } from '../config/brand';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { BrandLogoMark } from '../components/BrandMark';

export function HomePage() {
  const { products, productsLoading, navigate, notify } = useStore();
  const [spotlightColor, setSpotlightColor] = useState<'charcoal' | 'indigo'>('charcoal');
  const [newsEmail, setNewsEmail] = useState('');
  const [newsBusy, setNewsBusy] = useState(false);

  const charcoal = products.find((p) => p.slug === 'off-duty-wide-leg-charcoal');
  const indigo = products.find((p) => p.slug === 'off-duty-wide-leg-indigo');
  const featured = spotlightColor === 'charcoal' ? charcoal : indigo;

  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 3);
  const corePieces = products.slice(0, 4);

  const submitNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsEmail.trim()) return;
    setNewsBusy(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsEmail.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Subscription failed.');
      notify(data.message || 'Subscribed.');
      setNewsEmail('');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Subscription failed.', true);
    } finally {
      setNewsBusy(false);
    }
  };

  return (
    <>
      {/* 01. Full-Screen Editorial Campaign Hero */}
      <section className="ob-hero" aria-label="Drop 01 Editorial Campaign">
        <img
          src="/images/hero-campaign.webp"
          alt="OFFBLACK DENIM Drop 01 brutalist concrete editorial concept campaign"
          className="ob-hero-media"
        />
        <div className="ob-hero-scrim" />
        <div className="ob-container ob-hero-content">
          <div>
            <span className="ob-eyebrow">Drop 01 / Off-Duty Wide-Leg Denim</span>
            <h1 className="ob-hero-title">
              Not Made <span className="ob-serif" style={{ textTransform: 'none', fontWeight: 400 }}>to</span> Fit In.
            </h1>
            <p className="ob-hero-sub">
              Denim for those who move differently.
            </p>
            <div className="ob-hero-ctas">
              <button
                type="button"
                id="hero-explore-btn"
                className="ob-btn ob-btn-primary"
                onClick={() => navigate('/shop')}
              >
                Explore the Collection <ArrowRight size={14} />
              </button>
              <button
                type="button"
                id="hero-brand-btn"
                className="ob-btn ob-btn-secondary"
                onClick={() => navigate('/about')}
              >
                Discover the Brand
              </button>
            </div>
          </div>

          <div className="ob-hero-meta">
            <span>Signature Piece · ₹730 INR</span>
            <span>Charcoal &amp; Light Indigo Washes</span>
            <span>Concept Campaign Visual Preview</span>
          </div>
        </div>
      </section>

      {/* 02. Featured Signature Product Spotlight */}
      <section className="ob-section" aria-label="Featured Product Spotlight">
        <div className="ob-container">
          <div className="ob-spotlight">
            <div className="ob-spotlight-visuals">
              <div className="ob-spotlight-frame" style={{ aspectRatio: '3 / 4' }}>
                <img
                  src={spotlightColor === 'charcoal' ? '/images/charcoal-000.webp' : '/images/indigo-front-ref.webp'}
                  alt={`Off-Duty Wide-Leg Denim in ${spotlightColor}`}
                />
                <div className="ob-card-tags">
                  <span className="ob-tag ob-tag-light">
                    {spotlightColor === 'charcoal' ? '8-Angle Concept Viewer' : 'Reference Garment Photo'}
                  </span>
                </div>
              </div>
              <div className="ob-spotlight-stack">
                <div className="ob-spotlight-frame">
                  <img
                    src={
                      spotlightColor === 'charcoal'
                        ? '/images/charcoal-detail-front.webp'
                        : '/images/indigo-detail-front-ref.webp'
                    }
                    alt="Horizontal faded upper thigh detailing close-up"
                  />
                </div>
                <div className="ob-spotlight-frame">
                  <img
                    src={
                      spotlightColor === 'charcoal'
                        ? '/images/charcoal-detail-back.webp'
                        : '/images/indigo-detail-back-ref.webp'
                    }
                    alt="Debossed tan OFFBLACK leather back waist patch"
                  />
                </div>
              </div>
            </div>

            <div>
              <span className="ob-eyebrow">Featured Garment · Drop 01</span>
              <h2 className="ob-section-title">
                Off-Duty <span className="ob-serif" style={{ textTransform: 'none' }}>Wide-Leg</span>
              </h2>
              <p style={{ color: 'var(--ink-secondary)', marginTop: 14, fontSize: '0.94rem', maxWidth: '46ch' }}>
                Built around an unhurried, oversized silhouette with four distinctive horizontal faded whisker bands
                across the upper thighs, soft stone-wash thigh depth, copper hardware, and our debossed tan leather
                rear patch.
              </p>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 22 }}>
                <button
                  type="button"
                  id="spotlight-charcoal-btn"
                  className={`ob-chip ${spotlightColor === 'charcoal' ? 'is-active' : ''}`}
                  onClick={() => setSpotlightColor('charcoal')}
                >
                  Washed Charcoal
                </button>
                <button
                  type="button"
                  id="spotlight-indigo-btn"
                  className={`ob-chip ${spotlightColor === 'indigo' ? 'is-active' : ''}`}
                  onClick={() => setSpotlightColor('indigo')}
                >
                  Light Indigo
                </button>
              </div>

              <ul className="ob-spec-list">
                <li>
                  <span className="ob-spec-key">Price</span>
                  <span className="ob-spec-val ob-mono">{formatInr(730)}</span>
                </li>
                <li>
                  <span className="ob-spec-key">Silhouette</span>
                  <span className="ob-spec-val">Oversized Wide-Leg · Relaxed Rise</span>
                </li>
                <li>
                  <span className="ob-spec-key">Signature Wash</span>
                  <span className="ob-spec-val">4-Band Horizontal Thigh Fade</span>
                </li>
                <li>
                  <span className="ob-spec-key">Hardware</span>
                  <span className="ob-spec-val">Copper Shank Button · Twin-Needle Stitch</span>
                </li>
                <li>
                  <span className="ob-spec-key">Label Patch</span>
                  <span className="ob-spec-val">Tan Leather Debossed OFFBLACK</span>
                </li>
                <li>
                  <span className="ob-spec-key">Checkout</span>
                  <span className="ob-spec-val">UPI &amp; PhonePe (India)</span>
                </li>
              </ul>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <button
                  type="button"
                  id="spotlight-pdp-btn"
                  className="ob-btn ob-btn-primary"
                  onClick={() =>
                    navigate(`/products/${featured?.slug || (spotlightColor === 'charcoal' ? 'off-duty-wide-leg-charcoal' : 'off-duty-wide-leg-indigo')}`)
                  }
                >
                  {spotlightColor === 'charcoal' && <RotateCw size={14} />}
                  {spotlightColor === 'charcoal' ? 'Inspect in 360°' : 'View Reference Details'}
                </button>
                <button
                  type="button"
                  className="ob-btn ob-btn-secondary"
                  onClick={() => navigate('/collections/wide-leg-denim')}
                >
                  All Wide-Leg
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 03. Brand Introduction Band */}
      <section className="ob-section" style={{ paddingBlock: 'clamp(56px, 7vw, 96px)' }}>
        <div className="ob-container" style={{ maxWidth: 960, textAlign: 'center' }}>
          <span className="ob-eyebrow">Label Philosophy</span>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(2rem, 4.8vw, 4rem)',
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: '-0.03em',
              margin: '18px auto 20px',
              textTransform: 'uppercase',
            }}
          >
            We Don&apos;t Follow <span className="ob-serif" style={{ textTransform: 'none', fontWeight: 400 }}>the</span> Fit.
          </h2>
          <p style={{ fontSize: 'clamp(0.96rem, 1.3vw, 1.1rem)', color: 'var(--ink-secondary)', maxWidth: '58ch', margin: '0 auto 28px', lineHeight: 1.7 }}>
            OFFBLACK exists between Japanese vintage denim restraint, Seoul silhouette volume, and quiet architectural
            wardrobe staples. Every cut favors drape, texture, and character over passing noise.
          </p>
          <button type="button" className="ob-btn ob-btn-secondary" onClick={() => navigate('/about')}>
            Read Our Story <ArrowRight size={14} />
          </button>
        </div>
      </section>

      {/* 04. New Arrivals */}
      <section className="ob-section">
        <div className="ob-container">
          <div className="ob-section-head">
            <div>
              <span className="ob-eyebrow">Drop 01 / Latest</span>
              <h2 className="ob-section-title">New Arrivals</h2>
            </div>
            <button type="button" className="ob-btn ob-btn-secondary" onClick={() => navigate('/collections/new-arrivals')}>
              View All Arrivals <ArrowRight size={14} />
            </button>
          </div>

          {productsLoading ? (
            <p className="ob-mono" style={{ color: 'var(--ink-muted)' }}>Loading live catalog...</p>
          ) : (
            <div className="ob-product-grid">
              {newArrivals.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 05. Dedicated Collections Showcase */}
      <section className="ob-section">
        <div className="ob-container">
          <div className="ob-section-head">
            <div>
              <span className="ob-eyebrow">Browse by Direction</span>
              <h2 className="ob-section-title">Collections</h2>
            </div>
            <button type="button" className="ob-btn ob-btn-secondary" onClick={() => navigate('/shop')}>
              Full Catalogue <ArrowRight size={14} />
            </button>
          </div>

          <div className="ob-collections-grid">
            {COLLECTION_CATALOG.map((col) => (
              <button
                key={col.slug}
                type="button"
                className="ob-collection-tile"
                onClick={() => navigate(`/collections/${col.slug}`)}
              >
                <img src={col.image} alt={col.title} loading="lazy" />
                <div className="ob-collection-tile-content">
                  <span className="ob-mono" style={{ fontSize: '0.62rem', color: 'var(--ob-silver)' }}>
                    {col.eyebrow}
                  </span>
                  <h3>{col.title}</h3>
                  <p>{col.description}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 06. Core Staples / Featured Lineup */}
      <section className="ob-section">
        <div className="ob-container">
          <div className="ob-section-head">
            <div>
              <span className="ob-eyebrow">Archive &amp; Core Rotation</span>
              <h2 className="ob-section-title">Signature Lineup</h2>
            </div>
            <span className="ob-mono" style={{ color: 'var(--ink-muted)' }}>
              Drop 01 Live · Concept Wash Studies Clearly Marked
            </span>
          </div>

          <div className="ob-product-grid ob-product-grid-4">
            {corePieces.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 07. Secondary Editorial Campaign Banner */}
      <section className="ob-campaign-band" aria-label="Lookbook Campaign">
        <img
          src="/images/campaign-secondary.webp"
          alt="OFFBLACK editorial lookbook concept pairing charcoal and light indigo wide-leg denim"
          loading="lazy"
        />
        <div className="ob-container">
          <div className="ob-campaign-copy">
            <span className="ob-eyebrow">Campaign 01 / Concrete Study</span>
            <h2 className="ob-section-title" style={{ marginTop: 14 }}>
              Two Washes. <span className="ob-serif" style={{ textTransform: 'none' }}>One</span> Proportion.
            </h2>
            <p style={{ color: 'var(--ob-offwhite)', opacity: 0.9, margin: '18px 0 28px', maxWidth: '48ch' }}>
              Washed Charcoal and Vintage Light Indigo share the exact same Drop 01 wide-leg pattern block—balancing
              monochrome restraint with classic sun-faded denim heritage.
            </p>
            <button type="button" className="ob-btn ob-btn-primary" onClick={() => navigate('/lookbook')}>
              Open the Lookbook <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* 08. Light Editorial Visual Identity & Packaging System */}
      <section className="ob-section ob-section-light" aria-label="Brand Visual Identity and Packaging">
        <div className="ob-container">
          <div className="ob-section-head">
            <div>
              <span className="ob-eyebrow">Brand System / Concept Direction</span>
              <h2 className="ob-section-title">Labelling &amp; Packaging</h2>
            </div>
            <p style={{ maxWidth: '42ch', fontSize: '0.88rem', color: 'var(--ob-concrete-600)', margin: 0 }}>
              Every visual element—from the debossed leather patch to the hangtag specification grid and archival
              charcoal carton—shares one disciplined material vocabulary.
            </p>
          </div>

          <div className="ob-identity-grid">
            <div className="ob-specimen">
              <div className="ob-hangtag">
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, letterSpacing: '0.16em', fontSize: '0.9rem' }}>
                  OFFBLACK
                </div>
                <div className="ob-mono" style={{ fontSize: '0.56rem', color: '#555', margin: '6px 0 14px' }}>
                  DENIM / DROP 01
                </div>
                <div style={{ borderTop: '1px solid #111', borderBottom: '1px solid #111', padding: '8px 0', fontFamily: 'var(--font-mono)', fontSize: '0.56rem', lineHeight: 1.7 }}>
                  <div>STYLE: OB-D01-CH</div>
                  <div>CUT: WIDE-LEG</div>
                  <div>PRICE: ₹730 INR</div>
                </div>
              </div>
              <div>
                <div className="ob-mono" style={{ fontSize: '0.62rem', color: '#555' }}>01 / GARMENT TAG</div>
                <div style={{ fontSize: '0.86rem', marginTop: 4 }}>Uncoated off-white cotton card with technical style spec and matte black twine.</div>
              </div>
            </div>

            <div className="ob-specimen">
              <div style={{ aspectRatio: '4 / 3', overflow: 'hidden', border: '1px solid rgba(0,0,0,0.14)', marginBottom: 20 }}>
                <img
                  src="/images/charcoal-detail-back.webp"
                  alt="Debossed tan OFFBLACK leather waist patch close-up"
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
              <div>
                <div className="ob-mono" style={{ fontSize: '0.62rem', color: '#555' }}>02 / WAIST PATCH</div>
                <div style={{ fontSize: '0.86rem', marginTop: 4 }}>Tan cognac rear waist patch debossed with the OFFBLACK wordmark and double-border stitch.</div>
              </div>
            </div>

            <div className="ob-specimen">
              <div className="ob-box-mock" style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <BrandLogoMark />
                  <span className="ob-mono" style={{ fontSize: '0.58rem', color: 'var(--ob-silver)' }}>ARCHIVE BOX 01</span>
                </div>
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 700, letterSpacing: '0.16em' }}>
                    OFFBLACK
                  </div>
                  <div className="ob-mono" style={{ fontSize: '0.56rem', color: 'var(--ob-concrete-400)', marginTop: 4 }}>
                    MATTE CHARCOAL CARTON · COTTON TISSUE WRAP
                  </div>
                </div>
              </div>
              <div>
                <div className="ob-mono" style={{ fontSize: '0.62rem', color: '#555' }}>03 / DISPATCH PACKAGING</div>
                <div style={{ fontSize: '0.86rem', marginTop: 4 }}>Minimalist matte charcoal shipping sleeve pairing acid-free off-white tissue and woven seal.</div>
              </div>
            </div>
          </div>

          <div className="ob-swatch-strip" aria-label="Brand Color Palette">
            {BRAND_CONFIG.palette.map((sw) => (
              <div key={sw.hex} className="ob-swatch-cell" style={{ background: sw.hex, color: sw.ink }}>
                <div>{sw.name}</div>
                <div style={{ opacity: 0.72 }}>{sw.hex}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 09. Newsletter Section */}
      <section className="ob-section" style={{ textAlign: 'center' }}>
        <div className="ob-container" style={{ maxWidth: 640 }}>
          <span className="ob-eyebrow">Private Dispatch</span>
          <h2 className="ob-section-title" style={{ marginTop: 12 }}>
            Early Access <span className="ob-serif" style={{ textTransform: 'none' }}>to</span> Next Drops
          </h2>
          <p style={{ color: 'var(--ink-secondary)', margin: '16px auto 28px', fontSize: '0.9rem' }}>
            Receive quiet notes when upcoming wash studies move into limited production. No clutter, no daily promos.
          </p>
          <form onSubmit={submitNewsletter} style={{ display: 'flex', maxWidth: 460, margin: '0 auto' }}>
            <label htmlFor="home-newsletter-email" className="ob-sr-only">Email address</label>
            <input
              id="home-newsletter-email"
              type="email"
              required
              placeholder="you@domain.com"
              className="ob-input"
              style={{ flex: 1, borderRight: 'none' }}
              value={newsEmail}
              onChange={(e) => setNewsEmail(e.target.value)}
            />
            <button type="submit" id="home-newsletter-btn" className="ob-btn ob-btn-primary" disabled={newsBusy}>
              {newsBusy ? 'Saving...' : 'Subscribe'}
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
