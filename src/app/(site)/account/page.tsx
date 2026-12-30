import { getCustomerSession } from '@/lib/customer/getSession';
import { findCustomerAccountByEmail } from '@/lib/customer/store';
import LogoutButton from './LogoutButton';
import VerifiedBanner from './VerifiedBanner';

export default async function AccountOverviewPage() {
  const session = await getCustomerSession();
  if (!session) return null;

  const account = await findCustomerAccountByEmail(session.sub);

  return (
    <div className="cb-grid">
      <VerifiedBanner />
      <div className="cb-card" style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
        <div>
          <p style={{ margin: 0, fontWeight: 600 }}>{account?.name ?? session.sub}</p>
          <p className="cb-muted">{session.sub}</p>
          {account && !account.emailVerified && (
            <p className="cb-muted">Email not verified yet — check your inbox for a verification link.</p>
          )}
        </div>
        <LogoutButton />
      </div>
    </div>
  );
}
