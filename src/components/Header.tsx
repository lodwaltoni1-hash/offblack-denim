import { useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AnimatedWordmark, BrandLogoMark } from './BrandMark';

const NAV_ITEMS = [
  { label: 'Shop', path: '/shop' },
  { label: 'Collections', path: '/collections/wide-leg-denim' },
  { label: 'Lookbook', path: '/lookbook' },
  { label: 'About', path: '/about' },
  { label: 'Orders', path: '/orders' },
];

export function Header() {
  const {
    route,
    navigate,
    cartCount,
    wishlistItems,
    setCartOpen,
    setSearchOpen,
    user,
    signIn,
    signOutUser,
    authBlockedUrl,
    clearAuthBlocked,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const pathOnly = route.split('?')[0];

  const handleNav = (path: string) => {
    setMobileMenuOpen(false);
    navigate(path);
  };

  return (
    <>
      <div className="ob-announcement">
        DROP 01 — OFF-DUTY WIDE-LEG DENIM · ₹730 · UPI &amp; PHONEPE CHECKOUT · INDIA DISPATCH
      </div>

      <header className="ob-header" role="banner">
        <div className="ob-container ob-header-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <button
              type="button"
              id="nav-mobile-menu-btn"
              className="ob-icon-btn ob-mobile-menu-btn"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu size={20} strokeWidth={1.6} />
            </button>
            <a
              href="/"
              id="nav-brand-link"
              className="ob-brand-link"
              onClick={(e) => {
                e.preventDefault();
                handleNav('/');
              }}
            >
              <BrandLogoMark />
              <AnimatedWordmark />
            </a>
          </div>

          <nav className="ob-nav-links" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.path === '/collections/wide-leg-denim'
                  ? pathOnly.startsWith('/collections')
                  : pathOnly === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  className={`ob-nav-link ${isActive ? 'is-active' : ''}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.path);
                  }}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="ob-nav-actions">
            <button
              type="button"
              id="nav-search-btn"
              className="ob-icon-btn"
              aria-label="Search garments"
              onClick={() => setSearchOpen(true)}
            >
              <Search size={18} strokeWidth={1.6} />
            </button>
            <button
              type="button"
              id="nav-wishlist-btn"
              className="ob-icon-btn"
              aria-label={`Saved wishlist (${wishlistItems.length})`}
              onClick={() => handleNav('/wishlist')}
            >
              <Heart size={18} strokeWidth={1.6} />
              {wishlistItems.length > 0 && <span className="ob-badge-count">{wishlistItems.length}</span>}
            </button>
            <button
              type="button"
              id="nav-account-btn"
              className="ob-icon-btn"
              aria-label={user ? 'Sign out' : 'Sign in with Google'}
              title={user ? `Signed in: ${user.email} (click to sign out)` : 'Sign in with Google'}
              onClick={() => (user ? signOutUser() : signIn())}
            >
              <User size={18} strokeWidth={1.6} />
              <span className="ob-mono" style={{ display: 'none' }} />
            </button>
            <button
              type="button"
              id="nav-bag-btn"
              className="ob-icon-btn"
              aria-label={`Shopping bag (${cartCount} items)`}
              onClick={() => setCartOpen(true)}
            >
              <ShoppingBag size={18} strokeWidth={1.6} />
              <span className="ob-badge-count">{cartCount}</span>
            </button>
          </div>
        </div>
      </header>

      {authBlockedUrl && (
        <div
          role="alert"
          style={{
            background: '#1e1915',
            borderBottom: '1px solid rgba(181, 119, 70, 0.55)',
            padding: '10px 16px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 14,
            fontSize: '0.78rem',
          }}
        >
          <span>Google Sign-In requires a standard browser window if embedded preview popups are blocked.</span>
          <a
            href={authBlockedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ob-btn ob-btn-secondary"
            style={{ padding: '6px 12px' }}
          >
            Open in Browser to Sign In
          </a>
          <button type="button" className="ob-mono" onClick={clearAuthBlocked} aria-label="Dismiss notice">
            Dismiss
          </button>
        </div>
      )}

      {mobileMenuOpen && (
        <>
          <div className="ob-backdrop" onClick={() => setMobileMenuOpen(false)} />
          <aside className="ob-drawer ob-drawer-left" aria-label="Mobile menu">
            <div className="ob-drawer-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <BrandLogoMark />
                <span className="ob-mono">Navigation</span>
              </div>
              <button
                type="button"
                className="ob-icon-btn"
                aria-label="Close menu"
                onClick={() => setMobileMenuOpen(false)}
              >
                <X size={20} />
              </button>
            </div>
            <div className="ob-drawer-body" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {[
                { label: 'Home', path: '/' },
                ...NAV_ITEMS,
                { label: 'Wishlist', path: '/wishlist' },
                { label: 'FAQ', path: '/faq' },
                { label: 'Contact', path: '/contact' },
              ].map((link) => (
                <button
                  key={link.path}
                  type="button"
                  onClick={() => handleNav(link.path)}
                  style={{
                    textAlign: 'left',
                    padding: '14px 0',
                    borderBottom: '1px solid var(--line-subtle)',
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.25rem',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '-0.01em',
                  }}
                >
                  {link.label}
                </button>
              ))}
              <div style={{ marginTop: 24 }}>
                {user ? (
                  <button type="button" className="ob-btn ob-btn-secondary" style={{ width: '100%' }} onClick={signOutUser}>
                    Sign Out ({user.displayName || user.email})
                  </button>
                ) : (
                  <button type="button" className="ob-btn ob-btn-primary" style={{ width: '100%' }} onClick={signIn}>
                    Sign in with Google
                  </button>
                )}
              </div>
            </div>
          </aside>
        </>
      )}
    </>
  );
}
