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
});
