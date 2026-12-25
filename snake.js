// Battlesnake logic: decides how the snake looks and which way it moves.
// Kept separate from index.js so the functions can be imported by tests
// without starting the web server.

// info is called when you create your Battlesnake on play.battlesnake.com
// and controls your Battlesnake's appearance
// TIP: If you open your Battlesnake URL in a browser you should see this data
export function info() {
  console.log("INFO");

  return {
    apiversion: "1",
    author: "Snake",
    color: "#FF6B35",
    head: "smart-caterpillar",
    tail: "bolt",
  };
}

// start is called when your Battlesnake begins a game
export function start() {
  console.log("GAME START");
}

// end is called when your Battlesnake finishes a game
export function end() {
  console.log("GAME OVER\n");
}

// The four directions a snake can move in, as changes to x and y.
// In Battlesnake, y grows upwards.
export const DIRECTIONS = {
  up: { x: 0, y: 1 },
  down: { x: 0, y: -1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

// move is called on every turn and returns your next move
// Valid moves are "up", "down", "left", or "right"
// See https://docs.battlesnake.com/api/example-move for available data
export function move(gameState) {
  const myHead = gameState.you.body[0];

  const safeMoves = getSafeMoves(gameState);
  if (safeMoves.length === 0) {
    console.log(`MOVE ${gameState.turn}: No safe moves detected! Moving down`);
    return { move: "down" };
  }

  // Step 5 - Consider head-to-head movement
  // If another snake that is the same length or longer could move into the same
  // square next turn, a head-to-head collision would kill us, so avoid those squares.
  // If every safe move is risky, we still use one of them rather than give up.
  const myLength = gameState.you.body.length;
  const nonRiskyMoves = safeMoves.filter(
    (direction) =>
      !isHeadToHeadRisk(
        nextPosition(myHead, direction),
        gameState.you.id,
        myLength,
        gameState.board.snakes,
      ),
  );
  const lowRiskMoves = nonRiskyMoves.length > 0 ? nonRiskyMoves : safeMoves;

  // Step 7 - Use flood fill to avoid dead ends
  // Only keep moves that lead to an area big enough for the whole snake.
  // If none is big enough, keep the move with the most room.
  const candidateMoves = filterMovesWithRoom(
    myHead,
    lowRiskMoves,
    gameState,
    myLength,
  );

  // Step 4 - Find and eat the closest food (Manhattan distance)
  const closestFood = findClosestFood(myHead, gameState.board.food);
  const nextMove = closestFood
    ? moveTowards(myHead, closestFood, candidateMoves)
    : candidateMoves[Math.floor(Math.random() * candidateMoves.length)]; // no food: random safe move

  console.log(`MOVE ${gameState.turn}: ${nextMove}`);
  return { move: nextMove };
}

// Returns the list of directions that do not immediately kill the snake
export function getSafeMoves(gameState) {
  const myHead = gameState.you.body[0];
  const myNeck = gameState.you.body[1];
  const boardWidth = gameState.board.width;
  const boardHeight = gameState.board.height;

  return Object.keys(DIRECTIONS).filter((direction) => {
    const next = nextPosition(myHead, direction);

    // Don't move backwards into our own neck
    const isBackwards = next.x === myNeck.x && next.y === myNeck.y;

    // Step 1 - Prevent your Battlesnake from moving out of bounds
    const isOutOfBounds =
      next.x < 0 || next.x >= boardWidth || next.y < 0 || next.y >= boardHeight;

    // Step 2 - Prevent your Battlesnake from colliding with itself
    // Step 3 - Prevent your Battlesnake from colliding with other Battlesnakes
    // gameState.board.snakes includes your own snake, so this covers both steps.
    // Another snake's tail is allowed if it will move away this turn.
    const collides = gameState.board.snakes.some((snake) =>
      hitsSnake(next, snake, gameState.you.id, gameState.board.food),
    );

    return !isBackwards && !isOutOfBounds && !collides;
  });
}

// Returns true if moving into the position would hit the given snake.
// Another snake's tail is not a collision when it will move away this turn
// (Step 6 - allow moving into another snake's tail).
export function hitsSnake(position, snake, myId, food) {
  const lastIndex = snake.body.length - 1;
  return snake.body.some((part, index) => {
    if (part.x !== position.x || part.y !== position.y) {
      return false;
    }
    const isMovingTail =
      index === lastIndex && snake.id !== myId && tailWillMove(snake, food);
    return !isMovingTail;
  });
}

// Returns true if the snake's tail will move out of its square next turn.
// The tail stays where it is if the snake has just eaten (its last two body
// parts are on the same square) or might eat this turn (its head is next to food).
export function tailWillMove(snake, food) {
  if (snake.body.length < 2) {
    return false;
  }
  const tail = snake.body.at(-1);
  const beforeTail = snake.body.at(-2);
  const hasJustEaten = tail.x === beforeTail.x && tail.y === beforeTail.y;
  const canEatNow = food.some(
    (item) => manhattanDistance(snake.body[0], item) === 1,
  );
  return !hasJustEaten && !canEatNow;
}

// Returns the position the head would be in after moving in the given direction
export function nextPosition(head, direction) {
  return {
    x: head.x + DIRECTIONS[direction].x,
    y: head.y + DIRECTIONS[direction].y,
  };
}

// Returns the direction (from the given options) that brings the head closest to the target
export function moveTowards(head, target, directions) {
  let bestDirection = directions[0];
  let bestDistance = Infinity;
  for (const direction of directions) {
    const distance = manhattanDistance(nextPosition(head, direction), target);
    if (distance >= bestDistance) {
      continue;
    }
    bestDistance = distance;
    bestDirection = direction;
  }
  return bestDirection;
}

// Manhattan distance between two points: |x1 - x2| + |y1 - y2|
export function manhattanDistance(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

// Returns the food item closest to the given position, or undefined if there is no food
export function findClosestFood(position, food) {
  if (!food || food.length === 0) {
    return;
  }

  let closest = food[0];
  for (const item of food) {
    if (
      manhattanDistance(position, item) < manhattanDistance(position, closest)
    ) {
      closest = item;
    }
  }
  return closest;
}

// Returns true if another snake that is the same length or longer could move
// its head into the given position next turn (a head-to-head we would lose or tie)
export function isHeadToHeadRisk(position, myId, myLength, snakes) {
  return snakes.some(
    (snake) =>
      snake.id !== myId &&
      snake.body.length >= myLength &&
      manhattanDistance(snake.body[0], position) === 1,
  );
}

// Returns a text key for a cell, e.g. { x: 2, y: 3 } -> "2,3", so cells can be stored in a Set
export function positionKey(position) {
  return `${position.x},${position.y}`;
}

// Returns true if the position is on the board
export function isInsideBoard(position, board) {
  return (
    position.x >= 0 &&
    position.x < board.width &&
    position.y >= 0 &&
    position.y < board.height
  );
}

// Flood fill: returns how many free cells can be reached from the start
// position by moving up, down, left or right. Snake bodies and the board
// edges act as walls, except for body parts on one of the freeCells (used for
// a tail that is about to move away). Used to check whether a move leads into
// a dead end.
export function floodFill(start, gameState, freeCells = []) {
  const { board } = gameState;
  const blocked = new Set(
    board.snakes.flatMap((snake) =>
      snake.body.map((part) => positionKey(part)),
    ),
  );
  for (const cell of freeCells) {
    blocked.delete(positionKey(cell));
  }

  if (!isInsideBoard(start, board) || blocked.has(positionKey(start))) {
    return 0;
  }

  // Breadth-first search. `next` points at the next cell to visit, which is
  // faster than removing cells from the front of the array with shift().
  const visited = new Set([positionKey(start)]);
  const queue = [start];
  for (let next = 0; next < queue.length; next++) {
    for (const direction of Object.keys(DIRECTIONS)) {
      const neighbour = nextPosition(queue[next], direction);
      const key = positionKey(neighbour);
      if (
        !isInsideBoard(neighbour, board) ||
        visited.has(key) ||
        blocked.has(key)
      ) {
        continue;
      }
      visited.add(key);
      queue.push(neighbour);
    }
  }
  return visited.size;
}

// Returns the moves that lead to an area (measured with flood fill) with at
// least as many free cells as the snake is long. If no move has that much
// room, returns the move or moves with the most room instead.
// The directions must be safe moves (see getSafeMoves()), so if a move ends on
// a snake's body, that part is a tail that moves away this turn. Its cell is
// therefore counted as free.
export function filterMovesWithRoom(head, directions, gameState, snakeLength) {
  const rooms = directions.map((direction) => {
    const next = nextPosition(head, direction);
    return { direction, room: floodFill(next, gameState, [next]) };
  });

  const roomyMoves = rooms.filter(({ room }) => room >= snakeLength);
  if (roomyMoves.length > 0) {
    return roomyMoves.map(({ direction }) => direction);
  }

  const mostRoom = Math.max(...rooms.map(({ room }) => room));
  return rooms
    .filter(({ room }) => room === mostRoom)
    .map(({ direction }) => direction);
}
