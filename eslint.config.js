import js from "@eslint/js";
import globals from "globals";

export default [
  {
    ignores: ["work/**", "dist/**", "node_modules/**", "coverage/**", "public/draco/**", "experiments/*-backup-*/**"],
  },
  {
    files: ["**/*.{js,jsx}"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.browser,
        ...globals.node,
      },
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    rules: {
      ...js.configs.recommended.rules,
      "no-unused-vars": ["error", {
        argsIgnorePattern: "^_",
        varsIgnorePattern: "^[A-Z_]",
      }],
    },
  },
];
