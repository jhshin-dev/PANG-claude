import { useState } from 'react'

interface ButtonProps {
  label: string
  focused: boolean
  onClick: () => void
}

export default function Button({ label, focused, onClick }: ButtonProps) {
  const [hovered, setHovered] = useState(false)

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        backgroundColor: hovered ? '#444444' : '#222222',
        color: focused ? '#FFFFFF' : '#888888',
        border: '1px solid #555555',
        padding: '12px 0',
        fontSize: '18px',
        letterSpacing: '2px',
        cursor: 'pointer',
        width: '200px',
      }}
    >
      {label}
    </button>
  )
}
