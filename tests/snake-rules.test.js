import { beforeEach, describe, expect, jest, test } from "@jest/globals";
import {
  end,
  getSafeMoves,
  hitsSnake,
  isHeadToHeadRisk,
  isInsideBoard,
  move,
  moveTowards,
  positionKey,
  start,
  tailWillMove,
} from "../snake.js";

// The snake logs every move; keep the test output clean
beforeEach(() => {
  jest.spyOn(console, "log").mockImplementation(() => {});
});

/**
 * Builds a game state where our snake ("me") is the first snake on the board.
 * @param {Array<{x: number, y: number}>} body - Our snake's body, head first
 * @param {object} [extra] - Optional extra snakes
 * @param {Array<object>} [extra.others] - Other snakes on the board
 * @returns {object} A game state like the one sent to /move
 */
function createGameState(body, { others = [] } = {}) {
  const you = { id: "me", body };
  return {
    turn: 1,
    board: { width: 11, height: 11, food: [], snakes: [you, ...others] },
    you,
  };
}

describe("start and end", () => {
  test("start logs that the game has started", () => {
    start();
    expect(console.log).toHaveBeenCalledWith("GAME START");
  });

  test("end logs that the game is over", () => {
    end();
    expect(console.log).toHaveBeenCalledWith("GAME OVER\n");
  });
});

describe("positionKey and isInsideBoard", () => {
  test("positionKey turns a position into text", () => {
    expect(positionKey({ x: 2, y: 3 })).toBe("2,3");
  });

  test("isInsideBoard is false past the right edge", () => {
    expect(isInsideBoard({ x: 11, y: 0 }, { width: 11, height: 11 })).toBe(
      false,
    );
  });
});

describe("getSafeMoves", () => {
  test("never moves backwards into the neck", () => {
    const state = createGameState([
      { x: 5, y: 5 },
      { x: 4, y: 5 },
    ]);
    expect(getSafeMoves(state)).not.toContain("left");
  });

  test("avoids another snake's body", () => {
    const other = { id: "other", body: [{ x: 5, y: 6 }] };
    const state = createGameState(
      [
        { x: 5, y: 5 },
        { x: 4, y: 5 },
      ],
      { others: [other] },
    );
    expect(getSafeMoves(state)).toEqual(["down", "right"]);
  });
});

describe("move", () => {
  test("moves down when there are no safe moves", () => {
    // Trapped in the corner by our own body
    const state = createGameState([
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 1, y: 1 },
      { x: 0, y: 1 },
    ]);
    expect(move(state)).toEqual({ move: "down" });
  });

  test("picks one of the safe moves when there is no food", () => {
    const state = createGameState([
      { x: 5, y: 5 },
      { x: 5, y: 4 },
    ]);
    expect(["up", "left", "right"]).toContain(move(state).move);
  });
});

describe("moveTowards", () => {
  test("picks the direction that gets closest to the target", () => {
    expect(
      moveTowards({ x: 5, y: 5 }, { x: 5, y: 9 }, ["left", "up", "right"]),
    ).toBe("up");
  });
});

describe("tailWillMove", () => {
  const snake = {
    id: "other",
    body: [
      { x: 8, y: 5 },
      { x: 7, y: 5 },
      { x: 6, y: 5 },
    ],
  };

  test("is true when the snake has not just eaten and cannot eat", () => {
    expect(tailWillMove(snake, [])).toBe(true);
  });

  test("is false when the snake has just eaten", () => {
    const grown = { ...snake, body: [...snake.body, { x: 6, y: 5 }] };
    expect(tailWillMove(grown, [])).toBe(false);
  });

  test("is false when the snake's head is next to food", () => {
    expect(tailWillMove(snake, [{ x: 9, y: 5 }])).toBe(false);
  });

  test("is false for a snake with only one body part", () => {
    expect(tailWillMove({ id: "tiny", body: [{ x: 1, y: 1 }] }, [])).toBe(
      false,
    );
  });
});

describe("hitsSnake", () => {
  const other = {
    id: "other",
    body: [
      { x: 8, y: 5 },
      { x: 7, y: 5 },
      { x: 6, y: 5 },
    ],
  };

  test("moving into another snake's moving tail is not a collision", () => {
    expect(hitsSnake({ x: 6, y: 5 }, other, "me", [])).toBe(false);
  });

  test("moving into another snake's body is a collision", () => {
    expect(hitsSnake({ x: 7, y: 5 }, other, "me", [])).toBe(true);
  });

  test("moving into our own tail is a collision", () => {
    expect(hitsSnake({ x: 6, y: 5 }, other, "other", [])).toBe(true);
  });
});

describe("isHeadToHeadRisk", () => {
  const position = { x: 5, y: 5 };
  const longer = {
    id: "longer",
    body: [
      { x: 5, y: 6 },
      { x: 5, y: 7 },
      { x: 5, y: 8 },
    ],
  };
  const shorter = { id: "shorter", body: [{ x: 5, y: 6 }] };

  test("is true next to the head of a snake that is as long or longer", () => {
    expect(isHeadToHeadRisk(position, "me", 3, [longer])).toBe(true);
  });

  test("is false next to the head of a shorter snake", () => {
    expect(isHeadToHeadRisk(position, "me", 3, [shorter])).toBe(false);
  });

  test("ignores our own head", () => {
    expect(isHeadToHeadRisk(position, "longer", 3, [longer])).toBe(false);
  });
});
