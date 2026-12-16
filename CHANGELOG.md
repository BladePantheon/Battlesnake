# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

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
- Pull request template (`.github/pull_request_template.md`).
- This `CHANGELOG.md` file.
- Snake avoids colliding with other snakes when choosing its next move.
- Snake avoids colliding with its own body when choosing its next move.
- Snake avoids moving out of bounds (walls) when choosing its next move.
- Custom snake appearance: colour `#00E5C7`, `smart-caterpillar` head and `bolt` tail.

### Changed

- Renamed `.github/pull_request_template(4).md` back to
  `.github/pull_request_template.md` so GitHub uses it again.
- Prettier uses its default options (empty `.prettierrc`, no overrides) and
  the pull request template is now formatted to match them.
- Snake no longer picks a purely random safe move when food is available.
- Author name in `info()` set to `Snake`.

## [0.1.0]

### Added

- Initial project from the official Battlesnake JavaScript starter template
  (Express server with `/`, `/start`, `/move` and `/end` endpoints).
