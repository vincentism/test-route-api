import { FlatCompat } from "@eslint/eslintrc";
import { dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
    ],
  },
  {
    rules: {
      // 完全禁用 any 类型检查
      "@typescript-eslint/no-explicit-any": "off",
      // 允许 require 导入（用于动态导入）
      "@typescript-eslint/no-require-imports": "off",
      // React 转义字符改为警告
      "react/no-unescaped-entities": "warn",
    },
  },
];

export default eslintConfig;
