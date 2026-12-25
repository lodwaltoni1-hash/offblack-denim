import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { BRAND_CONFIG, formatInr } from '../config/brand';
import { useStore } from '../context/StoreContext';

const FAQ_ITEMS = [
  {
    q: 'How does the Off-Duty Wide-Leg Denim fit?',
    a: 'It is cut with a relaxed rise and generous wide-leg volume designed to break cleanly over low-top sneakers. Take your usual waist size for the intended oversized drape, or size down one for a closer waist.',
  },
  {
    q: 'Are the product photos actual photographs or visual previews?',
    a: 'We label every product transparently. Vintage Light Indigo shows crops from the supplied garment reference photography. Washed Charcoal uses an 8-angle visual concept turntable based faithfully on the supplied charcoal reference. Additional wash variations are marked clearly as digital wash concept studies.',
  },
  {
    q: 'Which payment methods are supported?',
    a: 'Checkout is built specifically for Indian INR orders with PhonePe Payment Gateway and direct UPI app/QR workflows. Until merchant PhonePe API keys or a verified merchant UPI VPA are connected, orders are strictly reserved as awaiting payment—no charge or fake confirmation is ever simulated.',
  },
  {
    q: 'Can I cancel an unpaid order?',
    a: 'Yes. Open My Orders and click Cancel Order while the order is awaiting payment. Reserved stock is immediately returned to live inventory.',
  },
  {
    q: 'How much is shipping across India?',
    a: `Orders above ${formatInr(BRAND_CONFIG.freeShippingThresholdInr)} qualify for complimentary shipping across India. Below that threshold, a flat ${formatInr(BRAND_CONFIG.flatShippingInr)} shipping rate applies.`,
  },
];

export function ContactPage() {
  const { notify } = useStore();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [busy, setBusy] = useState(false);
  const [refId, setRefId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not send message.');
      setRefId(data.referenceId);
      setForm({ name: '', email: '', subject: '', message: '' });
      notify(`Inquiry logged (${data.referenceId}).`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Submission error.', true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="ob-section" style={{ minHeight: '72vh' }}>
      <div className="ob-container" style={{ maxWidth: 880 }}>
        <span className="ob-eyebrow">Client Support</span>
        <h1 className="ob-section-title" style={{ marginTop: 10, marginBottom: 16 }}>Contact Studio</h1>
        <div className="ob-alert" style={{ marginBottom: 28 }}>
          <strong>Direct channels pending launch configuration:</strong> Email ({BRAND_CONFIG.supportEmail}),
          location ({BRAND_CONFIG.studioLocation}), and social ({BRAND_CONFIG.instagramHandle}). Inquiries submitted
          below are saved reliably to the brand inbox database.
        </div>

        {refId && (
          <div className="ob-alert ob-alert-ok" style={{ marginBottom: 20 }}>
            Message recorded successfully under reference <strong>{refId}</strong>.
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="ob-input-row">
            <div className="ob-field">
              <label htmlFor="contact-name">Name</label>
              <input id="contact-name" type="text" required className="ob-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="ob-field">
              <label htmlFor="contact-email">Email</label>
              <input id="contact-email" type="email" required className="ob-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
          </div>
          <div className="ob-field">
            <label htmlFor="contact-subject">Subject</label>
            <input id="contact-subject" type="text" required className="ob-input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
          </div>
          <div className="ob-field">
            <label htmlFor="contact-message">Message</label>
            <textarea id="contact-message" rows={5} required className="ob-textarea" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          </div>
          <button type="submit" id="contact-submit-btn" className="ob-btn ob-btn-primary" disabled={busy}>
            {busy ? 'Sending...' : 'Send Inquiry'}
          </button>
        </form>
      </div>
    </section>
  );
}

export function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number>(0);

  return (
    <section className="ob-section" style={{ minHeight: '72vh' }}>
      <div className="ob-container" style={{ maxWidth: 820 }}>
        <span className="ob-eyebrow">Information</span>
        <h1 className="ob-section-title" style={{ marginTop: 10, marginBottom: 28 }}>FAQ</h1>
        <div className="ob-accordion">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q} className="ob-accordion-item">
                <button type="button" className="ob-accordion-trigger" aria-expanded={isOpen} onClick={() => setOpenIdx(isOpen ? -1 : idx)}>
                  {item.q}
                  <ChevronDown size={15} style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 200ms' }} />
                </button>
                {isOpen && <div className="ob-accordion-panel">{item.a}</div>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function PolicyPage({ kind }: { kind: 'shipping' | 'returns' | 'privacy' | 'terms' }) {
  const copy = {
    shipping: {
      title: 'Shipping Policy',
      eyebrow: 'Fulfilment / India Dispatch',
      paragraphs: [
        `OFFBLACK ships across India in INR. Orders totaling ${formatInr(BRAND_CONFIG.freeShippingThresholdInr)} or more qualify for complimentary shipping; orders below that threshold carry a flat ${formatInr(BRAND_CONFIG.flatShippingInr)} delivery charge.`,
        'Order reservations are held in awaiting-payment status until genuine UPI or PhonePe payment verification completes. Verified dispatch windows and courier tracking partners must be published here before live commercial checkout opens.',
      ],
    },
    returns: {
      title: 'Returns & Exchanges',
      eyebrow: 'Client Care',
      paragraphs: [
        'Unworn garments with original hangtags, waist patch condition intact, and dispatch packaging may be requested for size exchange or return once commercial fulfilment terms are finalized.',
        'Final return-window duration, reverse-pickup availability, and refund settlement timelines should be confirmed by the merchant prior to opening public sales.',
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      eyebrow: 'Data Handling',
      paragraphs: [
        'Customer shipping addresses, emails, Indian mobile numbers, saved wishlists, shopping bag entries, and order references are collected strictly to fulfill inquiries, restock alerts, and orders.',
        'Account records are protected with authenticated access controls so customers can view only their own bags, wishlists, alerts, and order records. We do not sell customer data or store payment card credentials or UPI PINs.',
      ],
    },
    terms: {
      title: 'Terms & Conditions',
      eyebrow: 'Storefront Governance',
      paragraphs: [
        'All prices are displayed in Indian Rupees (INR). Product imagery transparently indicates whether an item shows actual reference photography, multi-angle concept renders, or digital wash concept studies.',
        BRAND_CONFIG.businessNotice,
      ],
    },
  }[kind];

  return (
    <section className="ob-section" style={{ minHeight: '72vh' }}>
      <div className="ob-container" style={{ maxWidth: 800 }}>
        <span className="ob-eyebrow">{copy.eyebrow}</span>
        <h1 className="ob-section-title" style={{ marginTop: 10, marginBottom: 24 }}>{copy.title}</h1>
        {copy.paragraphs.map((text, idx) => (
          <p key={idx} style={{ fontSize: '0.96rem', color: 'var(--ink-secondary)', lineHeight: 1.75, marginBottom: 18 }}>
            {text}
          </p>
        ))}
        <div className="ob-disclosure" style={{ marginTop: 28 }}>
          <strong>LAUNCH CHECKLIST:</strong> {BRAND_CONFIG.businessNotice}
        </div>
      </div>
    </section>
  );
}
