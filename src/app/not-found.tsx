import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Page Not Found',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="cb-root">
      <section className="cb-section">
        <div className="cb-container">
          <p className="cb-kicker">Error 404</p>
          <h1>This page is not here.</h1>
          <p className="cb-lead">The link may be outdated. Return to the ClearBloom landing page or the store.</p>
          <div className="cb-actions">
            <Link href="/" className="cb-btn cb-focus">
              Home
            </Link>
            <Link href="/shop" className="cb-btn-secondary cb-focus">
              Store
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
