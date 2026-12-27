import tsParser from "@typescript-eslint/parser";
import tsPlugin from "@typescript-eslint/eslint-plugin";
import prettierPlugin from "eslint-plugin-prettier";
import reactHooks from "eslint-plugin-react-hooks";

export default [
  {
    ignores: ["dist", "node_modules", "storybook-static"],
  },
  {
    files: ["src/**/*.{ts,tsx}", ".storybook/**/*.{ts,tsx}"],
    languageOptions: {
      parser: tsParser,
      ecmaVersion: 2022,
      sourceType: "module",
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    plugins: {
      "@typescript-eslint": tsPlugin,
      prettier: prettierPlugin,
      "react-hooks": reactHooks,
    },
    rules: {
      ...tsPlugin.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      "prettier/prettier": "error",
      "react-hooks/exhaustive-deps": "warn",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { varsIgnorePattern: "^_", argsIgnorePattern: "^_" },
      ],
    },
  },
  {
    // recharts stays inside the chart tier, and the root barrel never pulls the chart tier in:
    // apps without charts import `@livtorgex/ui-kit` without recharts.
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/charts/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [{ name: "recharts", message: "recharts only in src/charts" }],
          patterns: [
            { group: ["recharts/*"], message: "recharts only in src/charts" },
            { group: ["**/charts", "**/charts/**"], message: "root must not import charts" },
          ],
        },
      ],
    },
  },
];
