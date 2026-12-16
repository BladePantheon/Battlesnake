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
