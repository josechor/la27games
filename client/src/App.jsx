import { useContext, useEffect, useState } from 'react'
import { AuthProvider, AuthContext } from './context/AuthContext'
import { SocketProvider } from './context/SocketContext'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { LobbyPage } from './pages/LobbyPage'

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
        // Aquí irá el componente del juego (Paso 7)
        <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-4">Juego en progreso</h1>
            <p className="text-gray-400 mb-4">Game ID: {currentGame.gameId}</p>
            <p className="text-gray-400">Room Code: {currentGame.roomCode}</p>
            <button
              onClick={() => setCurrentGame(null)}
              className="mt-6 bg-red-600 hover:bg-red-700 px-6 py-2 rounded-lg transition"
            >
              Volver al Lobby
            </button>
          </div>
        </div>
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
