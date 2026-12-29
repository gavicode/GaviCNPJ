import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const CLI = fileURLToPath(new URL("../src/cli.js", import.meta.url));
const cnpj = (...args: string[]) => spawnSync(process.execPath, [CLI, ...args], { encoding: "utf8", timeout: 20_000 });

function comPasta(fn: (pasta: string) => void): void {
  const pasta = mkdtempSync(join(tmpdir(), "gavicnpj-"));
  try {
    fn(pasta);
  } finally {
    rmSync(pasta, { recursive: true, force: true });
  }
}

test("scan acha a validação antiga e não segue um atalho em laço", () => {
  comPasta((pasta) => {
    mkdirSync(join(pasta, "src"));
    writeFileSync(join(pasta, "src", "a.js"), "const n = parseInt(cnpj);\n");
    try {
      symlinkSync(pasta, join(pasta, "src", "volta"), "junction");
      symlinkSync(join(pasta, "nao-existe.js"), join(pasta, "src", "quebrado.js"));
    } catch {
      // Windows sem permissão para criar atalhos: o resto do teste continua valendo
    }
    const r = cnpj("scan", pasta);
    assert.equal(r.status, 1, r.stderr);
    assert.match(r.stdout, /a\.js:1 {2}parseInt/);
    assert.match(r.stdout, /\n1 ponto/);
  });
});

test("scan sai com erro quando o caminho não é uma pasta que dá para ler", () => {
  for (const caminho of [join(tmpdir(), "gavicnpj-nao-existe"), CLI]) {
    const r = cnpj("scan", caminho);
    assert.equal(r.status, 2);
    assert.match(r.stderr, /não deu para ler a pasta/);
    assert.equal(r.stdout, "");
  }
});

test("batch conta válidos e inválidos, e avisa quando o arquivo não existe", () => {
  comPasta((pasta) => {
    const lista = join(pasta, "lista.csv");
    writeFileSync(lista, "12.ABC.345/01DE-35;Exemplo\n11222333000182\n");
    const r = cnpj("batch", lista);
    assert.equal(r.status, 1);
    assert.match(r.stdout, /Total: 2 \| válidos: 1 \| inválidos: 1/);
    const falta = cnpj("batch", join(pasta, "outra.csv"));
    assert.equal(falta.status, 2);
    assert.match(falta.stderr, /arquivo ignorado/);
  });
});
