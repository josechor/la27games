import db from '../db/init.js'
import { generateRoomCode } from '../utils/roomUtils.js'

class Game {
  static create(player1Id, gameType = 'tic-tac-toe') {
    let roomCode
    let exists = true
    
    // Generar código único
    while (exists) {
      roomCode = generateRoomCode()
      const stmt = db.prepare('SELECT id FROM games WHERE room_code = ?')
      exists = stmt.get(roomCode) !== undefined
    }

    const stmt = db.prepare(`
      INSERT INTO games (room_code, player1_id, game_type, status)
      VALUES (?, ?, ?, ?)
    `)
    const result = stmt.run(roomCode, player1Id, gameType, 'waiting')
    return this.findById(result.lastInsertRowid)
  }

  static findById(id) {
    const stmt = db.prepare('SELECT * FROM games WHERE id = ?')
    return stmt.get(id)
  }

  static findByRoomCode(roomCode) {
    const stmt = db.prepare('SELECT * FROM games WHERE room_code = ?')
    return stmt.get(roomCode)
  }

  static join(roomCode, player2Id) {
    const game = this.findByRoomCode(roomCode)
    if (!game) return null
    if (game.status !== 'waiting') return null
    if (game.player2_id) return null

    const stmt = db.prepare('UPDATE games SET player2_id = ?, status = ? WHERE room_code = ?')
    stmt.run(player2Id, 'playing', roomCode)
    return this.findByRoomCode(roomCode)
  }

  static updateStatus(roomCode, status, winnerId = null) {
    const stmt = db.prepare('UPDATE games SET status = ?, winner_id = ? WHERE room_code = ?')
    stmt.run(status, winnerId, roomCode)
    return this.findByRoomCode(roomCode)
  }

  static addMove(gameId, playerId, moveData) {
    const stmt = db.prepare(`
      INSERT INTO game_moves (game_id, player_id, move_data)
      VALUES (?, ?, ?)
    `)
    return stmt.run(gameId, playerId, JSON.stringify(moveData))
  }

  static getRoomGames() {
    const stmt = db.prepare(`
      SELECT id, room_code, player1_id, player2_id, game_type, status, winner_id
      FROM games
      WHERE status IN ('waiting', 'playing')
      ORDER BY created_at DESC
    `)
    return stmt.all()
  }
}

export default Game
