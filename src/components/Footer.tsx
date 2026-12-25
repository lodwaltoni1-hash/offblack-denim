import React, { useState } from 'react';
import { BRAND_CONFIG, COLLECTION_CATALOG } from '../config/brand';
import { useStore } from '../context/StoreContext';
import { AnimatedWordmark, BrandLogoMark } from './BrandMark';

export function Footer() {
  const { navigate, notify } = useStore();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not subscribe.');
      notify(data.message || 'Subscribed to OFFBLACK dispatches.');
      setEmail('');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Subscription failed.', true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <footer className="ob-footer" role="contentinfo">
      <div className="ob-container">
        <div className="ob-footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
              <BrandLogoMark />
              <AnimatedWordmark size="footer" />
            </div>
            <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', maxWidth: '34ch', margin: '0 0 20px' }}>
              Independent denim and contemporary streetwear centered on oversized wide-leg proportions, vintage washes,
              and deliberate minimalism.
            </p>
            <form onSubmit={handleSubscribe} style={{ display: 'flex', gap: 0, maxWidth: 340 }}>
              <label htmlFor="footer-newsletter-email" className="ob-sr-only">
                Email address for drop alerts
              </label>
              <input
                id="footer-newsletter-email"
                type="email"
                required
                placeholder="Email for Drop alerts"
                className="ob-input"
                style={{ flex: 1, borderRight: 'none' }}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button type="submit" id="footer-newsletter-submit" className="ob-btn ob-btn-primary" disabled={busy}>
                {busy ? '...' : 'Join'}
              </button>
            </form>
            <p className="ob-mono" style={{ marginTop: 12, fontSize: '0.6rem', color: 'var(--ink-muted)' }}>
              Support: {BRAND_CONFIG.supportEmail}
            </p>
          </div>

          <div>
            <h4>Collections</h4>
            <ul>
              {COLLECTION_CATALOG.map((col) => (
                <li key={col.slug}>
                  <button type="button" onClick={() => navigate(`/collections/${col.slug}`)}>
                    {col.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4>Label</h4>
            <ul>
              <li><button type="button" onClick={() => navigate('/about')}>About OFFBLACK</button></li>
              <li><button type="button" onClick={() => navigate('/lookbook')}>Editorial Lookbook</button></li>
              <li><button type="button" onClick={() => navigate('/shop')}>Full Catalogue</button></li>
              <li><button type="button" onClick={() => navigate('/orders')}>Order Status</button></li>
              <li><button type="button" onClick={() => navigate('/contact')}>Contact Studio</button></li>
            </ul>
          </div>

          <div>
            <h4>Client Care</h4>
            <ul>
              <li><button type="button" onClick={() => navigate('/faq')}>FAQ</button></li>
              <li><button type="button" onClick={() => navigate('/policies/shipping')}>Shipping Policy</button></li>
              <li><button type="button" onClick={() => navigate('/policies/returns')}>Returns &amp; Exchanges</button></li>
              <li><button type="button" onClick={() => navigate('/policies/privacy')}>Privacy Policy</button></li>
              <li><button type="button" onClick={() => navigate('/policies/terms')}>Terms &amp; Conditions</button></li>
            </ul>
          </div>
        </div>

        <div className="ob-footer-bottom">
          <span>© 2026 OFFBLACK DENIM. ALL RIGHTS RESERVED.</span>
          <span>PRICES IN INR · UPI &amp; PHONEPE INTEGRATION</span>
          <span>{BRAND_CONFIG.instagramHandle}</span>
        </div>
      </div>
    </footer>
  );
}
