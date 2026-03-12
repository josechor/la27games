import { useContext, useEffect } from 'react'
import { AuthProvider, AuthContext } from './context/AuthContext'
import { SocketProvider } from './context/SocketContext'

function AppContent() {
  const { user, token, loading, isAuthenticated, me } = useContext(AuthContext)

  useEffect(() => {
    if (token && !user && !loading) {
      me().catch(console.error)
    }
  }, [token, user, loading, me])

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {isAuthenticated && user ? (
        <SocketProvider token={token} userId={user.id}>
          <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
              <h1 className="text-6xl font-bold mb-4">La27Games</h1>
              <p className="text-xl text-gray-400 mb-4">Bienvenido, {user.username}!</p>
              <p className="text-gray-500">Conectado en Socket.io ✅</p>
            </div>
          </div>
        </SocketProvider>
      ) : (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h1 className="text-6xl font-bold mb-4">La27Games</h1>
            <p className="text-xl text-gray-400">Cargando...</p>
          </div>
        </div>
      )}
    </div>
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
