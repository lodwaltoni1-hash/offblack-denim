import { useState } from 'react';
import { X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { MeasurementRow } from '../types';

const DEFAULT_ROWS: MeasurementRow[] = [
  { size: '28', waistIn: 28, riseIn: 12.2, thighIn: 13.0, outseamIn: 41.5, openingIn: 9.8 },
  { size: '30', waistIn: 30, riseIn: 12.5, thighIn: 13.5, outseamIn: 42.0, openingIn: 10.2 },
  { size: '32', waistIn: 32, riseIn: 12.8, thighIn: 14.0, outseamIn: 42.5, openingIn: 10.6 },
  { size: '34', waistIn: 34, riseIn: 13.2, thighIn: 14.6, outseamIn: 43.0, openingIn: 11.0 },
  { size: '36', waistIn: 36, riseIn: 13.5, thighIn: 15.2, outseamIn: 43.5, openingIn: 11.4 },
];

export function SizeGuideModal() {
  const { sizeGuideOpen, setSizeGuideOpen } = useStore();
  const [unit, setUnit] = useState<'in' | 'cm'>('in');

  if (!sizeGuideOpen) return null;

  const fmt = (val: number) => (unit === 'in' ? `${val.toFixed(1)}"` : `${(val * 2.54).toFixed(1)} cm`);

  return (
    <div className="ob-modal" role="dialog" aria-modal="true" aria-label="Off-Duty Wide-Leg Denim Size Guide">
      <div className="ob-backdrop" onClick={() => setSizeGuideOpen(false)} />
      <div className="ob-modal-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <div>
            <span className="ob-eyebrow">Reference Spec</span>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', margin: '8px 0 0', textTransform: 'uppercase' }}>
              Wide-Leg Size Guide
            </h2>
          </div>
          <button
            type="button"
            id="sizeguide-close-btn"
            className="ob-icon-btn"
            aria-label="Close size guide"
            onClick={() => setSizeGuideOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', marginBottom: 18 }}>
          Measurements below are approximate garment-flat reference targets for our oversized wide-leg block. Verify final
          production grading before launch.
        </p>

        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <button type="button" className={`ob-chip ${unit === 'in' ? 'is-active' : ''}`} onClick={() => setUnit('in')}>
            Inches
          </button>
          <button type="button" className={`ob-chip ${unit === 'cm' ? 'is-active' : ''}`} onClick={() => setUnit('cm')}>
            Centimetres
          </button>
        </div>

        <div className="ob-table-wrap">
          <table className="ob-table">
            <thead>
              <tr>
                <th>Size</th>
                <th>Waist</th>
                <th>Front Rise</th>
                <th>Thigh (Flat)</th>
                <th>Outseam</th>
                <th>Leg Opening</th>
              </tr>
            </thead>
            <tbody>
              {DEFAULT_ROWS.map((row) => (
                <tr key={row.size}>
                  <td>{row.size}</td>
                  <td>{fmt(row.waistIn)}</td>
                  <td>{fmt(row.riseIn)}</td>
                  <td>{fmt(row.thighIn)}</td>
                  <td>{fmt(row.outseamIn)}</td>
                  <td>{fmt(row.openingIn)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="ob-disclosure" style={{ marginTop: 18 }}>
          <strong>FIT NOTE:</strong> Designed for a relaxed, boxy hang with subtle stacking at the shoe. Take your usual
          waist for the intended oversized silhouette, or size down one for a closer waist fit.
        </div>
      </div>
    </div>
  );
}
