# Checks

| Check | Fails on | From |
|---|---|---|
| lesson checker | lines over 68 characters, `waitForTimeout`, `.only`, `page.$`, `.type(` | `course/tools/check-lessons.mjs` |
| typecheck | TypeScript errors | `tsconfig.json` |
| lint | ESLint rules | `eslint.config.mjs` |
