# Changelog

## Unreleased

- `cnpj scan` no longer follows shortcuts (symbolic links), so a link that points back to its own
  folder does not make it run forever. An inner folder it cannot open is reported and skipped; if the
  folder you asked for cannot be read, it exits with code 2.
- `cnpj batch` with a file that does not exist now says so, instead of printing an internal error.
- Security policy, contributing guide and security analysis of the code (CodeQL) on every change.
- Stricter compiler checks.

## 0.1.0 (2026-12-02)

First version: validation, check digits, mask, generator, command line, batch check and scan for
old numeric-only validation.
