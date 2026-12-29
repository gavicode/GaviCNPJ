# Contributing / Como contribuir

Bug reports and pull requests are welcome, in English or Portuguese.
Relatos e pull requests são bem-vindos, em português ou inglês.

1. Open an issue first for anything bigger than a small fix.
2. Keep the package free of runtime dependencies. TypeScript is the only development tool.
3. **Every change in behavior comes with a test** in `test/`, and every bug fixed gets a test that
   failed before the fix.
4. Use generated numbers only (`cnpj gen`). Never commit a real list of companies.
5. Work on a branch of yours and open the pull request against `main`. Before pushing:

   ```sh
   npm ci --ignore-scripts
   npm test
   ```

By contributing you agree that your work is released under the MIT license.
