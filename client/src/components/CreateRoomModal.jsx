import { useState, useCallback, useContext, useEffect } from 'react'
import { SocketContext } from '../context/SocketContext'

export function CreateRoomModal({ onRoomCreated, onClose }) {
  const { emit } = useContext(SocketContext)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleCreateRoom = useCallback(async () => {
    setLoading(true)
    setError(null)
    
    emit('room:create', {}, (response) => {
      setLoading(false)
      if (response.success) {
        onRoomCreated(response.roomCode)
        onClose()
      } else {
        setError(response.error || 'Error creando sala')
      }
    })
  }, [emit, onRoomCreated, onClose])

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-gray-800 rounded-lg shadow-xl p-8 w-full max-w-md border border-gray-700">
        <h2 className="text-2xl font-bold text-white mb-4">Crear Nueva Sala</h2>
        <p className="text-gray-400 mb-6">
          Se generará un código único que puedes compartir con tus amigos para que se unan.
        </p>

        {error && (
          <div className="bg-red-900/30 border border-red-700 text-red-400 px-4 py-3 rounded-lg text-sm mb-4">
            {error}
          </div>
        )}

        <div className="flex space-x-3">
          <button
            onClick={handleCreateRoom}
            disabled={loading}
            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white font-medium py-2 rounded-lg transition"
          >
            {loading ? 'Creando...' : 'Crear Sala'}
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
