// ESLint configuration (flat config format, ESLint v9+)
// https://eslint.org/docs/latest/use/configure/configuration-files

import js from "@eslint/js";
import globals from "globals";
import comments from "@eslint-community/eslint-plugin-eslint-comments/configs";
import sonarjs from "eslint-plugin-sonarjs";
import unicorn from "eslint-plugin-unicorn";
import jest from "eslint-plugin-jest";
import eslintConfigPrettier from "eslint-config-prettier";

export default [
  // Files and folders ESLint should never check
  {
    ignores: ["node_modules/", "coverage/", "docs/"],
  },

  // ESLint's recommended rules (catch real bugs, e.g. unused or undefined variables)
  js.configs.recommended,

  // eslint-comments: checks "// eslint-disable" comments, e.g. a disable
  // without a matching enable, or a disable that is no longer needed
  comments.recommended,

  // SonarJS: finds bugs and "code smells" such as duplicated code,
  // overly complex functions and identical branches
  sonarjs.configs.recommended,

  // Unicorn: a large set of rules for modern, consistent JavaScript
  unicorn.configs.recommended,

  // Settings for all JavaScript files in the project
  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module", // the project uses import/export ("type": "module")
      globals: {
        ...globals.node, // allow Node.js globals such as console and process
      },
    },
    linterOptions: {
      reportUnusedDisableDirectives: "error", // fail on "eslint-disable" comments that are not needed
    },
    rules: {
      eqeqeq: ["error", "always"], // use === and !== instead of == and !=
      "no-var": "error", // use let/const instead of var
      "prefer-const": "error", // use const when a variable is never reassigned
      "no-unused-vars": ["error", { argsIgnorePattern: "^_" }], // allow unused args starting with _
      // JSDoc comments use a "*" at the start of each line, so allow it
      "unicorn/no-asterisk-prefix-in-documentation-comments": "off",
    },
  },

  // eslint-plugin-jest: rules for test files, e.g. no focused (.only) or
  // disabled (.skip) tests, and every test must contain an expect()
  {
    files: ["tests/**/*.test.js"],
    ...jest.configs["flat/recommended"],
    languageOptions: {
      ...jest.configs["flat/recommended"].languageOptions,
      globals: {
        ...globals.node,
        ...globals.jest,
      },
    },
  },

  // eslint-config-prettier: turns OFF every rule that would conflict with
  // Prettier's formatting. It must stay LAST so it overrides the configs above.
  eslintConfigPrettier,
];
