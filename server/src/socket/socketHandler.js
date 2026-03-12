import Game from '../models/Game.js'
import User from '../models/User.js'

// Almacenamiento en memoria de salas activas y usuarios conectados
const activeRooms = new Map() // { roomCode: { player1Id, player2Id, gameState } }
const userSockets = new Map() // { userId: socketId }

export const setupSocketIO = (io) => {
  io.on('connection', (socket) => {
    console.log(`✅ Usuario conectado: ${socket.id}`)

    // Evento: Usuario se autentica con su ID
    socket.on('user:authenticated', (userId) => {
      userSockets.set(userId, socket.id)
      socket.userId = userId
      console.log(`🔐 Usuario ${userId} autenticado`)
    })

    // Evento: Crear nueva sala
    socket.on('room:create', (userId, callback) => {
      try {
        const game = Game.create(userId, 'tic-tac-toe')
        const roomCode = game.room_code

        activeRooms.set(roomCode, {
          gameId: game.id,
          player1Id: userId,
          player2Id: null,
          status: 'waiting',
          gameState: null
        })

        socket.join(roomCode)
        console.log(`🎮 Sala creada: ${roomCode} por usuario ${userId}`)

        callback({
          success: true,
          roomCode,
          game: {
            id: game.id,
            room_code: game.room_code,
            player1_id: game.player1_id,
            status: game.status
          }
        })

        io.to(roomCode).emit('room:updated', {
          roomCode,
          player1Id: userId,
          player2Id: null,
          status: 'waiting'
        })
      } catch (err) {
        console.error('Error creando sala:', err)
        callback({ success: false, error: 'Error creando sala' })
      }
    })

    // Evento: Unirse a sala
    socket.on('room:join', (userId, roomCode, callback) => {
      try {
        const game = Game.findByRoomCode(roomCode)
        if (!game) {
          return callback({ success: false, error: 'Sala no encontrada' })
        }

        if (game.status !== 'waiting') {
          return callback({ success: false, error: 'Sala no disponible' })
        }

        if (game.player1_id === userId) {
          return callback({ success: false, error: 'Ya estás en esta sala' })
        }

        // Unir a la sala
        const updatedGame = Game.join(roomCode, userId)
        socket.join(roomCode)

        // Actualizar estado en memoria
        const room = activeRooms.get(roomCode)
        room.player2Id = userId
        room.status = 'playing'

        console.log(`👥 Usuario ${userId} se unió a sala ${roomCode}`)

        // Notificar a ambos jugadores que la partida empieza
        io.to(roomCode).emit('game:start', {
          gameId: updatedGame.id,
          roomCode,
          player1Id: updatedGame.player1_id,
          player2Id: updatedGame.player2_id,
          currentPlayer: updatedGame.player1_id // El jugador 1 comienza
        })

        callback({
          success: true,
          game: {
            id: updatedGame.id,
            room_code: updatedGame.room_code,
            player1_id: updatedGame.player1_id,
            player2_id: updatedGame.player2_id,
            status: updatedGame.status,
            currentPlayer: updatedGame.player1_id
          }
        })
      } catch (err) {
        console.error('Error uniéndose a sala:', err)
        callback({ success: false, error: 'Error uniéndose a sala' })
      }
    })

    // Evento: Movimiento en el juego
    socket.on('game:move', (moveData, callback) => {
      try {
        const { roomCode, playerId, moveInfo } = moveData

        const game = Game.findByRoomCode(roomCode)
        if (!game) {
          return callback({ success: false, error: 'Sala no encontrada' })
        }

        // Guardar el movimiento en BD
        Game.addMove(game.id, playerId, moveInfo)

        // Broadcastear el movimiento a ambos jugadores
        io.to(roomCode).emit('game:moveMade', {
          playerId,
          moveInfo,
          timestamp: new Date()
        })

        callback({ success: true })
      } catch (err) {
        console.error('Error en movimiento:', err)
        callback({ success: false, error: 'Error procesando movimiento' })
      }
    })

    // Evento: Fin de juego
    socket.on('game:end', (gameData, callback) => {
      try {
        const { roomCode, winnerId, status } = gameData

        Game.updateStatus(roomCode, status, winnerId)

        io.to(roomCode).emit('game:finished', {
          roomCode,
          winnerId,
          status
        })

        console.log(`🏁 Juego en sala ${roomCode} terminado. Ganador: ${winnerId}`)

        callback({ success: true })
      } catch (err) {
        console.error('Error finalizando juego:', err)
        callback({ success: false, error: 'Error finalizando juego' })
      }
    })

    // Evento: Desconexión
    socket.on('disconnect', () => {
      if (socket.userId) {
        userSockets.delete(socket.userId)
        console.log(`❌ Usuario ${socket.userId} desconectado`)
      }
    })
  })
}

export { activeRooms, userSockets }
