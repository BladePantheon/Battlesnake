// Jest configuration
// https://jestjs.io/docs/configuration

export default {
  // Run tests in a Node.js environment (no browser APIs)
  testEnvironment: "node",

  // The project uses native ES modules ("type": "module"), so no Babel
  // transform is needed. Tests run with `node --experimental-vm-modules`.
  transform: {},

  // Test files live in the tests/ folder and end in .test.js
  testMatch: ["**/tests/**/*.test.js"],

  // Coverage: measure the snake's logic. index.js and server.js only start
  // the web server, so they are left out.
  collectCoverageFrom: ["snake.js"],
  coverageDirectory: "coverage",
  coverageReporters: ["text", "lcov"],
};
