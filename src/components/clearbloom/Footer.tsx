import Link from 'next/link';

export default function ClearBloomFooter() {
  return (
    <footer className="cb-footer">
      <div className="cb-container" style={{ display: 'grid', gap: '0.75rem' }}>
        <strong style={{ color: 'var(--cb-text)' }}>ClearBloom Aquatics</strong>
        <p>
          Freshwater plants, live fish, and aquarium decorations. Local delivery in Hialeah and Miami, plus shipping.
          Listings marked SAMPLE are placeholders until real photos, prices, and copy are supplied.
        </p>
        <p>
          <Link href="/shop" className="cb-focus">
            Store
          </Link>
          {' · '}
          <Link href="/account" className="cb-focus">
            Account
          </Link>
          {' · '}
          <Link href="/admin" className="cb-focus">
            Owner admin
          </Link>
        </p>
      </div>
    </footer>
  );
}
