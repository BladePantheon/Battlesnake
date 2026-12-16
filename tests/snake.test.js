import { describe, expect, test } from "@jest/globals";
import {
  findClosestFood,
  info,
  manhattanDistance,
  move,
  nextPosition,
} from "../snake.js";

/**
 * Builds a minimal Battlesnake game state for tests.
 * @param {object} options
 * @param {Array<{x: number, y: number}>} options.body - Our snake's body, head first
 * @param {Array<{x: number, y: number}>} [options.food] - Food on the board
 * @returns {object} A game state like the one sent to /move
 */
function createGameState({ body, food = [] }) {
  const you = { id: "me", body };
  return {
    turn: 1,
    board: { width: 11, height: 11, food, snakes: [you] },
    you,
  };
}

describe("info", () => {
  test("returns the API version and the snake's appearance", () => {
    expect(info()).toEqual({
      apiversion: "1",
      author: "Snake",
      color: "#00E5C7",
      head: "smart-caterpillar",
      tail: "bolt",
    });
  });
});

describe("manhattanDistance", () => {
  test("is 0 for the same point", () => {
    expect(manhattanDistance({ x: 3, y: 4 }, { x: 3, y: 4 })).toBe(0);
  });

  test("adds the horizontal and vertical distances", () => {
    expect(manhattanDistance({ x: 1, y: 1 }, { x: 4, y: 5 })).toBe(7);
  });
});

describe("nextPosition", () => {
  test("moving up increases y", () => {
    expect(nextPosition({ x: 5, y: 5 }, "up")).toEqual({ x: 5, y: 6 });
  });

  test("moving left decreases x", () => {
    expect(nextPosition({ x: 5, y: 5 }, "left")).toEqual({ x: 4, y: 5 });
  });
});

describe("findClosestFood", () => {
  test("returns undefined when there is no food", () => {
    expect(findClosestFood({ x: 0, y: 0 }, [])).toBeUndefined();
  });

  test("returns the food with the smallest Manhattan distance", () => {
    const food = [
      { x: 9, y: 9 },
      { x: 2, y: 1 },
      { x: 5, y: 0 },
    ];
    expect(findClosestFood({ x: 0, y: 0 }, food)).toEqual({ x: 2, y: 1 });
  });
});

describe("move", () => {
  test("never moves out of bounds from a corner", () => {
    const state = createGameState({
      body: [
        { x: 0, y: 0 },
        { x: 0, y: 1 },
        { x: 0, y: 2 },
      ],
    });
    expect(move(state)).toEqual({ move: "right" });
  });

  test("moves towards the closest food", () => {
    const state = createGameState({
      body: [
        { x: 5, y: 5 },
        { x: 5, y: 4 },
        { x: 5, y: 3 },
      ],
      food: [{ x: 8, y: 5 }],
    });
    expect(move(state)).toEqual({ move: "right" });
  });
});
