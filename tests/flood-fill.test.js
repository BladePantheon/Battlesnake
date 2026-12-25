import { describe, expect, test } from "@jest/globals";
import { filterMovesWithRoom, floodFill, move } from "../snake.js";

/**
 * Builds a game state with the given board size and snakes.
 * @param {number} width - Board width
 * @param {number} height - Board height
 * @param {Array<Array<{x: number, y: number}>>} bodies - Body of each snake on the board
 * @returns {object} A minimal game state
 */
function createBoard(width, height, bodies) {
  const snakes = bodies.map((body, index) => ({ id: `snake-${index}`, body }));
  return { board: { width, height, food: [], snakes } };
}

describe("floodFill", () => {
  test("counts every cell of an empty board", () => {
    const state = createBoard(3, 3, []);
    expect(floodFill({ x: 1, y: 1 }, state)).toBe(9);
  });

  test("returns 0 when the start is outside the board", () => {
    const state = createBoard(3, 3, []);
    expect(floodFill({ x: -1, y: 0 }, state)).toBe(0);
  });

  test("returns 0 when the start is on a snake's body", () => {
    const state = createBoard(5, 5, [
      [
        { x: 2, y: 2 },
        { x: 2, y: 1 },
      ],
    ]);
    expect(floodFill({ x: 2, y: 1 }, state)).toBe(0);
  });

  test("does not count cells behind a wall made by a snake", () => {
    // A snake fills column x = 2 of a 5x5 board, splitting it in two.
    // From (0, 0) only the 10 cells in columns 0 and 1 can be reached.
    const wall = [0, 1, 2, 3, 4].map((y) => ({ x: 2, y }));
    const state = createBoard(5, 5, [wall]);
    expect(floodFill({ x: 0, y: 0 }, state)).toBe(10);
  });

  test("counts the cells of a dead end", () => {
    // Two snakes leave a pocket of 3 cells in the bottom-left corner of a 4x4 board:
    // (0,0), (1,0) and (0,1).
    const state = createBoard(4, 4, [
      [
        { x: 2, y: 0 },
        { x: 1, y: 1 },
      ],
      [{ x: 0, y: 2 }],
    ]);
    expect(floodFill({ x: 0, y: 0 }, state)).toBe(3);
  });
});

describe("filterMovesWithRoom", () => {
  // 5x5 board with a snake filling column x = 1; its head is at (1, 2).
  // Moving left reaches 5 free cells, moving right reaches 15.
  const wall = [2, 0, 1, 3, 4].map((y) => ({ x: 1, y }));
  const state = createBoard(5, 5, [wall]);
  const head = { x: 1, y: 2 };

  test("keeps every move that has at least as much room as the snake is long", () => {
    expect(filterMovesWithRoom(head, ["left", "right"], state, 3)).toEqual([
      "left",
      "right",
    ]);
  });

  test("drops moves into an area smaller than the snake", () => {
    expect(filterMovesWithRoom(head, ["left", "right"], state, 6)).toEqual([
      "right",
    ]);
  });

  test("keeps the move with the most room when no move has enough", () => {
    expect(filterMovesWithRoom(head, ["left", "right"], state, 20)).toEqual([
      "right",
    ]);
  });
});

/**
 * Builds a game state where the other snake's tail, at (3, 3), is directly
 * to the right of our head and the closest food is just past it.
 * @param {Array<{x: number, y: number}>} otherBody - The other snake's body, head first
 * @returns {object} A game state like the one sent to /move
 */
function createTailState(otherBody) {
  const you = {
    id: "me",
    body: [
      { x: 2, y: 3 },
      { x: 2, y: 2 },
      { x: 2, y: 1 },
    ],
  };
  const other = { id: "other", body: otherBody };
  return {
    turn: 1,
    board: {
      width: 7,
      height: 7,
      food: [{ x: 5, y: 3 }],
      snakes: [you, other],
    },
    you,
  };
}

describe("move into another snake's tail", () => {
  const otherBody = [
    { x: 4, y: 5 },
    { x: 3, y: 5 },
    { x: 3, y: 4 },
    { x: 3, y: 3 },
  ];

  test("follows a tail that will move away to reach the closest food", () => {
    expect(move(createTailState(otherBody))).toEqual({ move: "right" });
  });

  test("does not move into the tail of a snake that has just eaten", () => {
    const grown = [...otherBody, { x: 3, y: 3 }];
    expect(move(createTailState(grown))).not.toEqual({ move: "right" });
  });

  test("still avoids a tail that leads into a dead end", () => {
    // The tail at (3, 3) is walled in, so moving there leaves only 1 cell.
    const closedIn = [
      { x: 4, y: 5 },
      { x: 4, y: 4 },
      { x: 4, y: 3 },
      { x: 4, y: 2 },
      { x: 3, y: 2 },
      { x: 3, y: 4 },
      { x: 3, y: 3 },
    ];
    expect(move(createTailState(closedIn))).not.toEqual({ move: "right" });
  });
});

describe("move with flood fill", () => {
  test("does not enter a dead end, even when the closest food is inside it", () => {
    // Our snake's head is at (3, 3). To the left is a 2-cell pocket,
    // (2, 3) and (1, 3), walled in by another snake, with food inside it.
    // Moving up or right leads to the open board.
    const me = {
      id: "me",
      body: [
        { x: 3, y: 3 },
        { x: 3, y: 2 },
        { x: 3, y: 1 },
      ],
    };
    const other = {
      id: "other",
      body: [
        { x: 0, y: 3 },
        { x: 1, y: 4 },
        { x: 2, y: 4 },
        { x: 1, y: 2 },
        { x: 2, y: 2 },
      ],
    };
    const state = {
      turn: 1,
      board: {
        width: 7,
        height: 7,
        food: [{ x: 1, y: 3 }],
        snakes: [me, other],
      },
      you: me,
    };
    expect(move(state)).toEqual({ move: "up" });
  });
});
