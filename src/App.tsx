import { useEffect } from 'react';
import { X } from 'lucide-react';
import { useStore } from './context/StoreContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { SearchOverlay } from './components/SearchOverlay';
import { SizeGuideModal } from './components/SizeGuideModal';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrdersPage } from './pages/OrdersPage';
import { AboutPage } from './pages/AboutPage';
import { LookbookPage } from './pages/LookbookPage';
import { WishlistPage } from './pages/WishlistPage';
import { ContactPage, FaqPage, PolicyPage } from './pages/InfoPages';

export default function App() {
  const { route, toasts } = useStore();
  const path = route.split('?')[0].replace(/\/+$/, '') || '/';

  useEffect(() => {
    let title = 'OFFBLACK DENIM — Not Made To Fit In';
    if (path.startsWith('/shop')) title = 'Shop All Denim — OFFBLACK DENIM';
    else if (path.startsWith('/collections/')) title = `${path.split('/')[2].replace(/-/g, ' ').toUpperCase()} — OFFBLACK DENIM`;
    else if (path.startsWith('/products/')) title = 'Garment Detail — OFFBLACK DENIM';
    else if (path === '/about') title = "We Don't Follow The Fit — OFFBLACK DENIM";
    else if (path === '/lookbook') title = 'Drop 01 Lookbook — OFFBLACK DENIM';
    else if (path === '/checkout') title = 'Checkout (UPI & PhonePe) — OFFBLACK DENIM';
    else if (path === '/orders') title = 'My Orders — OFFBLACK DENIM';
    else if (path === '/wishlist') title = 'Wishlist — OFFBLACK DENIM';
    else if (path === '/contact') title = 'Contact Studio — OFFBLACK DENIM';
    else if (path === '/faq') title = 'FAQ — OFFBLACK DENIM';
    document.title = title;
  }, [path]);

  const renderPage = () => {
    if (path === '/') return <HomePage />;
    if (path === '/shop') return <ShopPage />;
    if (path.startsWith('/collections/')) {
      const slug = path.split('/')[2];
      return <ShopPage collectionSlug={slug} />;
    }
    if (path.startsWith('/products/')) {
      const slug = path.split('/')[2];
      return <ProductDetailPage slug={slug} />;
    }
    if (path === '/checkout') return <CheckoutPage />;
    if (path === '/orders') return <OrdersPage />;
    if (path === '/about') return <AboutPage />;
    if (path === '/lookbook') return <LookbookPage />;
    if (path === '/wishlist') return <WishlistPage />;
    if (path === '/contact') return <ContactPage />;
    if (path === '/faq') return <FaqPage />;
    if (path === '/policies/shipping') return <PolicyPage kind="shipping" />;
    if (path === '/policies/returns') return <PolicyPage kind="returns" />;
    if (path === '/policies/privacy') return <PolicyPage kind="privacy" />;
    if (path === '/policies/terms') return <PolicyPage kind="terms" />;
    return <HomePage />;
  };

  return (
    <div className="ob-shell">
      <Header />
      <main className="ob-main">{renderPage()}</main>
      <Footer />

      <CartDrawer />
      <SearchOverlay />
      <SizeGuideModal />

      {toasts.length > 0 && (
        <div className="ob-toasts" role="status" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className={`ob-toast ${t.isError ? 'is-error' : ''}`}>
              <span>{t.text}</span>
              <X size={13} style={{ opacity: 0.7 }} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
