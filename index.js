// Welcome to
// __________         __    __  .__                               __
// \______   \_____ _/  |__/  |_|  |   ____   ______ ____ _____  |  | __ ____
//  |    |  _/\__  \\   __\   __\  | _/ __ \ /  ___//    \\__  \ |  |/ // __ \
//  |    |   \ / __ \|  |  |  | |  |_\  ___/ \___ \|   |  \/ __ \|    <\  ___/
//  |________/(______/__|  |__| |____/\_____>______>___|__(______/__|__\\_____>
//
// This file can be a nice home for your Battlesnake logic and helper functions.
//
// To get you started we've included code to prevent your Battlesnake from moving backwards.
// For more info see docs.battlesnake.com

import runServer from "./server.js";

// info is called when you create your Battlesnake on play.battlesnake.com
// and controls your Battlesnake's appearance
// TIP: If you open your Battlesnake URL in a browser you should see this data
function info() {
  console.log("INFO");

  return {
    apiversion: "1",
    author: "Snake",
    color: "#00E5C7",
    head: "smart-caterpillar",
    tail: "bolt",
  };
}

// start is called when your Battlesnake begins a game
function start(gameState) {
  console.log("GAME START");
}

// end is called when your Battlesnake finishes a game
function end(gameState) {
  console.log("GAME OVER\n");
}

// move is called on every turn and returns your next move
// Valid moves are "up", "down", "left", or "right"
// See https://docs.battlesnake.com/api/example-move for available data
function move(gameState) {
  let isMoveSafe = {
    up: true,
    down: true,
    left: true,
    right: true,
  };

  // We've included code to prevent your Battlesnake from moving backwards
  const myHead = gameState.you.body[0];
  const myNeck = gameState.you.body[1];

  if (myNeck.x < myHead.x) {
    // Neck is left of head, don't move left
    isMoveSafe.left = false;
  } else if (myNeck.x > myHead.x) {
    // Neck is right of head, don't move right
    isMoveSafe.right = false;
  } else if (myNeck.y < myHead.y) {
    // Neck is below head, don't move down
    isMoveSafe.down = false;
  } else if (myNeck.y > myHead.y) {
    // Neck is above head, don't move up
    isMoveSafe.up = false;
  }

  // TODO: Step 1 - Prevent your Battlesnake from moving out of bounds
  // boardWidth = gameState.board.width;
  // boardHeight = gameState.board.height;
  const boardWidth = gameState.board.width;
  const boardHeight = gameState.board.height;

  if (myHead.x === 0) {
    isMoveSafe.left = false; // on the left wall
  }
  if (myHead.x === boardWidth - 1) {
    isMoveSafe.right = false; // on the right wall
  }
  if (myHead.y === 0) {
    isMoveSafe.down = false; // on the bottom wall
  }
  if (myHead.y === boardHeight - 1) {
    isMoveSafe.up = false; // on the top wall
  }

  // TODO: Step 2 - Prevent your Battlesnake from colliding with itself
  // TODO: Step 3 - Prevent your Battlesnake from colliding with other Battlesnakes
  // gameState.board.snakes includes your own snake, so this covers both steps.
  const DIRECTIONS = {
    up: { x: 0, y: 1 }, // in Battlesnake, y grows upwards
    down: { x: 0, y: -1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };

  for (const [name, d] of Object.entries(DIRECTIONS)) {
    const next = { x: myHead.x + d.x, y: myHead.y + d.y };
    const hitsSnake = gameState.board.snakes.some((snake) =>
      snake.body.some((part) => part.x === next.x && part.y === next.y),
    );
    if (hitsSnake) {
      isMoveSafe[name] = false;
    }
  }

  // Are there any safe moves left?
  const safeMoves = Object.keys(isMoveSafe).filter((key) => isMoveSafe[key]);
  if (safeMoves.length == 0) {
    console.log(`MOVE ${gameState.turn}: No safe moves detected! Moving down`);
    return { move: "down" };
  }

  // Step 5 - Consider head-to-head movement
  // If another snake that is the same length or longer could move into the same
  // square next turn, a head-to-head collision would kill us, so avoid those squares.
  // If every safe move is risky, we still use one of them rather than give up.
  const myLength = gameState.you.body.length;
  const nonRiskyMoves = safeMoves.filter((move) => {
    const next = {
      x: myHead.x + DIRECTIONS[move].x,
      y: myHead.y + DIRECTIONS[move].y,
    };
    return !isHeadToHeadRisk(
      next,
      gameState.you.id,
      myLength,
      gameState.board.snakes,
    );
  });
  const candidateMoves = nonRiskyMoves.length > 0 ? nonRiskyMoves : safeMoves;

  // Step 4 - Find and eat the closest food (Manhattan distance)
  const food = gameState.board.food;
  const closestFood = findClosestFood(myHead, food);

  let nextMove;
  if (closestFood) {
    // Pick the safe move that brings the head closest to the target food
    nextMove = candidateMoves.reduce((best, move) => {
      const bestPos = {
        x: myHead.x + DIRECTIONS[best].x,
        y: myHead.y + DIRECTIONS[best].y,
      };
      const movePos = {
        x: myHead.x + DIRECTIONS[move].x,
        y: myHead.y + DIRECTIONS[move].y,
      };
      return manhattanDistance(movePos, closestFood) <
        manhattanDistance(bestPos, closestFood)
        ? move
        : best;
    });
  } else {
    // No food on the board: choose a random safe move
    nextMove =
      candidateMoves[Math.floor(Math.random() * candidateMoves.length)];
  }

  console.log(`MOVE ${gameState.turn}: ${nextMove}`);
  return { move: nextMove };
}

// Manhattan distance between two points: |x1 - x2| + |y1 - y2|
function manhattanDistance(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

// Returns the food item closest to the given position, or null if there is no food
function findClosestFood(position, food) {
  if (!food || food.length === 0) {
    return null;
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
function isHeadToHeadRisk(position, myId, myLength, snakes) {
  return snakes.some(
    (snake) =>
      snake.id !== myId &&
      snake.body.length >= myLength &&
      manhattanDistance(snake.body[0], position) === 1,
  );
}

runServer({
  info: info,
  start: start,
  move: move,
  end: end,
});
