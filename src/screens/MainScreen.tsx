import { useState, useEffect, useRef } from 'react'
import Button from '../components/Button'

interface MainScreenProps {
  onStart: () => void
  onExit: () => void
}

export default function MainScreen({ onStart, onExit }: MainScreenProps) {
  const [focusedIndex, setFocusedIndex] = useState(0)
  const [exitConfirm, setExitConfirm] = useState(false)

  const handleExit = () => {
    setExitConfirm(prev => !prev)
    onExit()
  }

  const menuItems = [
    { label: 'Game Start', action: onStart },
    { label: 'Exit', action: handleExit },
  ]

  const focusedIndexRef = useRef(focusedIndex)
  focusedIndexRef.current = focusedIndex

  const menuItemsRef = useRef(menuItems)
  menuItemsRef.current = menuItems

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        setFocusedIndex(prev => Math.max(0, prev - 1))
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setFocusedIndex(prev => Math.min(menuItemsRef.current.length - 1, prev + 1))
      } else if (e.key === 'Enter') {
        e.preventDefault()
        menuItemsRef.current[focusedIndexRef.current].action()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <div
      style={{
        backgroundColor: '#000000',
        width: '100vw',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '80px 0 40px',
        boxSizing: 'border-box',
      }}
    >
      {/* 타이틀 */}
      <h1
        style={{
          color: '#FFFFFF',
          fontSize: '72px',
          letterSpacing: '20px',
          margin: 0,
        }}
      >
        PANG
      </h1>

      {/* 메뉴 영역 */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '16px',
        }}
      >
        {menuItems.map((item, index) => (
          <div
            key={item.label}
            style={{
              display: 'flex',
              alignItems: 'center',
              width: '240px',
            }}
          >
            <span
              style={{
                width: '24px',
                color: '#FFFFFF',
                fontSize: '18px',
                textAlign: 'center',
                flexShrink: 0,
              }}
            >
              {focusedIndex === index ? '▶' : ''}
            </span>
            <Button
              label={item.label}
              focused={focusedIndex === index}
              onClick={() => {
                setFocusedIndex(index)
                item.action()
              }}
            />
          </div>
        ))}
        {exitConfirm && (
          <p style={{ color: '#FFFFFF', fontSize: '14px', margin: '8px 0 0' }}>
            게임을 종료하려면 브라우저 탭을 닫아주세요.
          </p>
        )}
      </div>

      {/* 조작 안내 */}
      <p style={{ color: '#888888', fontSize: '14px', letterSpacing: '2px', margin: 0 }}>
        ← → : 이동&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;SPACE : 발사
      </p>
    </div>
  )
}
