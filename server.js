import express from "express";

// Builds the Express app with the Battlesnake API routes.
// Kept separate from runServer() so tests can call the routes without
// starting a real server on a port.
export function createApp(handlers) {
  const app = express();
  app.disable("x-powered-by"); // don't reveal that the server runs Express
  app.use(express.json());

  // Add the Server header to every response. This must come before the
  // routes, because a route that sends a response ends the request.
  app.use(function (request, response, next) {
    response.set("Server", "battlesnake/github/starter-snake-javascript");
    next();
  });

  app.get("/", (request, response) => {
    response.send(handlers.info());
  });

  app.post("/start", (request, response) => {
    handlers.start(request.body);
    response.send("ok");
  });

  app.post("/move", (request, response) => {
    response.send(handlers.move(request.body));
  });

  app.post("/end", (request, response) => {
    handlers.end(request.body);
    response.send("ok");
  });

  return app;
}

// Starts the Battlesnake web server
export default function runServer(handlers) {
  const app = createApp(handlers);

  const host = "0.0.0.0";
  const port = process.env.PORT || 8000;

  app.listen(port, host, () => {
    console.log(`Running Battlesnake at http://${host}:${port}...`);
  });
}
