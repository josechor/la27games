import { useState, useCallback, useContext } from 'react'
import { SocketContext } from '../context/SocketContext'

export function JoinRoomModal({ onRoomJoined, onClose }) {
  const { emit } = useContext(SocketContext)
  const [roomCode, setRoomCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleJoinRoom = useCallback(async () => {
    if (!roomCode.trim()) {
      setError('Ingresa un código de sala')
      return
    }

    setLoading(true)
    setError(null)

    emit('room:join', { roomCode: roomCode.toUpperCase() }, (response) => {
      setLoading(false)
      if (response.success) {
        onRoomJoined(response.game)
        onClose()
      } else {
        setError(response.error || 'Error uniéndose a sala')
      }
    })
  }, [roomCode, emit, onRoomJoined, onClose])

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-gray-800 rounded-lg shadow-xl p-8 w-full max-w-md border border-gray-700">
        <h2 className="text-2xl font-bold text-white mb-4">Unirse a Sala</h2>
        <p className="text-gray-400 mb-6">
          Ingresa el código de 6 caracteres que tu amigo te compartió.
        </p>

        <input
          type="text"
          value={roomCode}
          onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
          placeholder="ABC123"
          maxLength={6}
          className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-500 text-center text-2xl font-mono focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 mb-4"
        />

        {error && (
          <div className="bg-red-900/30 border border-red-700 text-red-400 px-4 py-3 rounded-lg text-sm mb-4">
            {error}
          </div>
        )}

        <div className="flex space-x-3">
          <button
            onClick={handleJoinRoom}
            disabled={loading || !roomCode.trim()}
            className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white font-medium py-2 rounded-lg transition"
          >
            {loading ? 'Uniéndome...' : 'Unirse'}
          </button>
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 bg-gray-700 hover:bg-gray-600 disabled:bg-gray-600 text-white font-medium py-2 rounded-lg transition"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  )
}
