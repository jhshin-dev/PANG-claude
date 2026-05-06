import { useState } from 'react'
import MainScreen from './screens/MainScreen'
import GameScreen from './screens/GameScreen'

type Scene = 'main' | 'game'

export default function App() {
  const [scene, setScene] = useState<Scene>('main')

  if (scene === 'main') {
    return (
      <MainScreen
        onStart={() => setScene('game')}
        onExit={() => {}}
      />
    )
  }

  return <GameScreen onBackToMain={() => setScene('main')} />
}
