import { Heart } from 'lucide-react';
import { formatInr } from '../config/brand';
import { useStore } from '../context/StoreContext';
import { ALL_SIZES, type Product } from '../types';

export function ProductCard({ product }: { product: Product }) {
  const { navigate, toggleWishlist, isWishlisted } = useStore();
  const saved = isWishlisted(product.id);
  const altImage = product.images.back && product.images.back !== product.images.front ? product.images.back : null;

  const badgeText =
    product.mediaType === 'reference_photo'
      ? 'Reference Garment'
      : product.mediaType === 'concept_render_360'
        ? '360° Concept Preview'
        : 'Wash Concept Study';

  return (
    <article className="ob-card">
      <div className="ob-card-media">
        <a
          href={`/products/${product.slug}`}
          onClick={(e) => {
            e.preventDefault();
            navigate(`/products/${product.slug}`);
          }}
          aria-label={`View ${product.name} in ${product.colorway}`}
          style={{ display: 'block', width: '100%', height: '100%' }}
        >
          <img
            className="ob-img-primary"
            src={product.images.front}
            alt={`${product.name} — ${product.colorway} front`}
            loading="lazy"
          />
          {altImage && (
            <img
              className="ob-img-alt"
              src={altImage}
              alt={`${product.name} — ${product.colorway} back`}
              loading="lazy"
            />
          )}
        </a>

        <div className="ob-card-tags">
          <span className={`ob-tag ${product.status === 'in_stock' ? 'ob-tag-light' : ''}`}>
            {product.status === 'in_stock' ? 'Drop 01 · Live' : 'Preview Study'}
          </span>
          <span className="ob-tag">{badgeText}</span>
        </div>

        <button
          type="button"
          className={`ob-wish-btn ${saved ? 'is-active' : ''}`}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
        >
          <Heart size={15} fill={saved ? 'currentColor' : 'none'} strokeWidth={1.7} />
        </button>
      </div>

      <div className="ob-card-body">
        <div className="ob-card-top">
          <h3 className="ob-card-title">
            <a
              href={`/products/${product.slug}`}
              onClick={(e) => {
                e.preventDefault();
                navigate(`/products/${product.slug}`);
              }}
            >
              {product.name}
            </a>
          </h3>
          <span className="ob-card-price">{formatInr(product.priceInr)}</span>
        </div>
        <p className="ob-card-sub">{product.colorway}</p>
        <div className="ob-card-meta-row">
          <div className="ob-sizes-inline" aria-label="Available sizes">
            {ALL_SIZES.map((sz) => (
              <span key={sz} className={Number(product.sizes?.[sz] || 0) <= 0 ? 'is-oos' : ''}>
                {sz}
              </span>
            ))}
          </div>
          <span className="ob-mono" style={{ fontSize: '0.62rem', color: 'var(--ink-muted)' }}>
            {product.sku}
          </span>
        </div>
      </div>
    </article>
  );
}
