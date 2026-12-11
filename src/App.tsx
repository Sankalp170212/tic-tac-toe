import { useState } from 'react'
import './App.css'

type Player = 'X' | 'O'
type CellValue = Player | null

interface Scores {
  X: number
  O: number
  draws: number
}

const WINNING_LINES: readonly [number, number, number][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]

function getWinnerResult(board: CellValue[]): {
  winner: Player | null
  line: readonly [number, number, number] | null
} {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line }
    }
  }
  return { winner: null, line: null }
}

function App() {
  const [board, setBoard] = useState<CellValue[]>(() => Array(9).fill(null))
  const [currentPlayer, setCurrentPlayer] = useState<Player>('X')
  const [scores, setScores] = useState<Scores>({ X: 0, O: 0, draws: 0 })

  const { winner, line: winningLine } = getWinnerResult(board)
  const isDraw = !winner && board.every((cell) => cell !== null)
  const isRoundOver = Boolean(winner) || isDraw

  const handleCellClick = (index: number) => {
    if (board[index] !== null || isRoundOver) {
      return
    }

    const nextBoard = [...board]
    nextBoard[index] = currentPlayer

    const { winner: nextWinner } = getWinnerResult(nextBoard)
    const nextIsDraw = !nextWinner && nextBoard.every((cell) => cell !== null)

    setBoard(nextBoard)

    if (nextWinner) {
      setScores((prev) => ({
        ...prev,
        [nextWinner]: prev[nextWinner] + 1,
      }))
    } else if (nextIsDraw) {
      setScores((prev) => ({
        ...prev,
        draws: prev.draws + 1,
      }))
    } else {
      setCurrentPlayer((prev) => (prev === 'X' ? 'O' : 'X'))
    }
  }

  const handleRestartRound = () => {
    setBoard(Array(9).fill(null))
    setCurrentPlayer('X')
  }

  const handleResetAll = () => {
    setBoard(Array(9).fill(null))
    setCurrentPlayer('X')
    setScores({ X: 0, O: 0, draws: 0 })
  }

  const statusText = winner
    ? `Winner: ${winner}`
    : isDraw
      ? 'Draw!'
      : `Turn: ${currentPlayer}`

  return (
    <main className="page">
      <section className="game-card" aria-label="Tic-Tac-Toe game">
        <h1 className="title">Tic-Tac-Toe</h1>

        <div className="scoreboard" aria-label="Scoreboard">
          <span className="score-badge score-x">X: {scores.X}</span>
          <span className="score-badge score-draws">Draws: {scores.draws}</span>
          <span className="score-badge score-o">O: {scores.O}</span>
        </div>

        <p className="status" aria-live="polite">
          {statusText}
        </p>

        <div className="board" role="grid" aria-label="Game board">
          {board.map((cell, index) => {
            const isWinningCell = winningLine?.includes(index) ?? false
            return (
              <button
                key={index}
                type="button"
                className={`cell${isWinningCell ? ' cell-winning' : ''}`}
                onClick={() => handleCellClick(index)}
                disabled={cell !== null || isRoundOver}
                aria-label={`Cell ${index + 1}${cell ? `, ${cell}` : ''}`}
              >
                {cell}
              </button>
            )
          })}
        </div>

        <div className="actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleRestartRound}
          >
            Restart Round
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleResetAll}
          >
            Reset All
          </button>
        </div>
      </section>
    </main>
  )
}

export default App
