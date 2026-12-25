# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Fixed

- Removed a stray line of text from the end of the pull request template.

## [1.1.0] - 2026-12-25

### Added

- Snake can move into another snake's tail when that tail is going to move
  away this turn. The tail is still treated as blocked if that snake has just
  eaten (its last two body parts share a square) or its head is next to food,
  because then its tail will not move.
- Helper functions `hitsSnake()` and `tailWillMove()` (now in `snake.js`).
- Jest test setup: `jest` and `@jest/globals` as dev dependencies,
  `jest.config.js` (native ES modules, tests in `tests/`, coverage of
  `snake.js`), and npm scripts `test` and `test:coverage`.
- First test suite `tests/snake.test.js` with 9 tests for `info()`,
  `manhattanDistance()`, `nextPosition()`, `findClosestFood()` and `move()`.
- `eslint-plugin-jest` with its recommended rules for files in `tests/`.
- Flood fill algorithm (`floodFill()` in `snake.js`), written with TDD. It
  counts how many free cells can be reached from a position, treating the
  board edges and snake bodies as walls.
- Snake uses flood fill to choose its next move: it skips moves that lead
  into an area smaller than its own length (a dead end), even if the closest
  food is inside it. If every move leads to a small area, it takes the one
  with the most room. New helper `filterMovesWithRoom()`.
- Helper functions `positionKey()` and `isInsideBoard()` in `snake.js`.
- Test coverage of at least 50% is now enforced: `jest.config.js` has a
  `coverageThreshold` of 50% for statements, branches, functions and lines,
  so `npm run test:coverage` fails if coverage drops below it. Coverage is
  measured over all project code (everything except `index.js`, config
  files and tests) and is currently about 95%.
- Test suite `tests/server.test.js` (6 tests) for the `/`, `/start`, `/move`
  and `/end` routes and the response headers, using `supertest`.
- Test suite `tests/snake-rules.test.js` (19 tests) for `start()`, `end()`,
  `getSafeMoves()`, `move()`, `moveTowards()`, `tailWillMove()`,
  `hitsSnake()`, `isHeadToHeadRisk()`, `positionKey()` and `isInsideBoard()`.
- `supertest` as a dev dependency.
- Test suite `tests/flood-fill.test.js` with 12 tests for flood fill,
  `filterMovesWithRoom()`, and how `move()` handles dead ends and tails.

### Changed

- `server.js` exports a new `createApp()` function that builds the Express
  app, so the routes can be tested without starting the server.
  `runServer()` uses it and works as before.
- Moved the snake's logic from `index.js` into a new `snake.js` module that
  exports its functions, so tests can import them without starting the
  server. `index.js` now only starts the server.
- Turned off `unicorn/no-asterisk-prefix-in-documentation-comments` so
  standard JSDoc comments are allowed.
- Coverage reports (`coverage/`) are ignored by Git.

### Fixed

- Snake now really moves into another snake's tail. Flood fill counted
  the tail as a wall, so the move had no room and was dropped whenever
  another move had enough. `floodFill()` now accepts cells to treat as free,
  and `filterMovesWithRoom()` uses it for the square the snake moves into.
- The `Server: battlesnake/github/starter-snake-javascript` header is now
  sent. Its middleware was registered after the routes, so it never ran.

## [1.0.1] - 2026-12-25

### Changed

- Snake colour changed from `#00E5C7` (turquoise) to `#FF6B35` (orange).

## [1.0.0] - 2026-12-16

### Added

- ESLint plugins, all enabled in `eslint.config.js`:
  - `eslint-config-prettier` (last in the config) turns off rules that
    conflict with Prettier.
  - `eslint-plugin-sonarjs` finds bugs and code smells.
  - `eslint-plugin-unicorn` enforces modern, consistent JavaScript.
  - `@eslint-community/eslint-plugin-eslint-comments` checks
    `eslint-disable` comments. This is the maintained successor of
    `eslint-plugin-eslint-comments`, which no longer works with ESLint 10.
