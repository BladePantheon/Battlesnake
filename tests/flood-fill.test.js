import { describe, expect, test } from "@jest/globals";
import { floodFill } from "../snake.js";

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
