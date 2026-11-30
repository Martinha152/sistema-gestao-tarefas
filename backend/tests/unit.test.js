import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { JSDOM } from "jsdom";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";


const bootstrapHtml = fs.readFileSync(
  fileURLToPath(new URL("../../frontend/index.html", import.meta.url)),
  "utf-8",
);
const bootstrapDom = new JSDOM(bootstrapHtml, { url: "http://localhost/" });
global.document = bootstrapDom.window.document;
global.localStorage = bootstrapDom.window.localStorage;

const require = createRequire(import.meta.url);
const {
  validarEmail,
  validarCadastro,
  autenticarUsuario,
} = require("../../frontend/script.js");


test("Unitário 1: validarEmail aceita e-mail bem formatado", () => {
  assert.equal(validarEmail("marta@exemplo.com"), true);
});


test("Unitário 2: validarEmail rejeita e-mail sem formato válido", () => {
  assert.equal(validarEmail("marta-sem-arroba.com"), false);
});


test("Unitário 3: validarCadastro aprova dados completos e válidos", () => {
  const res = validarCadastro({
    nome: "Marta Lima",
    email: "marta@exemplo.com",
    senha: "minhasenha",
  });
  assert.equal(res.valido, true);
  assert.equal(res.erros.length, 0);
});


test("Unitário 4: validarCadastro bloqueia nome curto e senha menor que 6 caracteres", () => {
  const res = validarCadastro({
    nome: "A",
    email: "marta@exemplo.com",
    senha: "123",
  });
  assert.equal(res.valido, false);
  assert.ok(res.erros.includes("Nome inválido"));
  assert.ok(res.erros.includes("Senha deve ter ao menos 6 caracteres"));
});


test("Unitário 5: autenticarUsuario valida credenciais corretamente", () => {
  assert.deepEqual(autenticarUsuario("user@teste.com", "123456"), {
    autenticado: true,
    usuario: "user@teste.com",
  });
  assert.equal(autenticarUsuario("user@teste.com", "").autenticado, false);
});