import { useContext, useEffect, useState } from 'react'
import { AuthProvider, AuthContext } from './context/AuthContext'
import { SocketProvider } from './context/SocketContext'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'

function AppContent() {
  const { user, token, loading, isAuthenticated, me } = useContext(AuthContext)
  const [currentPage, setCurrentPage] = useState(window.location.pathname)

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

  // Si está autenticado, mostrar el dashboard
  return (
    <SocketProvider token={token} userId={user.id}>
      <div className="min-h-screen bg-gray-900 text-white">
        <nav className="bg-gray-800 border-b border-gray-700 p-4">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <h1 className="text-2xl font-bold">La27Games</h1>
            <div className="flex items-center space-x-4">
              <span className="text-gray-400">Hola, {user.username}</span>
              <button
                onClick={() => {
                  localStorage.removeItem('token')
                  window.location.href = '/login'
                }}
                className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg transition"
              >
                Salir
              </button>
            </div>
          </div>
        </nav>
        <div className="flex items-center justify-center min-h-[calc(100vh-60px)]">
          <div className="text-center">
            <h2 className="text-4xl font-bold mb-4">Bienvenido a La27Games</h2>
            <p className="text-xl text-gray-400 mb-4">Próximamente: Lobby y Tic-Tac-Toe</p>
            <p className="text-gray-500">Conectado en Socket.io ✅</p>
          </div>
        </div>
      </div>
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
