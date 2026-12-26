import { DragTracker } from '../components/DragTracker'
import { Axis } from '../components/Axis'

type MoveType = { at: number; x: number }

function mouseEvent(timeStamp: number, clientX: number): MouseEvent {
  const evt = new MouseEvent('mousemove', { clientX, clientY: 0 })
  Object.defineProperty(evt, 'timeStamp', { value: timeStamp })
  return evt
}

function release(moves: MoveType[], releaseAt: number): number {
  const tracker = DragTracker(Axis('x', 'ltr'))
  tracker.init(window)
  tracker.pointerDown(mouseEvent(0, 320))
  moves.forEach(({ at, x }) => tracker.pointerMove(mouseEvent(at, x)))
  const last = moves[moves.length - 1]
  return tracker.pointerUp(mouseEvent(releaseAt, last.x))
}

// A swipe of 160px to the left, one move every 15ms, then a last move.
function swipeMoves(lastMoveAt: number): MoveType[] {
  const moves: MoveType[] = []
  for (let at = 15; at < Math.min(lastMoveAt, 170); at += 15) {
    moves.push({ at, x: 320 - 160 * (at / lastMoveAt) })
  }
  moves.push({ at: lastMoveAt, x: 160 })
  return moves
}

describe('➡️  DragTracker', () => {
  test('A fast swipe is a flick when its last move is within the velocity window', () => {
    expect(release(swipeMoves(165), 170)).toBeLessThan(-0.1)
  })

  test('A fast swipe is still a flick when the velocity window expires on its last move', () => {
    expect(release(swipeMoves(185), 190)).toBeLessThan(-0.1)
  })

  test('A drag released more than the velocity window after its last move is not a flick', () => {
    expect(release(swipeMoves(185), 185 + 171)).toBe(0)
  })
})
