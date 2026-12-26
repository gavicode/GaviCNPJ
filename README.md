<p align="center"><img src="assets/gavi/cover-en.png" alt="GaviCNPJ" width="100%"></p>

<h1 align="center">GaviCNPJ</h1>
<p align="center"><b>Gets systems ready for Brazil's new alphanumeric company ID (2026).<br><sub>Prepara sistemas para o novo CNPJ com letras, que começa em 2026.</sub></b></p>

<div align="center">



</div>

## ▶ See it working

```console
$ cnpj validate 12.ABC.345/01DE-35
12.ABC.345/01DE-35  VÁLIDO

$ cnpj gen --count 3 --masked
D8.KUH.9T7/S7D4-49
TA.KVP.T0L/HFYH-17
T9.0TJ.KW1/R75W-13

$ cnpj scan ./src
src/cadastro.ts:1  regex \d{14} (só dígitos — não aceita letras)
src/nota.js:8  parseInt(cnpj) (perde letras)

2 ponto(s) de validação de CNPJ possivelmente incompatível(is) com alfanumérico.
```

## In 30 seconds

| | |
|---|---|
| **The problem** | Legacy systems only accept numeric IDs and will break. |
| **What it does** | Library that validates, generates, formats and finds where the ID is used in code. |
| **The result** | A planned migration, no surprises in production. |
| **Who it's for** | Developers of ERPs, e-commerce and registration systems. |

## Em 30 segundos · PT-BR

| | |
|---|---|
| **A dor** | Sistemas antigos só aceitam CNPJ com números e vão quebrar. |
| **O que faz** | Biblioteca que valida, gera, formata e encontra no código onde o CNPJ é usado. |
| **O resultado** | Migração planejada, sem susto em produção. |
| **Para quem é** | Desenvolvedores de ERP, e-commerce e cadastros. |

> Validate, generate, mask, batch-check and **scan legacy code** for Brazil's new **alphanumeric CNPJ** (effective 2026). Zero dependencies, TypeScript, works in Node and the browser.
> PT-BR: Validar, gerar, mascarar, checar em lote e **varrer código legado** para o novo **CNPJ alfanumérico** (vigente em 2026). Sem dependências, TypeScript, Node e navegador.

Most libraries only validate the check digit offline. This one also **generates** valid test data, **masks** input, runs in **batch**, and **scans a codebase** for old numeric-only CNPJ validation that breaks with letters — the gap in the ecosystem today.

PT-BR: A maioria das libs só valida o dígito verificador. Esta também **gera** dados de teste válidos, aplica **máscara**, roda em **lote** e **varre o código** procurando validação antiga (só-numérica) que quebra com letras — a lacuna do ecossistema hoje.

## The format / O formato

14 positions: 12 base chars in `[0-9A-Z]` + 2 numeric check digits (module 11 over each char's `ASCII-48` value). Backward-compatible with the classic numeric CNPJ.

Official example: `12.ABC.345/01DE-35`.

## Install / Instalar

Straight from this repository / Direto deste repositório:

```sh
npm install github:gavicode/GaviCNPJ
npx --no-install cnpj validate 12.ABC.345/01DE-35
```

> **Not on npm yet.** An earlier version of this page said `npm install cnpj-alfanumerico`. That npm package is a separate project by another author, with a different API. If you installed it from here, run `npm uninstall cnpj-alfanumerico` and use the command above.
>
> **Ainda não está no npm.** Uma versão anterior desta página dizia `npm install cnpj-alfanumerico`. Esse pacote do npm é um projeto separado, de outro autor, com outra API. Se você o instalou por aqui, rode `npm uninstall cnpj-alfanumerico` e use o comando acima.

## API

```ts
import { isValid, format, maskInput, generate, checkDigits, strip } from "gavicnpj";

isValid("12.ABC.345/01DE-35");   // true
isValid("11222333000181");       // true (numérico clássico)
checkDigits("12ABC34501DE");     // "35"
format("12ABC34501DE35");        // "12.ABC.345/01DE-35"
maskInput("12ABC3");             // "12.ABC.3"  (para campo de input)
generate();                      // ex.: "7KQ2M9XJ4P1A58" (sempre válido — fixtures de teste)
generate({ masked: true });      // com máscara
strip("12.ABC.345/01DE-35");     // "12ABC34501DE35"
```

## CLI

```sh
cnpj validate 12.ABC.345/01DE-35      # VÁLIDO / INVÁLIDO
cnpj gen --count 5 --masked           # gera 5 CNPJs válidos com máscara
cnpj batch clientes.csv               # valida 1 por linha e dá o relatório
cnpj scan ./meu-projeto               # acha validação de CNPJ só-numérica (legado) no código
```

## Why "scan" matters / Por que o "scan" importa

Systems that validated CNPJ with `\d{14}`, `parseInt`, `isdigit()` or "only digits" normalization **reject valid alphanumeric CNPJs**. `cnpj scan` lists those spots so you can fix them before 2026.

PT-BR: Sistemas que validavam CNPJ com `\d{14}`, `parseInt`, `isdigit()` ou normalização "só dígitos" vão **recusar CNPJs alfanuméricos válidos**. O `cnpj scan` lista esses pontos para você corrigir antes de 2026.

## Test / Testar

```sh
npm test
```

## References / Referências

IN RFB nº 2.229/2024 · NT COCAD/SUARA/RFB nº 49/2024 · Serpro.

## License

MIT © gavicode
