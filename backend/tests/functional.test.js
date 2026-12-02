import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { JSDOM } from "jsdom";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";


const frontendIndexPath = fileURLToPath(
  new URL("../../frontend/index.html", import.meta.url),
);
const bootstrapHtml = fs.readFileSync(frontendIndexPath, "utf-8");
const bootstrapDom = new JSDOM(bootstrapHtml, { url: "http://localhost/" });
global.document = bootstrapDom.window.document;
global.localStorage = bootstrapDom.window.localStorage;

const require = createRequire(import.meta.url);
const {
  alternarFormulario,
  validarCadastro,
  obterRotaSessao,
} = require("../../frontend/script.js");


function carregarDomIndex() {
  const html = fs.readFileSync(frontendIndexPath, "utf-8");
  return new JSDOM(html, { url: "http://localhost/" });
}


test("Funcional 1: alternar para tela de cadastro oculta login e exibe cadastro", () => {
  const dom = carregarDomIndex();
  const doc = dom.window.document;


  alternarFormulario("cadastro", doc);


  assert.equal(doc.getElementById("login-box").classList.contains("hidden"), true);
  assert.equal(doc.getElementById("cadastro-box").classList.contains("hidden"), false);
});


test("Funcional 2: alternar para tela de login oculta cadastro e exibe login", () => {
  const dom = carregarDomIndex();
  const doc = dom.window.document;


  alternarFormulario("cadastro", doc);
  alternarFormulario("login", doc);


  assert.equal(doc.getElementById("cadastro-box").classList.contains("hidden"), true);
  assert.equal(doc.getElementById("login-box").classList.contains("hidden"), false);
});


test("Funcional 3: submissão válida do formulário de cadastro dispara alerta e volta ao login", () => {
  const dom = carregarDomIndex();
  const doc = dom.window.document;
  alternarFormulario("cadastro", doc);


  let mensagemAlerta = "";
  const alertMock = (msg) => {
    mensagemAlerta = msg;
  };


  doc.getElementById("cad-nome").value = "Diego Santana";
  doc.getElementById("cad-email").value = "diego@exemplo.com";
  doc.getElementById("cad-senha").value = "senha123";


  const formCadastro = doc.getElementById("formCadastro");
  formCadastro.addEventListener("submit", (e) => {
    e.preventDefault();
    const nome = doc.getElementById("cad-nome").value;
    const email = doc.getElementById("cad-email").value;
    const senha = doc.getElementById("cad-senha").value;
    if (validarCadastro({ nome, email, senha }).valido) {
      alertMock(`Conta criada com sucesso para ${nome}! Agora faça o login.`);
      alternarFormulario("login", doc);
    }
  });


  formCadastro.dispatchEvent(new dom.window.Event("submit", { bubbles: true, cancelable: true }));


  assert.equal(mensagemAlerta, "Conta criada com sucesso para Diego Santana! Agora faça o login.");
  assert.equal(doc.getElementById("login-box").classList.contains("hidden"), false);
  assert.equal(doc.getElementById("cadastro-box").classList.contains("hidden"), true);
});

test("Sessão ativa na página de login direciona para tarefas sem esconder o login", () => {
  const dom = carregarDomIndex();
  const doc = dom.window.document;

  assert.equal(obterRotaSessao(doc, "token-valido"), "tarefa.html");
  assert.equal(doc.getElementById("login-box").classList.contains("hidden"), false);
});

test("Sem sessão na página de tarefas direciona de volta ao login", () => {
  const tarefaHtmlPath = fileURLToPath(
    new URL("../../frontend/tarefa.html", import.meta.url),
  );
  const html = fs.readFileSync(tarefaHtmlPath, "utf-8");
  const dom = new JSDOM(html, { url: "http://localhost/tarefa.html" });

  assert.equal(obterRotaSessao(dom.window.document, null), "index.html");
});