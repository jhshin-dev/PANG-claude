interface HUDProps {
  lives: number
}

export default function HUD({ lives }: HUDProps) {
  return (
    <div
      style={{
        backgroundColor: '#000000',
        padding: '8px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}
    >
      {Array.from({ length: lives }).map((_, i) => (
        <span key={i} style={{ color: '#e53935', fontSize: '22px' }}>♥</span>
      ))}
    </div>
  )
}
