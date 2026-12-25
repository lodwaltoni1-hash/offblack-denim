import { useStore } from '../context/StoreContext';

const TURNTABLE_PLATES = [
  { deg: '000°', src: '/images/charcoal-000.webp' },
  { deg: '045°', src: '/images/charcoal-045.webp' },
  { deg: '090°', src: '/images/charcoal-090.webp' },
  { deg: '135°', src: '/images/charcoal-135.webp' },
  { deg: '180°', src: '/images/charcoal-180.webp' },
  { deg: '225°', src: '/images/charcoal-225.webp' },
  { deg: '270°', src: '/images/charcoal-270.webp' },
  { deg: '315°', src: '/images/charcoal-315.webp' },
];

export function LookbookPage() {
  const { navigate } = useStore();

  return (
    <section className="ob-section">
      <div className="ob-container">
        <div className="ob-section-head">
          <div>
            <span className="ob-eyebrow">Editorial Archive / Concept Study</span>
            <h1 className="ob-section-title">Drop 01 Lookbook</h1>
          </div>
          <p style={{ maxWidth: '42ch', fontSize: '0.86rem', color: 'var(--ink-muted)', margin: 0 }}>
            Visual concept campaign frames created alongside the actual supplied Off-Duty Wide-Leg garment references.
          </p>
        </div>

        <div style={{ display: 'grid', gap: 20 }}>
          <figure style={{ margin: 0, border: '1px solid var(--line-subtle)' }}>
            <img src="/images/hero-campaign.webp" alt="Brutalist concrete campaign hero" style={{ width: '100%' }} />
            <figcaption className="ob-mono" style={{ padding: '12px 16px', color: 'var(--ink-muted)', fontSize: '0.64rem' }}>
              PLATE 01 — OFF-DUTY WIDE-LEG / WASHED CHARCOAL (CONCEPT CAMPAIGN)
            </figcaption>
          </figure>

          <figure style={{ margin: 0, border: '1px solid var(--line-subtle)' }}>
            <img src="/images/campaign-secondary.webp" alt="Concrete columns duo campaign" style={{ width: '100%' }} />
            <figcaption className="ob-mono" style={{ padding: '12px 16px', color: 'var(--ink-muted)', fontSize: '0.64rem' }}>
              PLATE 02 — WASHED CHARCOAL &amp; VINTAGE LIGHT INDIGO DUO (CONCEPT CAMPAIGN)
            </figcaption>
          </figure>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
            <figure style={{ margin: 0, border: '1px solid var(--line-subtle)' }}>
              <img src="/images/charcoal-detail-front.webp" alt="Macro front twill and copper button" style={{ width: '100%' }} />
              <figcaption className="ob-mono" style={{ padding: '10px 14px', color: 'var(--ink-muted)', fontSize: '0.62rem' }}>
                PLATE 03 — FOUR-BAND THIGH FADE &amp; HARDWARE MACRO
              </figcaption>
            </figure>
            <figure style={{ margin: 0, border: '1px solid var(--line-subtle)' }}>
              <img src="/images/charcoal-detail-back.webp" alt="Macro rear OFFBLACK leather patch" style={{ width: '100%' }} />
              <figcaption className="ob-mono" style={{ padding: '10px 14px', color: 'var(--ink-muted)', fontSize: '0.62rem' }}>
                PLATE 04 — DEBOSSED TAN OFFBLACK WAIST PATCH
              </figcaption>
            </figure>
          </div>

          <div style={{ marginTop: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
              <span className="ob-eyebrow">Contact Sheet / 360° Angle Sequence</span>
              <button
                type="button"
                className="ob-btn ob-btn-secondary"
                onClick={() => navigate('/products/off-duty-wide-leg-charcoal')}
              >
                Open Interactive 360° Viewer
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 }}>
              {TURNTABLE_PLATES.map((plate) => (
                <figure key={plate.deg} style={{ margin: 0, border: '1px solid var(--line-subtle)', background: 'var(--ob-concrete-600)' }}>
                  <img src={plate.src} alt={`Charcoal angle ${plate.deg}`} style={{ width: '100%', aspectRatio: '3 / 4', objectFit: 'cover' }} />
                  <figcaption className="ob-mono" style={{ padding: '8px 10px', background: 'var(--ob-charcoal-950)', fontSize: '0.62rem', color: 'var(--ink-secondary)' }}>
                    {plate.deg}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
