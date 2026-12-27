import type { Metadata } from 'next';
import RegisterForm from './RegisterForm';

export const metadata: Metadata = {
  title: 'Create Account',
  description: 'Create a ClearBloom Aquatics account to track orders.',
};

export default function RegisterPage() {
  return (
    <section className="cb-section">
      <div className="cb-container" style={{ maxWidth: 480 }}>
        <h1>Create account</h1>
        <p className="cb-lead">Track orders and save addresses. Guest checkout stays available unless the owner requires an account.</p>
        <div className="cb-card" style={{ marginTop: '1.25rem' }}>
          <RegisterForm />
        </div>
      </div>
    </section>
  );
}
