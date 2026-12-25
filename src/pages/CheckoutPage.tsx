import React, { useState } from 'react';
import { ExternalLink, ShieldAlert, Smartphone, QrCode } from 'lucide-react';
import { BRAND_CONFIG, INDIAN_STATES, formatInr } from '../config/brand';
import { useStore } from '../context/StoreContext';
import type { OrderRecord } from '../types';

export function CheckoutPage() {
  const {
    user,
    signIn,
    cartItems,
    products,
    cartSubtotalInr,
    paymentConfig,
    getIdToken,
    navigate,
    notify,
  } = useStore();

  const [paymentMethod, setPaymentMethod] = useState<'PHONEPE' | 'UPI'>('UPI');
  const [customerUpiId, setCustomerUpiId] = useState('');
  const [shipping, setShipping] = useState({
    fullName: user?.displayName || '',
    email: user?.email || '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: 'Maharashtra',
    pincode: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<OrderRecord | null>(null);
  const [upiQrDataUrl, setUpiQrDataUrl] = useState<string | null>(null);
  const [utrInput, setUtrInput] = useState('');
  const [utrBusy, setUtrBusy] = useState(false);

  const shippingInr =
    cartSubtotalInr === 0 || cartSubtotalInr >= BRAND_CONFIG.freeShippingThresholdInr
      ? 0
      : BRAND_CONFIG.flatShippingInr;
  const totalInr = cartSubtotalInr + shippingInr;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const token = await getIdToken();
      const itemsPayload = cartItems.map((i) => ({
        productId: i.productId,
        size: i.size,
        quantity: i.quantity,
      }));
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          shipping,
          paymentMethod,
          customerUpiId: paymentMethod === 'UPI' ? customerUpiId.trim() : '',
          items: itemsPayload,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not record order.');

      setCreatedOrder(data.order);
      setUpiQrDataUrl(data.upiQrDataUrl || null);
      notify(`Order ${data.order.orderNumber} recorded — awaiting payment.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Checkout error.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitUtr = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createdOrder) return;
    setUtrBusy(true);
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/orders/${createdOrder.id}/submit-utr`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ utr: utrInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save UTR.');
      setCreatedOrder(data.order);
      setUtrInput('');
      notify('UTR submitted — awaiting merchant verification.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not save UTR.', true);
    } finally {
      setUtrBusy(false);
    }
  };

  // Order recorded screen — strictly honest status (never fake-paid!)
  if (createdOrder) {
    const isPaid = createdOrder.paymentStatus === 'PAID';
    return (
      <section className="ob-section" style={{ minHeight: '72vh' }}>
        <div className="ob-container" style={{ maxWidth: 760 }}>
          <span className="ob-eyebrow">Order Reference Logged</span>
          <h1 className="ob-section-title" style={{ marginTop: 12 }}>
            {createdOrder.orderNumber}
          </h1>

          <div
            className={`ob-alert ${isPaid ? 'ob-alert-ok' : 'ob-alert-warn'}`}
            style={{ marginTop: 22 }}
            role="status"
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <ShieldAlert size={16} />
              <strong className="ob-mono">Status: {createdOrder.paymentStatus.replace(/_/g, ' ')}</strong>
            </div>
            <p style={{ margin: 0 }}>{createdOrder.paymentNote}</p>
          </div>

          {/* Genuine PhonePe PG redirect */}
          {createdOrder.phonepeRedirectUrl && (
            <div style={{ marginTop: 24, padding: 22, border: '1px solid var(--line-strong)', background: 'var(--ob-charcoal-950)' }}>
              <h2 className="ob-mono" style={{ marginTop: 0 }}>Complete on PhonePe Gateway</h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                A verified PhonePe Payment Gateway session is ready for {formatInr(createdOrder.totalInr)}.
              </p>
              <a
                href={createdOrder.phonepeRedirectUrl}
                className="ob-btn ob-btn-primary"
                rel="noopener noreferrer"
              >
                Open PhonePe Payment Page <ExternalLink size={14} />
              </a>
            </div>
          )}

          {/* Genuine UPI QR & deep link when MERCHANT_UPI_VPA is configured */}
          {upiQrDataUrl && createdOrder.upiIntentUri && (
            <div
              style={{
                marginTop: 24,
                padding: 24,
                border: '1px solid var(--line-strong)',
                background: 'var(--ob-charcoal-950)',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 24,
                alignItems: 'center',
              }}
            >
              <div style={{ textAlign: 'center' }}>
                <img
                  src={upiQrDataUrl}
                  alt="Scan to pay via UPI"
                  style={{ width: 220, height: 220, margin: '0 auto', border: '1px solid var(--line-strong)' }}
                />
                <div className="ob-mono" style={{ marginTop: 8, fontSize: '0.62rem', color: 'var(--ink-muted)' }}>
                  Scan in PhonePe / GPay / Paytm / BHIM
                </div>
              </div>
              <div>
                <h2 className="ob-mono" style={{ marginTop: 0 }}>UPI Payment — {formatInr(createdOrder.totalInr)}</h2>
                <p style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>
                  Pay using any UPI app, then paste your exact 12-digit UTR reference below so the merchant can verify
                  receipt manually. Orders remain unconfirmed until verified.
                </p>
                <a href={createdOrder.upiIntentUri} className="ob-btn ob-btn-primary" style={{ marginBottom: 16 }}>
                  <Smartphone size={14} /> Open UPI App
                </a>
                <form onSubmit={handleSubmitUtr}>
                  <label htmlFor="utr-ref-input" className="ob-mono" style={{ fontSize: '0.64rem', display: 'block', marginBottom: 6 }}>
                    12-Digit UTR / Reference Number
                  </label>
                  <div style={{ display: 'flex' }}>
                    <input
                      id="utr-ref-input"
                      type="text"
                      inputMode="numeric"
                      maxLength={12}
                      placeholder="e.g. 412345678901"
                      className="ob-input"
                      style={{ borderRight: 'none' }}
                      value={utrInput}
                      onChange={(e) => setUtrInput(e.target.value.replace(/\D/g, '').slice(0, 12))}
                    />
                    <button type="submit" className="ob-btn ob-btn-secondary" disabled={utrBusy || utrInput.length !== 12}>
                      {utrBusy ? '...' : 'Submit'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Line items summary */}
          <div style={{ marginTop: 28, borderTop: '1px solid var(--line-subtle)', paddingTop: 20 }}>
            <div className="ob-mono" style={{ marginBottom: 12, color: 'var(--ink-muted)' }}>Reserved Items</div>
            {createdOrder.items.map((item) => (
              <div
                key={`${item.productId}-${item.size}`}
                style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--line-subtle)', fontSize: '0.88rem' }}
              >
                <span>
                  {item.name} — {item.colorway} (Size {item.size} × {item.quantity})
                </span>
                <span className="ob-mono">{formatInr(item.lineTotalInr)}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 14, fontFamily: 'var(--font-mono)', fontSize: '1rem' }}>
              <span>Total (INR)</span>
              <span>{formatInr(createdOrder.totalInr)}</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, marginTop: 28, flexWrap: 'wrap' }}>
            <button type="button" className="ob-btn ob-btn-primary" onClick={() => navigate('/orders')}>
              Track in My Orders
            </button>
            <button type="button" className="ob-btn ob-btn-secondary" onClick={() => navigate('/shop')}>
              Continue Browsing
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="ob-section" style={{ minHeight: '74vh' }}>
      <div className="ob-container">
        <span className="ob-eyebrow">India Dispatch / INR Checkout</span>
        <h1 className="ob-section-title" style={{ marginTop: 10, marginBottom: 32 }}>
          Checkout
        </h1>

        {!user ? (
          <div className="ob-alert" style={{ maxWidth: 520 }}>
            <p style={{ margin: '0 0 16px' }}>
              Please sign in with Google to save your shipping order record and reserve inventory securely.
            </p>
            <button type="button" className="ob-btn ob-btn-primary" onClick={signIn}>
              Sign in with Google
            </button>
          </div>
        ) : cartItems.length === 0 ? (
          <div className="ob-alert" style={{ maxWidth: 520 }}>
            <p style={{ margin: '0 0 16px' }}>Your shopping bag is empty.</p>
            <button type="button" className="ob-btn ob-btn-primary" onClick={() => navigate('/shop')}>
              Explore Drop 01
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmitOrder} className="ob-checkout-grid">
            <div>
              <h2 className="ob-mono" style={{ marginBottom: 18, color: 'var(--ink-secondary)' }}>
                01 / Shipping Information
              </h2>

              <div className="ob-input-row">
                <div className="ob-field">
                  <label htmlFor="ship-name">Full Name</label>
                  <input
                    id="ship-name"
                    type="text"
                    required
                    className="ob-input"
                    value={shipping.fullName}
                    onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })}
                  />
                </div>
                <div className="ob-field">
                  <label htmlFor="ship-phone">Mobile Number (India)</label>
                  <input
                    id="ship-phone"
                    type="tel"
                    required
                    placeholder="10-digit number"
                    className="ob-input"
                    value={shipping.phone}
                    onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="ob-field">
                <label htmlFor="ship-email">Email Address</label>
                <input
                  id="ship-email"
                  type="email"
                  required
                  className="ob-input"
                  value={shipping.email}
                  onChange={(e) => setShipping({ ...shipping, email: e.target.value })}
                />
              </div>

              <div className="ob-field">
                <label htmlFor="ship-addr1">Address Line 1</label>
                <input
                  id="ship-addr1"
                  type="text"
                  required
                  placeholder="House/Flat No., Building, Street"
                  className="ob-input"
                  value={shipping.addressLine1}
                  onChange={(e) => setShipping({ ...shipping, addressLine1: e.target.value })}
                />
              </div>

              <div className="ob-field">
                <label htmlFor="ship-addr2">Landmark / Area (Optional)</label>
                <input
                  id="ship-addr2"
                  type="text"
                  className="ob-input"
                  value={shipping.addressLine2}
                  onChange={(e) => setShipping({ ...shipping, addressLine2: e.target.value })}
                />
              </div>

              <div className="ob-input-row">
                <div className="ob-field">
                  <label htmlFor="ship-city">City</label>
                  <input
                    id="ship-city"
                    type="text"
                    required
                    className="ob-input"
                    value={shipping.city}
                    onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                  />
                </div>
                <div className="ob-field">
                  <label htmlFor="ship-pincode">PIN Code</label>
                  <input
                    id="ship-pincode"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    placeholder="6 digits"
                    className="ob-input"
                    value={shipping.pincode}
                    onChange={(e) => setShipping({ ...shipping, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })}
                  />
                </div>
              </div>

              <div className="ob-field">
                <label htmlFor="ship-state">State</label>
                <select
                  id="ship-state"
                  className="ob-select"
                  value={shipping.state}
                  onChange={(e) => setShipping({ ...shipping, state: e.target.value })}
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <hr className="ob-divider" />

              <h2 className="ob-mono" style={{ marginBottom: 14, color: 'var(--ink-secondary)' }}>
                02 / Payment Method (UPI &amp; PhonePe)
              </h2>

              {!paymentConfig?.livePaymentsEnabled && (
                <div className="ob-alert ob-alert-warn" style={{ marginBottom: 16 }}>
                  <strong className="ob-mono">Transparent Notice: </strong>
                  Live merchant PhonePe PG keys / UPI VPA are not connected yet. Submitting this form validates stock,
                  reserves inventory, and records an order strictly marked <strong>AWAITING PAYMENT SETUP</strong>. No
                  charge or fake confirmation is ever simulated.
                </div>
              )}

              <button
                type="button"
                id="pay-opt-upi"
                className={`ob-payment-option ${paymentMethod === 'UPI' ? 'is-active' : ''}`}
                onClick={() => setPaymentMethod('UPI')}
              >
                <QrCode size={20} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <strong style={{ fontFamily: 'var(--font-display)', fontSize: '0.96rem' }}>
                      UPI (GPay / PhonePe / Paytm / BHIM)
                    </strong>
                    <span className="ob-mono" style={{ fontSize: '0.58rem', color: paymentConfig?.upiVpaConfigured ? '#cde8d0' : '#e4b58d' }}>
                      {paymentConfig?.upiVpaConfigured ? 'READY' : 'MERCHANT VPA PENDING'}
                    </span>
                  </div>
                  <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                    Generates a verified UPI deep link &amp; scannable QR code when merchant VPA is configured, with manual 12-digit UTR submission.
                  </p>
                </div>
              </button>

              {paymentMethod === 'UPI' && (
                <div className="ob-field" style={{ paddingLeft: 12, marginTop: 4 }}>
                  <label htmlFor="customer-upi-id">Your UPI ID (Optional)</label>
                  <input
                    id="customer-upi-id"
                    type="text"
                    placeholder="name@ybl or name@okicici"
                    className="ob-input"
                    value={customerUpiId}
                    onChange={(e) => setCustomerUpiId(e.target.value)}
                  />
                </div>
              )}

              <button
                type="button"
                id="pay-opt-phonepe"
                className={`ob-payment-option ${paymentMethod === 'PHONEPE' ? 'is-active' : ''}`}
                onClick={() => setPaymentMethod('PHONEPE')}
              >
                <Smartphone size={20} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <strong style={{ fontFamily: 'var(--font-display)', fontSize: '0.96rem' }}>
                      PhonePe Payment Gateway
                    </strong>
                    <span className="ob-mono" style={{ fontSize: '0.58rem', color: paymentConfig?.phonepeConfigured ? '#cde8d0' : '#e4b58d' }}>
                      {paymentConfig?.phonepeConfigured
                        ? `${paymentConfig.phonepeEnv} CONNECTED`
                        : 'API KEYS PENDING'}
                    </span>
                  </div>
                  <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                    Server-signed SHA-256 PhonePe PG checkout with verified webhook confirmation. Supports PhonePe Wallet, UPI Intent, Cards &amp; Netbanking once activated.
                  </p>
                </div>
              </button>

              {errorMsg && (
                <div className="ob-alert ob-alert-err" role="alert" style={{ marginTop: 14 }}>
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                id="place-order-btn"
                className="ob-btn ob-btn-primary"
                style={{ width: '100%', marginTop: 18, padding: '16px 24px' }}
                disabled={submitting}
              >
                {submitting
                  ? 'Reserving Inventory...'
                  : paymentMethod === 'PHONEPE' && paymentConfig?.phonepeConfigured
                    ? `Continue to PhonePe (${formatInr(totalInr)})`
                    : `Reserve Order — ${formatInr(totalInr)} (${paymentMethod})`}
              </button>
            </div>

            {/* Order Summary */}
            <aside style={{ border: '1px solid var(--line-subtle)', background: 'var(--ob-charcoal-950)', padding: 24 }}>
              <h2 className="ob-mono" style={{ marginTop: 0, marginBottom: 18, color: 'var(--ink-secondary)' }}>
                Order Summary
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {cartItems.map((item) => {
                  const prod = products.find((p) => p.id === item.productId);
                  if (!prod) return null;
                  return (
                    <div
                      key={item.id}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '60px minmax(0, 1fr) auto',
                        gap: 12,
                        alignItems: 'center',
                        paddingBottom: 12,
                        borderBottom: '1px solid var(--line-subtle)',
                      }}
                    >
                      <img
                        src={prod.images.front}
                        alt={prod.name}
                        style={{ width: 60, aspectRatio: '3 / 4', objectFit: 'cover', border: '1px solid var(--line-subtle)' }}
                      />
                      <div>
                        <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.86rem', fontWeight: 600 }}>
                          {prod.name}
                        </div>
                        <div className="ob-mono" style={{ fontSize: '0.62rem', color: 'var(--ink-muted)' }}>
                          {prod.colorway} · Size {item.size} × {item.quantity}
                        </div>
                      </div>
                      <span className="ob-mono">{formatInr(prod.priceInr * item.quantity)}</span>
                    </div>
                  );
                })}
              </div>

              <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.86rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--ink-secondary)' }}>
                  <span>Subtotal</span>
                  <span className="ob-mono">{formatInr(cartSubtotalInr)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--ink-secondary)' }}>
                  <span>India Shipping</span>
                  <span className="ob-mono">{shippingInr === 0 ? 'Complimentary' : formatInr(shippingInr)}</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    paddingTop: 12,
                    borderTop: '1px solid var(--line-strong)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '1.05rem',
                  }}
                >
                  <span>Total</span>
                  <span>{formatInr(totalInr)}</span>
                </div>
              </div>
            </aside>
          </form>
        )}
      </div>
    </section>
  );
}
