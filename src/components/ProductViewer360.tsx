import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Minus, Pause, Play, Plus, RotateCw, X } from 'lucide-react';
import type { Product } from '../types';

interface Props {
  product: Product;
}

export function ProductViewer360({ product }: Props) {
  const spinFrames = product.images.spinFrames || [];
  const hasGenuineSpin = spinFrames.length >= 6;
  const gallery = product.images.gallery || [];

  const [mode, setMode] = useState<'spin' | 'gallery'>(hasGenuineSpin ? 'spin' : 'gallery');
  const [frameIndex, setFrameIndex] = useState(0);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [autoSpin, setAutoSpin] = useState(false);

  // Lightbox with true pinch-to-zoom & pan
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragStartRef = useRef<{ x: number; startFrame: number } | null>(null);
  const pinchDistRef = useRef<number | null>(null);
  const panStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  // Reset cleanly on colorway/product change
  useEffect(() => {
    setMode(hasGenuineSpin ? 'spin' : 'gallery');
    setFrameIndex(0);
    setGalleryIndex(0);
    setAutoSpin(false);
    setLightboxOpen(false);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }, [product.id, hasGenuineSpin]);

  // Preload all turntable frames for silky zero-flicker rotation
  useEffect(() => {
    spinFrames.forEach((f) => {
      const img = new Image();
      img.src = f.src;
    });
    gallery.forEach((g) => {
      const img = new Image();
      img.src = g.src;
    });
  }, [spinFrames, gallery]);

  useEffect(() => {
    if (!autoSpin || mode !== 'spin' || !hasGenuineSpin) return;
    const id = window.setInterval(() => {
      setFrameIndex((i) => (i + 1) % spinFrames.length);
    }, 420);
    return () => window.clearInterval(id);
  }, [autoSpin, mode, hasGenuineSpin, spinFrames.length]);

  const activeImageSrc =
    mode === 'spin' && hasGenuineSpin
      ? spinFrames[frameIndex]?.src
      : gallery[galleryIndex]?.src || product.images.front;

  const activeCaption =
    mode === 'spin' && hasGenuineSpin
      ? `${String(spinFrames[frameIndex]?.deg ?? 0).padStart(3, '0')}° · ${spinFrames[frameIndex]?.label}`
      : gallery[galleryIndex]?.caption || product.colorway;

  const onPointerDownStage = (e: React.PointerEvent<HTMLDivElement>) => {
    if (mode !== 'spin' || !hasGenuineSpin) return;
    if ((e.target as HTMLElement)?.closest('button')) return;
    setAutoSpin(false);
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = { x: e.clientX, startFrame: frameIndex };
  };

  const onPointerMoveStage = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current || mode !== 'spin' || !hasGenuineSpin) return;
    const dx = e.clientX - dragStartRef.current.x;
    const steps = Math.round(dx / 38);
    const len = spinFrames.length;
    const next = (((dragStartRef.current.startFrame - steps) % len) + len) % len;
    setFrameIndex(next);
  };

  const onPointerUpStage = () => {
    dragStartRef.current = null;
  };

  const onKeyDownStage = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (mode === 'spin' && hasGenuineSpin) {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setAutoSpin(false);
        setFrameIndex((i) => (i + 1) % spinFrames.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setAutoSpin(false);
        setFrameIndex((i) => (i - 1 + spinFrames.length) % spinFrames.length);
      }
    } else if (gallery.length > 1) {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setGalleryIndex((i) => (i + 1) % gallery.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setGalleryIndex((i) => (i - 1 + gallery.length) % gallery.length);
      }
    }
  };

  // Lightbox pinch-to-zoom & pan handlers
  const onLightboxTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchDistRef.current = Math.hypot(dx, dy);
    } else if (e.touches.length === 1 && zoom > 1) {
      panStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        ox: offset.x,
        oy: offset.y,
      };
    }
  };

  const onLightboxTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchDistRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const scaleDelta = dist / pinchDistRef.current;
      pinchDistRef.current = dist;
      setZoom((prev) => Math.max(1, Math.min(3.5, prev * scaleDelta)));
    } else if (e.touches.length === 1 && panStartRef.current && zoom > 1) {
      setOffset({
        x: panStartRef.current.ox + (e.touches[0].clientX - panStartRef.current.x),
        y: panStartRef.current.oy + (e.touches[0].clientY - panStartRef.current.y),
      });
    }
  };

  const onLightboxTouchEnd = () => {
    pinchDistRef.current = null;
    panStartRef.current = null;
  };

  const toggleDoubleZoom = () => {
    if (zoom > 1.05) {
      setZoom(1);
      setOffset({ x: 0, y: 0 });
    } else {
      setZoom(2.4);
    }
  };

  return (
    <div>
      <div className="ob-viewer-tabs" role="tablist" aria-label="Product viewer mode">
        {hasGenuineSpin && (
          <button
            type="button"
            role="tab"
            id="viewer-tab-360"
            aria-selected={mode === 'spin'}
            className={`ob-chip ${mode === 'spin' ? 'is-active' : ''}`}
            onClick={() => setMode('spin')}
          >
            <RotateCw size={12} style={{ marginRight: 6, verticalAlign: '-1px' }} />
            360° Turntable ({spinFrames.length} Angles)
          </button>
        )}
        <button
          type="button"
          role="tab"
          id="viewer-tab-gallery"
          aria-selected={mode === 'gallery'}
          className={`ob-chip ${mode === 'gallery' ? 'is-active' : ''}`}
          onClick={() => {
            setAutoSpin(false);
            setMode('gallery');
          }}
        >
          Studio Gallery ({gallery.length})
        </button>
      </div>

      <div
        className={`ob-viewer-stage ${mode === 'spin' && hasGenuineSpin ? 'is-spin' : ''}`}
        tabIndex={0}
        role="region"
        aria-label={mode === 'spin' ? 'Drag horizontally or use arrow keys to rotate garment 360 degrees' : 'Product studio photograph'}
        onPointerDown={onPointerDownStage}
        onPointerMove={onPointerMoveStage}
        onPointerUp={onPointerUpStage}
        onPointerCancel={onPointerUpStage}
        onKeyDown={onKeyDownStage}
      >
        <img src={activeImageSrc} alt={`${product.name} — ${activeCaption}`} draggable={false} />

        <div className="ob-viewer-hud">
          <div className="ob-viewer-top-bar">
            <span className="ob-tag">
              {mode === 'spin' && hasGenuineSpin
                ? `${String(spinFrames[frameIndex]?.deg ?? 0).padStart(3, '0')}° / 360°`
                : gallery[galleryIndex]?.label || 'View'}
            </span>
            <button
              type="button"
              id="viewer-zoom-open-btn"
              className="ob-tag"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => {
                setZoom(1);
                setOffset({ x: 0, y: 0 });
                setLightboxOpen(true);
              }}
              aria-label="Open high-resolution zoom viewer"
            >
              <Maximize2 size={12} /> Zoom
            </button>
          </div>
          {mode === 'spin' && hasGenuineSpin && (
            <div style={{ alignSelf: 'center' }}>
              <span className="ob-tag">Drag or slide to rotate · {spinFrames.length} distinct angle frames</span>
            </div>
          )}
        </div>
      </div>

      {mode === 'spin' && hasGenuineSpin ? (
        <div className="ob-viewer-controls">
          <label htmlFor="viewer-degree-slider" className="ob-sr-only">
            Rotation angle slider
          </label>
          <input
            id="viewer-degree-slider"
            type="range"
            min={0}
            max={spinFrames.length - 1}
            step={1}
            value={frameIndex}
            className="ob-viewer-range"
            onChange={(e) => {
              setAutoSpin(false);
              setFrameIndex(Number(e.target.value));
            }}
          />
          <div className="ob-viewer-snaps">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {[
                { label: 'Front 0°', idx: 0 },
                { label: 'Right 90°', idx: 2 },
                { label: 'Back 180°', idx: 4 },
                { label: 'Left 270°', idx: 6 },
              ].map((s) => (
                <button
                  key={s.label}
                  type="button"
                  className={`ob-chip ${frameIndex === s.idx ? 'is-active' : ''}`}
                  style={{ padding: '5px 10px', fontSize: '0.62rem' }}
                  onClick={() => {
                    setAutoSpin(false);
                    setFrameIndex(s.idx);
                  }}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              id="viewer-autospin-btn"
              className="ob-chip"
              style={{ padding: '5px 10px', fontSize: '0.62rem', display: 'inline-flex', alignItems: 'center', gap: 5 }}
              onClick={() => setAutoSpin((v) => !v)}
            >
              {autoSpin ? <Pause size={11} /> : <Play size={11} />}
              {autoSpin ? 'Pause' : 'Auto-Spin'}
            </button>
          </div>
        </div>
      ) : (
        <div className="ob-viewer-controls">
          <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>{activeCaption}</div>
          <div className="ob-thumb-strip">
            {gallery.map((g, i) => (
              <button
                key={g.src + i}
                type="button"
                className={`ob-thumb ${i === galleryIndex ? 'is-active' : ''}`}
                aria-label={g.label}
                onClick={() => setGalleryIndex(i)}
              >
                <img src={g.src} alt={g.label} />
              </button>
            ))}
          </div>
        </div>
      )}

      {mode === 'spin' && hasGenuineSpin && gallery.length > 0 && (
        <div className="ob-thumb-strip" style={{ marginTop: 10 }}>
          {gallery.map((g, i) => (
            <button
              key={`quick-${i}`}
              type="button"
              className="ob-thumb"
              aria-label={`Inspect ${g.label}`}
              title={g.label}
              onClick={() => {
                setAutoSpin(false);
                setMode('gallery');
                setGalleryIndex(i);
              }}
            >
              <img src={g.src} alt={g.label} />
            </button>
          ))}
        </div>
      )}

      <div className="ob-disclosure">
        <strong className="ob-mono" style={{ color: 'var(--ink-secondary)', marginRight: 6 }}>
          MEDIA NOTE:
        </strong>
        {product.mediaDisclosure}
      </div>

      {lightboxOpen && (
        <div className="ob-lightbox" role="dialog" aria-modal="true" aria-label="High-resolution garment inspector">
          <div
            style={{
              padding: '14px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '1px solid var(--line-subtle)',
            }}
          >
            <span className="ob-mono">
              {product.name} · {product.colorway} · {Math.round(zoom * 100)}%
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                type="button"
                className="ob-icon-btn"
                aria-label="Zoom out"
                onClick={() => {
                  const next = Math.max(1, zoom - 0.5);
                  setZoom(next);
                  if (next === 1) setOffset({ x: 0, y: 0 });
                }}
              >
                <Minus size={18} />
              </button>
              <button
                type="button"
                className="ob-icon-btn"
                aria-label="Zoom in"
                onClick={() => setZoom((z) => Math.min(3.5, z + 0.5))}
              >
                <Plus size={18} />
              </button>
              <button
                type="button"
                id="lightbox-close-btn"
                className="ob-icon-btn"
                aria-label="Close zoom viewer"
                onClick={() => setLightboxOpen(false)}
              >
                <X size={20} />
              </button>
            </div>
          </div>

          <div
            className={`ob-lightbox-viewport ${zoom > 1 ? 'is-zoomed' : ''}`}
            onDoubleClick={toggleDoubleZoom}
            onClick={(e) => {
              if (e.detail === 1 && zoom === 1) return;
            }}
            onWheel={(e) => {
              e.preventDefault();
              const next = Math.max(1, Math.min(3.5, zoom - e.deltaY * 0.002));
              setZoom(next);
              if (next === 1) setOffset({ x: 0, y: 0 });
            }}
            onMouseDown={(e) => {
              if (zoom <= 1) return;
              panStartRef.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
            }}
            onMouseMove={(e) => {
              if (!panStartRef.current) return;
              setOffset({
                x: panStartRef.current.ox + (e.clientX - panStartRef.current.x),
                y: panStartRef.current.oy + (e.clientY - panStartRef.current.y),
              });
            }}
            onMouseUp={() => { panStartRef.current = null; }}
            onTouchStart={onLightboxTouchStart}
            onTouchMove={onLightboxTouchMove}
            onTouchEnd={onLightboxTouchEnd}
          >
            <img
              src={activeImageSrc}
              alt={activeCaption}
              style={{
                transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
                transition: panStartRef.current || pinchDistRef.current ? 'none' : 'transform 160ms ease-out',
              }}
            />
          </div>

          <div style={{ padding: '10px 20px', textAlign: 'center', fontSize: '0.72rem', color: 'var(--ink-muted)' }} className="ob-mono">
            Pinch on mobile, scroll, or double-click to zoom &amp; drag to inspect stitching
          </div>
        </div>
      )}
    </div>
  );
}
