import { useState, useCallback, useContext, useEffect } from 'react'
import { AuthContext } from '../context/AuthContext'
import { SocketContext } from '../context/SocketContext'
import { CreateRoomModal } from '../components/CreateRoomModal'
import { JoinRoomModal } from '../components/JoinRoomModal'

export function LobbyPage({ onGameStart }) {
  const { user } = useContext(AuthContext)
  const { emit, on } = useContext(SocketContext)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showJoinModal, setShowJoinModal] = useState(false)
  const [availableGames, setAvailableGames] = useState([])
  const [loading, setLoading] = useState(true)
  const [myRoomCode, setMyRoomCode] = useState(null)

  // Escuchar eventos de Socket.io
  useEffect(() => {
    if (!on) return

    const unsubGameStart = on('game:start', (data) => {
      console.log('🎮 Partida comenzó:', data)
      onGameStart(data)
    })

    const unsubRoomUpdated = on('room:updated', (data) => {
      console.log('🔄 Sala actualizada:', data)
      loadAvailableGames()
    })

    return () => {
      unsubGameStart()
      unsubRoomUpdated()
    }
  }, [on, onGameStart])

  // Cargar salas disponibles
  const loadAvailableGames = useCallback(() => {
    setLoading(true)
    emit('room:getAvailable', {}, (response) => {
      if (response?.games) {
        setAvailableGames(response.games)
      }
      setLoading(false)
    })
  }, [emit])

  useEffect(() => {
    loadAvailableGames()
    const interval = setInterval(loadAvailableGames, 5000) // Actualizar cada 5 segundos
    return () => clearInterval(interval)
  }, [loadAvailableGames])

  const handleRoomCreated = (roomCode) => {
    setMyRoomCode(roomCode)
    loadAvailableGames()
  }

  const handleRoomJoined = (game) => {
    onGameStart(game)
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <div className="bg-gray-800 border-b border-gray-700 p-4 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-white">La27Games</h1>
            <p className="text-gray-400 text-sm">Hola, {user?.username}</p>
          </div>
          <button
            onClick={() => window.location.href = '/login'}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition"
          >
            Salir
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Mi Sala */}
        {myRoomCode && (
          <div className="bg-blue-900/30 border border-blue-700 rounded-lg p-6 mb-8">
            <h2 className="text-xl font-bold text-white mb-3">Tu Sala</h2>
            <div className="flex items-center space-x-4">
              <div>
                <p className="text-gray-400 text-sm">Código de sala</p>
                <p className="text-4xl font-mono font-bold text-blue-400 tracking-widest">
                  {myRoomCode}
                </p>
                <p className="text-gray-400 text-sm mt-2">
                  Comparte este código con tus amigos para que se unan
                </p>
              </div>
              <div className="flex-1 text-right">
                <p className="text-gray-400 text-sm">Estado</p>
                <p className="text-2xl font-bold text-yellow-400">Esperando...</p>
              </div>
            </div>
          </div>
        )}

        {/* Acciones */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition text-lg"
          >
            ➕ Crear Sala
          </button>
          <button
            onClick={() => setShowJoinModal(true)}
            className="bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-6 rounded-lg transition text-lg"
          >
            🔗 Unirse a Sala
          </button>
        </div>

        {/* Juegos Disponibles */}
        <div>
          <h2 className="text-2xl font-bold text-white mb-4">Salas Disponibles</h2>
          {loading ? (
            <div className="text-center text-gray-400 py-8">
              Cargando salas...
            </div>
          ) : availableGames.length === 0 ? (
            <div className="bg-gray-800 rounded-lg p-8 text-center border border-gray-700">
              <p className="text-gray-400 text-lg">
                No hay salas disponibles. ¡Crea una o espera a que alguien las cree!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {availableGames.map((game) => (
                <div
                  key={game.id}
                  className="bg-gray-800 rounded-lg p-4 border border-gray-700 hover:border-blue-500 transition"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-bold text-white text-lg">
                        {game.gameType === 'tic-tac-toe' ? '❌⭕ Tic-Tac-Toe' : 'Juego'}
                      </h3>
                      <p className="text-blue-400 font-mono text-sm">{game.roomCode}</p>
                    </div>
                    <span className="px-3 py-1 bg-yellow-900/50 text-yellow-400 rounded text-xs font-medium">
                      {game.status === 'waiting' ? '⏳ Esperando' : '▶️ En juego'}
                    </span>
                  </div>
                  <p className="text-gray-400 text-sm mb-4">
                    {game.players.player2 ? '2/2 jugadores' : '1/2 jugadores'}
                  </p>
                  {!game.players.player2 && game.status === 'waiting' && (
                    <button
                      onClick={() => {
                        setShowJoinModal(true)
                      }}
                      className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2 rounded transition text-sm"
                    >
                      Unirse
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modales */}
      {showCreateModal && (
        <CreateRoomModal
          onRoomCreated={handleRoomCreated}
          onClose={() => setShowCreateModal(false)}
        />
      )}
      {showJoinModal && (
        <JoinRoomModal
          onRoomJoined={handleRoomJoined}
          onClose={() => setShowJoinModal(false)}
        />
      )}
    </div>
  )
}
