// Configuration ESLint (format « flat config »)
import js from "@eslint/js";
import globals from "globals";
import pluginSecurity from "eslint-plugin-security";
import eslintConfigPrettier from "eslint-config-prettier/flat";

export default [
  { ignores: ["node_modules/", "coverage/"] },
  js.configs.recommended,
  // Analyse statique de sécurité (SAST) : motifs de code dangereux signalés
  // dans l'IDE et au pre-commit (injection, regex vulnérables, exec…)
  pluginSecurity.configs.recommended,
  {
    // Back-end : Node.js en CommonJS
    files: ["src/**/*.js"],
    languageOptions: { sourceType: "commonjs", globals: globals.node },
  },
  {
    // Front-end : script classique exécuté par le navigateur
    files: ["public/**/*.js"],
    languageOptions: { sourceType: "script", globals: globals.browser },
  },
  {
    // Scripts d'outillage et fichiers de configuration en modules ES
    files: ["**/*.mjs"],
    languageOptions: { sourceType: "module", globals: globals.node },
  },
  {
    // Tests Jest
    files: ["tests/**/*.js"],
    languageOptions: {
      sourceType: "commonjs",
      globals: { ...globals.node, ...globals.jest },
    },
  },
  {
    rules: {
      // Un paramètre préfixé par _ est volontairement inutilisé
      "no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    },
  },
  // Désactive les règles de style gérées par Prettier : à garder en dernier
  eslintConfigPrettier,
];
