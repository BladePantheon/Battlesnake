// ESLint configuration (flat config format, ESLint v9+)
// https://eslint.org/docs/latest/use/configure/configuration-files

import js from "@eslint/js";
import globals from "globals";

export default [
  // Files and folders ESLint should never check
  {
    ignores: ["node_modules/", "coverage/", "docs/"],
  },

  // ESLint's recommended rules (catch real bugs, e.g. unused or undefined variables)
  js.configs.recommended,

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
    rules: {
      eqeqeq: ["error", "always"], // use === and !== instead of == and !=
      "no-var": "error", // use let/const instead of var
      "prefer-const": "error", // use const when a variable is never reassigned
      "no-unused-vars": ["error", { argsIgnorePattern: "^_" }], // allow unused args starting with _
    },
  },
];
