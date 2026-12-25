import { beforeEach, describe, expect, jest, test } from "@jest/globals";
import request from "supertest";
import { createApp } from "../server.js";
import { end, info, move, start } from "../snake.js";

// The snake logs every request; keep the test output clean
beforeEach(() => {
  jest.spyOn(console, "log").mockImplementation(() => {});
});

const app = createApp({ info, start, move, end });

const gameState = {
  turn: 1,
  board: {
    width: 11,
    height: 11,
    food: [{ x: 8, y: 5 }],
    snakes: [
      {
        id: "me",
        body: [
          { x: 5, y: 5 },
          { x: 5, y: 4 },
        ],
      },
    ],
  },
  you: {
    id: "me",
    body: [
      { x: 5, y: 5 },
      { x: 5, y: 4 },
    ],
  },
};

describe("Battlesnake API", () => {
  test("GET / returns the snake's info", async () => {
    const response = await request(app).get("/");
    expect(response.status).toBe(200);
    expect(response.body).toEqual(info());
  });

  test("POST /start answers ok", async () => {
    const response = await request(app).post("/start").send(gameState);
    expect(response.status).toBe(200);
    expect(response.text).toBe("ok");
  });

  test("POST /move returns the next move", async () => {
    const response = await request(app).post("/move").send(gameState);
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ move: "right" });
  });

  test("POST /end answers ok", async () => {
    const response = await request(app).post("/end").send(gameState);
    expect(response.status).toBe(200);
    expect(response.text).toBe("ok");
  });

  test("responses include the Server header", async () => {
    const response = await request(app).get("/");
    expect(response.headers.server).toBe(
      "battlesnake/github/starter-snake-javascript",
    );
  });

  test("responses do not reveal that the server runs Express", async () => {
    const response = await request(app).get("/");
    expect(response.headers["x-powered-by"]).toBeUndefined();
  });
});
