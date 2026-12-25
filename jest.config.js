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

  // Coverage: measure all of the project's source code. index.js is left
  // out because it only starts the server; config files and tests are not
  // project code.
  collectCoverageFrom: [
    "**/*.js",
    "!index.js",
    "!*.config.js",
    "!tests/**",
    "!coverage/**",
    "!docs/**",
    "!node_modules/**",
  ],
  coverageDirectory: "coverage",
  coverageReporters: ["text", "lcov"],

  // Keep coverage at 50% or more: `npm run test:coverage` fails if any of
  // these drop below 50%.
  coverageThreshold: {
    global: {
      statements: 50,
      branches: 50,
      functions: 50,
      lines: 50,
    },
  },
};
