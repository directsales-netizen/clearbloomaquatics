import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Playfair_Display, Poppins } from 'next/font/google';
import { getAdminSession } from '@/lib/admin/getSession';
import AdminLogoutButton from './LogoutButton';
import './dashboard.css';

const poppins = Poppins({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-cb-body' });
const playfair = Playfair_Display({ subsets: ['latin'], weight: ['600', '700'], variable: '--font-cb-display' });

const NAV = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/orders', label: 'Orders' },
  { href: '/admin/products', label: 'Products' },
  { href: '/admin/shipping', label: 'Shipping' },
];

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');

  return (
    <div className={`cb-admin-shell ${poppins.variable} ${playfair.variable}`}>
      <aside className="cb-admin-sidebar">
        <p className="cb-admin-brand">ClearBloom Aquatics</p>
        <p className="cb-admin-tag">Freshwater life. Clearly better.</p>
        <nav aria-label="Admin">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="cb-admin-user">
          <strong>{session.sub}</strong>
          <span>{session.role}</span>
          <AdminLogoutButton />
        </div>
      </aside>
      <div className="cb-admin-main">
        <header className="cb-admin-top">
          <div>
            <p className="cb-admin-kicker">Admin dashboard</p>
            <h1>Everything you need, in one place.</h1>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
