import { redirect } from 'next/navigation';
import Link from 'next/link';
import { getCustomerSession } from '@/lib/customer/getSession';

const NAV = [
  { href: '/account', label: 'Overview' },
  { href: '/account/orders', label: 'Orders' },
  { href: '/account/purchase-inquiries', label: 'Purchase requests' },
  { href: '/account/addresses', label: 'Addresses' },
];

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const session = await getCustomerSession();
  if (!session) redirect('/login?from=/account');

  return (
    <section className="cb-section">
      <div className="cb-container">
        <h1>My account</h1>
        <nav aria-label="Account" className="cb-actions" style={{ marginTop: '1rem' }}>
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="cb-btn-secondary cb-focus">
              {item.label}
            </Link>
          ))}
        </nav>
        <div style={{ marginTop: '1.25rem' }}>{children}</div>
      </div>
    </section>
  );
}