- ESLint reports unused `eslint-disable` comments as errors.
- ESLint as a dev dependency with a flat config (`eslint.config.js`) using
  ESLint's recommended rules, Node.js globals, ES modules, and extra rules
  `eqeqeq`, `no-var`, `prefer-const` and `no-unused-vars`.
- npm scripts `lint` (checks the code) and `lint:fix` (fixes what it can).
- Prettier code formatter as a dev dependency, configured with the default
  options (empty `.prettierrc`) and a `.prettierignore` for `node_modules`,
  `package-lock.json` and generated folders.
- Formatted the whole codebase with Prettier.
- npm scripts `format` (formats all files) and `format:check` (checks
  formatting without changing files).
- `.editorconfig` file so every editor uses the same style: UTF-8, LF line
  endings, 2-space indentation, a final newline and no trailing whitespace
  (Markdown keeps trailing spaces; Dockerfile uses 4-space indentation).
- Snake considers head-to-head movement: it avoids squares that another snake
  of the same length or longer could also move into next turn. If every safe
  move is risky, it still picks one of them instead of giving up.
- Helper function `isHeadToHeadRisk()` in `index.js`.
- Snake finds the closest food using Manhattan distance and moves towards it,
  choosing the safe move that gets its head closest to that food. If there is
  no food on the board it falls back to a random safe move.
- Helper functions `manhattanDistance()` and `findClosestFood()` in `index.js`.
- GitHub project board, copied from the course template and linked to this
  repository, to track the requirements. The "Item added", "Item closed" and
  "Auto-add to project" workflows are enabled, so new issues and pull
  requests are added automatically and closed ones move to Done.
- Pull request template (`.github/pull_request_template.md`) that GitHub
  loads into every new pull request, with sections for a description, the
  related issue, the type of change, how it was tested and a checklist
  (Prettier, ESLint, CHANGELOG, documentation).
- This `CHANGELOG.md` file, following the Keep a Changelog format and
  Semantic Versioning, to record every notable change in each release.
- Snake avoids colliding with other snakes when choosing its next move.
- Snake avoids colliding with its own body when choosing its next move.
- Snake avoids moving out of bounds (walls) when choosing its next move.
- Custom snake appearance: colour `#00E5C7`, `smart-caterpillar` head and `bolt` tail.

### Changed

- Linted the whole codebase: `npm run lint` and `npm run format:check` now
  pass with no problems.
- Refactored `move()` into smaller helper functions (`getSafeMoves()`,
  `nextPosition()`, `moveTowards()`) to reduce its cognitive complexity.
  The snake's behaviour is unchanged.
- `DIRECTIONS` is now a module-level constant.
- `findClosestFood()` returns `undefined` instead of `null` when there is
  no food.
- Replaced `Array#reduce()` with a `for...of` loop when choosing the move
  towards food.
- Renamed `req`/`res` to `request`/`response` in `server.js`.
- Removed the unused `gameState` parameter from `start()` and `end()`.
- Removed the starter template's `TODO` comments now that those steps are done.
- Renamed `.github/pull_request_template(4).md` back to
  `.github/pull_request_template.md` so GitHub uses it again.
- Prettier uses its default options (empty `.prettierrc`, no overrides) and
  the pull request template is now formatted to match them.
- Snake no longer picks a purely random safe move when food is available.
- Author name in `info()` set to `Snake`.

### Fixed

- Removed `esl`, an unrelated package (a FreeSwitch client) that had been
  installed by mistake, and added the missing `eslint-plugin-unicorn` and
  `@eslint-community/eslint-plugin-eslint-comments` dev dependencies.
- `package.json` and `package-lock.json` now include the ESLint plugins, so
  `npm run lint` works after a fresh `npm install`.

### Security

- Disabled Express's `X-Powered-By` header so the server does not reveal
  that it runs Express.

## [0.1.0]

### Added

- Initial project from the official Battlesnake JavaScript starter template
  (Express server with `/`, `/start`, `/move` and `/end` endpoints).

[Unreleased]: https://github.com/BladePantheon/Battlesnake/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/BladePantheon/Battlesnake/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/BladePantheon/Battlesnake/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/BladePantheon/Battlesnake/releases/tag/v1.0.0
