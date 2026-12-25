import { useState } from 'react';
import { ExternalLink, Smartphone } from 'lucide-react';
import { formatInr } from '../config/brand';
import { useStore } from '../context/StoreContext';
import type { OrderRecord } from '../types';

export function OrdersPage() {
  const { user, signIn, orders, getIdToken, notify, navigate } = useStore();
  const [qrMap, setQrMap] = useState<Record<string, string>>({});
  const [utrMap, setUtrMap] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadQr = async (orderId: string) => {
    setBusyId(orderId);
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/orders/${orderId}/upi-qr`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'QR unavailable.');
      setQrMap((prev) => ({ ...prev, [orderId]: data.upiQrDataUrl }));
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to fetch QR.', true);
    } finally {
      setBusyId(null);
    }
  };

  const submitUtr = async (orderId: string) => {
    const utr = (utrMap[orderId] || '').trim();
    if (!/^\d{12}$/.test(utr)) {
      notify('Enter the exact 12-digit UTR number.', true);
      return;
    }
    setBusyId(orderId);
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/orders/${orderId}/submit-utr`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ utr }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save UTR.');
      setUtrMap((prev) => ({ ...prev, [orderId]: '' }));
      notify('UTR recorded — awaiting merchant verification.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error saving UTR.', true);
    } finally {
      setBusyId(null);
    }
  };

  const cancelOrder = async (order: OrderRecord) => {
    setBusyId(order.id);
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/orders/${order.id}/cancel`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unable to cancel.');
      notify(`Order ${order.orderNumber} cancelled and stock restored.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Cancellation failed.', true);
    } finally {
      setBusyId(null);
    }
  };

  const badgeClass = (status: string) => {
    if (status === 'PAID') return 'ob-status-pill is-paid';
    if (status === 'CANCELLED') return 'ob-status-pill is-cancelled';
    return 'ob-status-pill is-pending';
  };

  return (
    <section className="ob-section" style={{ minHeight: '72vh' }}>
      <div className="ob-container" style={{ maxWidth: 920 }}>
        <span className="ob-eyebrow">Client Account</span>
        <h1 className="ob-section-title" style={{ marginTop: 10, marginBottom: 28 }}>
          My Orders
        </h1>

        {!user ? (
          <div className="ob-alert">
            <p style={{ margin: '0 0 16px' }}>Sign in with Google to view your reserved orders and payment statuses.</p>
            <button type="button" className="ob-btn ob-btn-primary" onClick={signIn}>
              Sign in with Google
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="ob-alert">
            <p style={{ margin: '0 0 16px' }}>You haven&apos;t placed or reserved any orders yet.</p>
            <button type="button" className="ob-btn ob-btn-secondary" onClick={() => navigate('/shop')}>
              Browse Drop 01
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {orders.map((order) => {
              const isUnpaid =
                order.orderStatus !== 'CANCELLED' && order.paymentStatus !== 'PAID';
              return (
                <article
                  key={order.id}
                  style={{
                    border: '1px solid var(--line-strong)',
                    background: 'var(--ob-charcoal-950)',
                    padding: 24,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
                    <div>
                      <div className="ob-mono" style={{ fontSize: '0.92rem' }}>{order.orderNumber}</div>
                      <div className="ob-mono" style={{ fontSize: '0.62rem', color: 'var(--ink-muted)', marginTop: 4 }}>
                        {new Date(order.createdAt).toLocaleString('en-IN')} · {order.paymentMethod}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                      <span className={badgeClass(order.paymentStatus)}>
                        {order.paymentStatus.replace(/_/g, ' ')}
                      </span>
                      <span className="ob-mono" style={{ fontSize: '0.95rem' }}>{formatInr(order.totalInr)}</span>
                    </div>
                  </div>

                  <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', margin: '0 0 14px' }}>
                    {order.paymentNote}
                  </p>

                  <div style={{ borderTop: '1px solid var(--line-subtle)', paddingTop: 12, marginBottom: 16 }}>
                    {order.items.map((it) => (
                      <div
                        key={`${order.id}-${it.productId}-${it.size}`}
                        style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', padding: '5px 0' }}
                      >
                        <span>{it.name} · {it.colorway} (Size {it.size} × {it.quantity})</span>
                        <span className="ob-mono">{formatInr(it.lineTotalInr)}</span>
                      </div>
                    ))}
                  </div>

                  {order.utrReference && (
                    <div className="ob-mono" style={{ fontSize: '0.68rem', color: 'var(--ob-silver)', marginBottom: 12 }}>
                      Submitted UTR: {order.utrReference}
                    </div>
                  )}

                  {qrMap[order.id] && (
                    <div style={{ marginBottom: 16 }}>
                      <img src={qrMap[order.id]} alt="UPI QR" style={{ width: 180, border: '1px solid var(--line-strong)' }} />
                    </div>
                  )}

                  {isUnpaid && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                      {order.phonepeRedirectUrl && (
                        <a href={order.phonepeRedirectUrl} className="ob-btn ob-btn-primary" rel="noopener noreferrer">
                          Open PhonePe <ExternalLink size={13} />
                        </a>
                      )}
                      {order.upiIntentUri && (
                        <>
                          <a href={order.upiIntentUri} className="ob-btn ob-btn-primary">
                            <Smartphone size={13} /> Pay via UPI App
                          </a>
                          <button type="button" className="ob-btn ob-btn-secondary" disabled={busyId === order.id} onClick={() => loadQr(order.id)}>
                            Show QR
                          </button>
                          <div style={{ display: 'flex' }}>
                            <input
                              type="text"
                              inputMode="numeric"
                              maxLength={12}
                              placeholder="12-digit UTR"
                              className="ob-input"
                              style={{ width: 150, padding: '10px 12px', borderRight: 'none' }}
                              value={utrMap[order.id] || ''}
                              onChange={(e) => setUtrMap({ ...utrMap, [order.id]: e.target.value.replace(/\D/g, '').slice(0, 12) })}
                            />
                            <button
                              type="button"
                              className="ob-btn ob-btn-secondary"
                              disabled={busyId === order.id}
                              onClick={() => submitUtr(order.id)}
                            >
                              Submit UTR
                            </button>
                          </div>
                        </>
                      )}
                      <button
                        type="button"
                        className="ob-btn ob-btn-ghost"
                        disabled={busyId === order.id}
                        onClick={() => cancelOrder(order)}
                      >
                        Cancel Order
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
