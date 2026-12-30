import Link from 'next/link';
import { getCustomerSession } from '@/lib/customer/getSession';
import { getOrdersByEmail } from '@/lib/chat/orders';

const STATUS_LABEL: Record<string, string> = {
  processing: 'Processing',
  shipped: 'Shipped',
  'out-for-delivery': 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export default async function AccountOrdersPage() {
  const session = await getCustomerSession();
  if (!session) return null;

  const orders = await getOrdersByEmail(session.sub);

  if (orders.length === 0) {
    return (
      <div className="cb-card">
        <h2>No orders yet</h2>
        <p className="cb-muted">Your order history will show up here once a real order is placed.</p>
      </div>
    );
  }

  return (
    <div className="cb-grid">
      {orders.map((order) => (
        <Link key={order.id} href={`/account/orders/${order.id}`} className="cb-card cb-focus" style={{ textDecoration: 'none' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
            <strong>Order {order.id}</strong>
            <span>{STATUS_LABEL[order.status] ?? order.status}</span>
          </div>
          <p className="cb-muted">Placed {order.placedDate}</p>
          <ul>
            {order.items.map((item, i) => (
              <li key={i}>
                {item.title}
                {item.title.includes('SAMPLE') ? ' · SAMPLE' : ''}
              </li>
            ))}
          </ul>
        </Link>
      ))}
    </div>
  );
}
