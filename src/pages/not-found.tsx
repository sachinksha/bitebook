export default function NotFound() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f9f9f9',
      }}
    >
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <h1 style={{ fontSize: '4rem', margin: 0, color: '#1a1714' }}>404</h1>
        <p style={{ fontSize: '1.25rem', color: '#7a7068' }}>Page not found</p>
      </div>
    </div>
  );
}
