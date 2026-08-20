import tseslint from "typescript-eslint";

export default tseslint.config({
  ignores: ["node_modules/**", "prisma/migrations/**"],
  files: ["**/*.ts"],
  languageOptions: { parser: tseslint.parser }
});
