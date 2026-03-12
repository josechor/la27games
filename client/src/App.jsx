import { useContext, useEffect, useState } from 'react'
import { AuthProvider, AuthContext } from './context/AuthContext'
import { SocketProvider } from './context/SocketContext'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { LobbyPage } from './pages/LobbyPage'
import { TicTacToePage } from './pages/TicTacToePage'

function AppContent() {
  const { user, token, loading, isAuthenticated, me } = useContext(AuthContext)
  const [currentPage, setCurrentPage] = useState(window.location.pathname)
  const [currentGame, setCurrentGame] = useState(null)

  useEffect(() => {
    if (token && !user && !loading) {
      me().catch(console.error)
    }
  }, [token, user, loading, me])

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPage(window.location.pathname)
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = (path) => {
    window.history.pushState({}, '', path)
    setCurrentPage(path)
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    setCurrentGame(null)
    navigate('/login')
  }

  // Si no está autenticado, mostrar login/register
  if (!isAuthenticated || !user) {
    return (
      <>
        {currentPage === '/register' ? (
          <RegisterPage />
        ) : (
          <LoginPage />
        )}
      </>
    )
  }

  // Si está autenticado, mostrar el lobby o juego
  return (
    <SocketProvider token={token} userId={user.id}>
      {currentGame ? (
        <TicTacToePage
          game={currentGame}
          onBackToLobby={() => setCurrentGame(null)}
        />
      ) : (
        <LobbyPage onGameStart={setCurrentGame} />
      )}
    </SocketProvider>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App
