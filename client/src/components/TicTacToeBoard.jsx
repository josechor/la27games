export function Square({ value, onClick, isWinning }) {
  return (
    <button
      onClick={onClick}
      className={`w-24 h-24 text-4xl font-bold rounded-lg border-2 transition ${
        isWinning
          ? 'bg-yellow-900/50 border-yellow-400'
          : 'bg-gray-700 border-gray-600 hover:bg-gray-600'
      } ${value ? 'text-white cursor-default' : 'cursor-pointer'}`}
    >
      {value === 'X' ? <span className="text-blue-400">X</span> : value === 'O' ? <span className="text-red-400">O</span> : ''}
    </button>
  )
}

export function Board({ squares, onSquareClick, winningLine }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {squares.map((value, index) => (
        <Square
          key={index}
          value={value}
          onClick={() => onSquareClick(index)}
          isWinning={winningLine?.includes(index)}
        />
      ))}
    </div>
  )
}
