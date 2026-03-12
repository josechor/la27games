import { createContext, useEffect, useState, useCallback } from 'react'
import { io } from 'socket.io-client'

export const SocketContext = createContext()

export function SocketProvider({ children, token, userId }) {
  const [socket, setSocket] = useState(null)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    if (!token || !userId) return

    // En desarrollo usa localhost:3001, en producción usa la misma URL
    const socketUrl = import.meta.env.DEV ? 'http://localhost:3001' : window.location.origin

    const newSocket = io(socketUrl, {
      auth: { token },
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    })

    newSocket.on('connect', () => {
      console.log('✅ Conectado a Socket.io')
      setConnected(true)
      newSocket.emit('user:authenticated', userId)
    })

    newSocket.on('disconnect', () => {
      console.log('❌ Desconectado de Socket.io')
      setConnected(false)
    })

    newSocket.on('error', (error) => {
      console.error('Error Socket.io:', error)
    })

    setSocket(newSocket)

    return () => {
      newSocket.close()
    }
  }, [token, userId])

  const emit = useCallback((event, data, callback) => {
    if (socket?.connected) {
      socket.emit(event, data, callback)
    }
  }, [socket])

  const on = useCallback((event, handler) => {
    if (!socket) return
    socket.on(event, handler)
    return () => socket.off(event, handler)
  }, [socket])

  return (
    <SocketContext.Provider value={{
      socket,
      connected,
      emit,
      on
    }}>
      {children}
    </SocketContext.Provider>
  )
}
