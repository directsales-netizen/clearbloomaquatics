export default function Logo({ variant = 'full' }: { variant?: 'full' | 'icon' | 'lockup' }) {
  return (
    <span style={{ display: 'inline-flex', flexDirection: 'column', lineHeight: 1.1, color: '#123226' }}>
      <strong style={{ fontFamily: 'var(--font-cb-display), Georgia, serif' }}>
        {variant === 'icon' ? 'CB' : 'ClearBloom Aquatics'}
      </strong>
      {variant === 'full' && <span style={{ fontSize: '0.75rem', color: '#2F5A45' }}>Freshwater life. Clearly better.</span>}
    </span>
  );
}
