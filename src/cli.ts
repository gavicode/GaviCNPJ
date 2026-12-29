#!/usr/bin/env node
/**
 * CLI do GaviCNPJ.
 *   cnpj validate <valor>                 valida um CNPJ (com ou sem máscara)
 *   cnpj gen [--count N] [--numeric] [--masked]   gera CNPJ(s) válido(s) para teste
 *   cnpj batch <arquivo>                  valida um CNPJ por linha (CSV/TXT), imprime relatório
 *   cnpj scan <pasta>                     procura validação de CNPJ LEGADA (só-numérica) no código
 */
import { readFileSync, readdirSync } from "node:fs";
import { join, extname } from "node:path";
import { isValid, format, generate, strip } from "./cnpj.js";

const [, , cmd, ...args] = process.argv;

function flag(name: string): boolean {
  return args.includes(`--${name}`);
}
function opt(name: string, def: string): string {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
}

function cmdValidate(v: string): number {
  if (!v) return usage();
  const ok = isValid(v);
  console.log(`${format(v)}  ${ok ? "VÁLIDO" : "INVÁLIDO"}`);
  return ok ? 0 : 1;
}

function cmdGen(): number {
  const n = Math.max(1, parseInt(opt("count", "1"), 10) || 1);
  for (let i = 0; i < n; i++) {
    console.log(generate({ numericOnly: flag("numeric"), masked: flag("masked") }));
  }
  return 0;
}

function cmdBatch(file: string): number {
  if (!file) return usage();
  const texto = ler(file);
  if (texto === null) return 2;
  const linhas = texto.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  let ok = 0, bad = 0;
  for (const l of linhas) {
    const valor = l.split(/[;,\t]/)[0];
    const v = isValid(valor);
    v ? ok++ : bad++;
    console.log(`${v ? "OK " : "ERR"}  ${format(valor)}`);
  }
  console.log(`\nTotal: ${linhas.length} | válidos: ${ok} | inválidos: ${bad}`);
  return bad ? 1 : 0;
}

// Scanner de legado: acha padrões que validam CNPJ assumindo SÓ dígitos (quebram com alfanumérico).
const LEGACY_PATTERNS: Array<[RegExp, string]> = [
  [/\\d\{14\}/, "regex \\d{14} (só dígitos — não aceita letras)"],
  [/\[0-9\]\{14\}/, "regex [0-9]{14} (só dígitos)"],
  [/\bint\s*\(\s*cnpj/i, "conversão de CNPJ para inteiro (perde letras)"],
  [/parseInt\s*\(\s*cnpj/i, "parseInt(cnpj) (perde letras)"],
  [/cnpj\.replace\([^)]*\\D/i, "replace(\\D) assumindo numérico"],
  [/isdigit\(\)/i, "isdigit() em CNPJ (rejeita letras)"],
  [/\bonly_?digits|somente_?digitos|apenas_?numeros/i, "normalização só-dígitos"],
];
const SCAN_EXT = new Set([".js", ".ts", ".py", ".php", ".java", ".cs", ".go", ".rb", ".sql", ".kt"]);

function motivoDe(erro: unknown): string {
  return erro instanceof Error ? erro.message : String(erro);
}

/** Lista os arquivos de código. Não segue atalhos (links simbólicos), que podem formar um laço sem fim. */
function walk(dir: string, out: string[] = []): string[] {
  let itens;
  try {
    itens = readdirSync(dir, { withFileTypes: true });
  } catch (erro) {
    console.error(`pasta ignorada: ${motivoDe(erro)}`);
    return out;
  }
  for (const item of itens) {
    if (/^(node_modules|\.git|dist|\.venv|\.next|vendor)$/.test(item.name)) continue;
    const p = join(dir, item.name);
    if (item.isDirectory()) walk(p, out);
    else if (item.isFile() && SCAN_EXT.has(extname(p))) out.push(p);
  }
  return out;
}

/** Conteúdo do arquivo, ou null com um aviso quando não dá para ler. */
function ler(file: string): string | null {
  try {
    return readFileSync(file, "utf8");
  } catch (erro) {
    console.error(`arquivo ignorado: ${motivoDe(erro)}`);
    return null;
  }
}

function cmdScan(dir: string): number {
  if (!dir) return usage();
  try {
    readdirSync(dir);
  } catch (erro) {
    console.error(`não deu para ler a pasta: ${motivoDe(erro)}`);
    return 2;
  }
  let hits = 0;
  for (const file of walk(dir)) {
    const linhas = (ler(file) ?? "").split(/\r?\n/);
    linhas.forEach((linha, i) => {
      if (!/cnpj/i.test(linha)) return;
      for (const [re, motivo] of LEGACY_PATTERNS) {
        if (re.test(linha)) {
          hits++;
          console.log(`${file}:${i + 1}  ${motivo}\n    ${linha.trim().slice(0, 120)}`);
          break;
        }
      }
    });
  }
  console.log(`\n${hits} ponto(s) de validação de CNPJ possivelmente incompatível(is) com alfanumérico.`);
  return hits ? 1 : 0;
}

function usage(): number {
  console.log(`GaviCNPJ
  cnpj validate <valor>
  cnpj gen [--count N] [--numeric] [--masked]
  cnpj batch <arquivo>
  cnpj scan <pasta>`);
  return 2;
}

const code =
  cmd === "validate" ? cmdValidate(strip(args[0] ?? ""))
  : cmd === "gen" || cmd === "generate" ? cmdGen()
  : cmd === "batch" ? cmdBatch(args[0])
  : cmd === "scan" ? cmdScan(args[0])
  : usage();
process.exit(code);
