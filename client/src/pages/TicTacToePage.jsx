import { useState, useContext, useEffect } from 'react'
import { AuthContext } from '../context/AuthContext'
import { SocketContext } from '../context/SocketContext'
import { Board } from '../components/TicTacToeBoard'
import { calculateWinner, isBoardFull, getNextPlayer } from '../utils/gameUtils'

export function TicTacToePage({ game, onBackToLobby }) {
  const { user } = useContext(AuthContext)
  const { emit, on } = useContext(SocketContext)
  
  const [squares, setSquares] = useState(Array(9).fill(null))
  const [currentPlayer, setCurrentPlayer] = useState(game.currentPlayer)
  const [gameStatus, setGameStatus] = useState('playing')
  const [winner, setWinner] = useState(null)
  const [opponentSymbol, setOpponentSymbol] = useState(null)
  const [playerSymbol, setPlayerSymbol] = useState(null)

  // Determinar símbolo del jugador
  useEffect(() => {
    if (user.id === game.player1Id) {
      setPlayerSymbol('X')
      setOpponentSymbol('O')
    } else {
      setPlayerSymbol('O')
      setOpponentSymbol('X')
    }
  }, [user.id, game])

  // Escuchar eventos de Socket.io
  useEffect(() => {
    if (!on) return

    const unsubMoveMade = on('game:moveMade', (data) => {
      const { moveInfo } = data
      const newSquares = [...squares]
      newSquares[moveInfo.position] = moveInfo.symbol
      setSquares(newSquares)

      // Verificar ganador
      const result = calculateWinner(newSquares)
      if (result) {
        setWinner(result.winner)
        setGameStatus('finished')
      } else if (isBoardFull(newSquares)) {
        setGameStatus('draw')
      } else {
        setCurrentPlayer(getNextPlayer(currentPlayer, game.player1Id, game.player2Id))
      }
    })

    return () => {
      unsubMoveMade()
    }
  }, [on, squares, currentPlayer, game])

  const handleSquareClick = (index) => {
    // Validaciones
    if (gameStatus !== 'playing') return
    if (squares[index]) return
    if (currentPlayer !== user.id) return

    // Hacer el movimiento
    const symbol = user.id === game.player1Id ? 'X' : 'O'
    const newSquares = [...squares]
    newSquares[index] = symbol
    setSquares(newSquares)

    // Enviar movimiento al servidor
    const moveInfo = { position: index, symbol }
    emit('game:move', {
      roomCode: game.roomCode,
      playerId: user.id,
      moveInfo
    })

    // Verificar ganador localmente
    const result = calculateWinner(newSquares)
    if (result) {
      setWinner(result.winner)
      setGameStatus('finished')
      // Notificar fin de juego
      emit('game:end', {
        roomCode: game.roomCode,
        winnerId: user.id,
        status: 'finished'
      })
    } else if (isBoardFull(newSquares)) {
      setGameStatus('draw')
      emit('game:end', {
        roomCode: game.roomCode,
        winnerId: null,
        status: 'draw'
      })
    } else {
      const nextPlayer = getNextPlayer(currentPlayer, game.player1Id, game.player2Id)
      setCurrentPlayer(nextPlayer)
    }
  }

  const playerName = user.id === game.player1Id ? 'Jugador 1' : 'Jugador 2'
  const isMyTurn = currentPlayer === user.id
  const winningResult = calculateWinner(squares)

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="bg-gray-800 border-b border-gray-700 p-4 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">❌⭕ Tic-Tac-Toe</h1>
            <p className="text-gray-400 text-sm">Sala: {game.roomCode}</p>
          </div>
          <button
            onClick={onBackToLobby}
            className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg transition"
          >
            Volver al Lobby
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Tablero */}
          <div className="lg:col-span-2 flex justify-center">
            <div className="bg-gray-800 rounded-lg p-8 border border-gray-700">
              <Board
                squares={squares}
                onSquareClick={handleSquareClick}
                winningLine={winningResult?.line}
              />
            </div>
          </div>

          {/* Panel de información */}
          <div className="space-y-6">
            {/* Estado del juego */}
            <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
              <h2 className="text-xl font-bold mb-4">Estado del Juego</h2>

              {gameStatus === 'playing' && (
                <div>
                  <div className={`p-4 rounded-lg mb-4 ${isMyTurn ? 'bg-blue-900/50 border border-blue-700' : 'bg-gray-700'}`}>
                    <p className="text-sm text-gray-400 mb-1">Turno de:</p>
                    <p className="text-2xl font-bold">
                      {isMyTurn ? '👈 TÚ' : '⏳ Oponente'}
                    </p>
                  </div>
                  <p className="text-gray-400 text-sm">
                    {isMyTurn
                      ? 'Es tu turno, ¡haz tu movimiento!'
                      : 'Esperando al oponente...'}
                  </p>
                </div>
              )}

              {gameStatus === 'finished' && (
                <div className="bg-yellow-900/30 border border-yellow-700 p-4 rounded-lg">
                  <p className="text-sm text-gray-400 mb-2">Ganador:</p>
                  <p className="text-3xl font-bold mb-2">
                    {winner === 'X' ? '❌ X' : '⭕ O'}
                  </p>
                  <p className="text-gray-400 text-sm">
                    {winner === 'X' ? 'Ganador: Jugador 1' : 'Ganador: Jugador 2'}
                  </p>
                </div>
              )}

              {gameStatus === 'draw' && (
                <div className="bg-orange-900/30 border border-orange-700 p-4 rounded-lg">
                  <p className="text-2xl font-bold">¡Empate!</p>
                  <p className="text-gray-400 text-sm mt-2">
                    Nadie pudo ganar esta partida
                  </p>
                </div>
              )}
            </div>

            {/* Información de jugadores */}
            <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
              <h3 className="text-lg font-bold mb-4">Jugadores</h3>
              <div className="space-y-3">
                <div className={`p-3 rounded-lg ${user.id === game.player1Id ? 'bg-blue-900/30 border border-blue-700' : 'bg-gray-700'}`}>
                  <p className="text-xs text-gray-400">Jugador 1 (X)</p>
                  <p className="font-bold">❌ {playerSymbol === 'X' ? '👤 Tú' : 'Oponente'}</p>
                </div>
                <div className={`p-3 rounded-lg ${user.id === game.player2Id ? 'bg-red-900/30 border border-red-700' : 'bg-gray-700'}`}>
                  <p className="text-xs text-gray-400">Jugador 2 (O)</p>
                  <p className="font-bold">⭕ {playerSymbol === 'O' ? '👤 Tú' : 'Oponente'}</p>
                </div>
              </div>
            </div>

            {/* Movimientos */}
            <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
              <h3 className="text-lg font-bold mb-4">Información</h3>
              <div className="space-y-2 text-sm text-gray-400">
                <p>📍 Tablero: 3x3</p>
                <p>🎮 Eres: {playerName}</p>
                <p>♻️ Símbolo: {playerSymbol}</p>
                <p>📊 Movimientos: {squares.filter(s => s).length}/9</p>
              </div>
            </div>

            {/* Botón reset */}
            {gameStatus !== 'playing' && (
              <button
                onClick={onBackToLobby}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg transition"
              >
                Volver al Lobby
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
