import type { Metadata } from 'next';
import LoginForm from './LoginForm';

export const metadata: Metadata = {
  title: 'Log In',
  description: 'Log in to your ClearBloom Aquatics account.',
};

export default function LoginPage() {
  return (
    <section className="cb-section">
      <div className="cb-container" style={{ maxWidth: 480 }}>
        <h1>Log in</h1>
        <p className="cb-lead">Access your ClearBloom orders and saved addresses.</p>
        <div className="cb-card" style={{ marginTop: '1.25rem' }}>
          <LoginForm />
        </div>
      </div>
    </section>
  );
}
