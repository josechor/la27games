import express from 'express'
import Game from '../models/Game.js'
import { verifyToken } from '../middleware/auth.js'

const router = express.Router()

// Obtener salas disponibles
router.get('/available', verifyToken, (req, res) => {
  try {
    const games = Game.getRoomGames()
    res.json({
      games: games.map(game => ({
        id: game.id,
        roomCode: game.room_code,
        gameType: game.game_type,
        status: game.status,
        players: {
          player1: game.player1_id,
          player2: game.player2_id
        }
      }))
    })
  } catch (err) {
    console.error('Error obteniendo salas:', err)
    res.status(500).json({ error: 'Error obteniendo salas' })
  }
})

export default router
