import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function AboutPage() {
  const { navigate } = useStore();

  return (
    <>
      <section className="ob-section" style={{ paddingBlock: 'clamp(64px, 9vw, 128px)' }}>
        <div className="ob-container" style={{ maxWidth: 980 }}>
          <span className="ob-eyebrow">About OFFBLACK</span>
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(2.6rem, 6vw, 5.2rem)',
              fontWeight: 800,
              lineHeight: 0.96,
              letterSpacing: '-0.035em',
              margin: '18px 0 28px',
              textTransform: 'uppercase',
            }}
          >
            We Don&apos;t Follow <span className="ob-serif" style={{ textTransform: 'none', fontWeight: 400 }}>the</span> Fit.
          </h1>
          <p style={{ fontSize: 'clamp(1.05rem, 1.5vw, 1.28rem)', color: 'var(--ink-secondary)', maxWidth: '62ch', lineHeight: 1.65 }}>
            OFFBLACK is an independent denim and contemporary streetwear label built around relaxed geometry, washed
            monochrome surfaces, and honest construction. No inflated luxury theatrics—just garments with weight, drape,
            and quiet individuality.
          </p>
        </div>
      </section>

      <section className="ob-section" style={{ paddingTop: 0 }}>
        <div className="ob-container">
          <div style={{ border: '1px solid var(--line-subtle)', overflow: 'hidden', marginBottom: 48 }}>
            <img
              src="/images/campaign-secondary.webp"
              alt="OFFBLACK editorial concrete architecture concept lookbook"
              style={{ width: '100%', maxHeight: '72vh', objectFit: 'cover', objectPosition: 'center 22%' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 36 }}>
            <div>
              <span className="ob-mono" style={{ color: 'var(--ink-muted)' }}>01 / SILHOUETTE</span>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', margin: '10px 0 12px', textTransform: 'uppercase' }}>
                Space to Move
              </h2>
              <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', lineHeight: 1.7 }}>
                Rather than chasing tapered trends, our pattern block starts wide at the thigh and falls straight to the
                hem. Proportions take cues from contemporary Seoul streetwear and classic archival work trousers.
              </p>
            </div>

            <div>
              <span className="ob-mono" style={{ color: 'var(--ink-muted)' }}>02 / WASH CULTURE</span>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', margin: '10px 0 12px', textTransform: 'uppercase' }}>
                Controlled Patina
              </h2>
              <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', lineHeight: 1.7 }}>
                Drawing quietly from Japanese vintage denim fading, Drop 01 introduces our four-band horizontal thigh
                detail over washed charcoal and sun-faded light indigo bases—distinctive up close, calm across the room.
              </p>
            </div>

            <div>
              <span className="ob-mono" style={{ color: 'var(--ink-muted)' }}>03 / TRANSPARENCY</span>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', margin: '10px 0 12px', textTransform: 'uppercase' }}>
                Real Product First
              </h2>
              <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', lineHeight: 1.7 }}>
                We clearly distinguish reference garment photography from digital wash concept studies and multi-angle
                visual previews. No fabricated reviews, no invented awards, and no fake checkout confirmations.
              </p>
            </div>
          </div>

          <div style={{ marginTop: 56, paddingTop: 32, borderTop: '1px solid var(--line-subtle)', display: 'flex', flexWrap: 'wrap', gap: 14 }}>
            <button type="button" className="ob-btn ob-btn-primary" onClick={() => navigate('/shop')}>
              Explore Drop 01 <ArrowRight size={14} />
            </button>
            <button type="button" className="ob-btn ob-btn-secondary" onClick={() => navigate('/products/off-duty-wide-leg-charcoal')}>
              Inspect Flagship Denim in 360°
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
