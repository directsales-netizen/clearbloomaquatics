import { CartProvider } from '@/lib/cart/CartContext';
import { getCustomerSession } from '@/lib/customer/getSession';
import { getBusinessSettings } from '@/lib/admin/settings';
import ClearBloomNav from '@/components/clearbloom/Nav';
import ClearBloomFooter from '@/components/clearbloom/Footer';
import ClearBloomPageTransition from '@/components/clearbloom/PageTransition';
import ScrollBackground from '@/components/clearbloom/ScrollBackground';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [session, settings] = await Promise.all([getCustomerSession(), getBusinessSettings()]);

  return (
    <CartProvider ordersPaused={settings.ordersPaused} store="clearbloom">
      <div className="cb-root cb-has-scroll-bg">
        <ScrollBackground />
        <a href="#cb-main" className="cb-skip">
          Skip to main content
        </a>
        {settings.ordersPaused && (
          <p className="cb-banner" role="status">
            Online ordering is temporarily paused.
          </p>
        )}
        <p className="cb-banner" role="note">
          SAMPLE catalog: listings are placeholders. Real photos, prices, and copy are still to come. The guppy listing uses the owner&apos;s real tank photo.
        </p>
        <ClearBloomNav isAuthenticated={Boolean(session)} />
        <main id="cb-main">
          <ClearBloomPageTransition>{children}</ClearBloomPageTransition>
        </main>
        <ClearBloomFooter />
      </div>
    </CartProvider>
  );
}
