const API_URL = 'http://localhost:3000/api';

// Função para alternar entre as telas de Login e Cadastro
function alternarFormulario(tela) {
    const loginForm = document.getElementById('login-form');
    const cadastroForm = document.getElementById('cadastro-form');

    if (tela === 'cadastro') {
        loginForm.classList.add('hidden');
        cadastroForm.classList.remove('hidden');
    } else {
        cadastroForm.classList.add('hidden');
        loginForm.classList.remove('hidden');
    }
}

// Simulação de eventos de envio dos formulários
document.getElementById('formLogin').addEventListener('submit', function(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    alert(`Login efetuado com sucesso para: ${email}`);
});

document.getElementById('formCadastro').addEventListener('submit', function(e) {
    e.preventDefault();
    const nome = document.getElementById('cad-nome').value;
    alert(`Conta criada com sucesso para ${nome}! Agora faça o login.`);
    alternarFormulario('login');
});

function alternarFormulario(alvo) {
  const loginBox = document.getElementById('login-box');
  const cadastroBox = document.getElementById('cadastro-box');


  if (!loginBox || !cadastroBox) return;


  if (alvo === 'cadastro') {
    loginBox.classList.add('hidden');
    cadastroBox.classList.remove('hidden');
  } else {
    cadastroBox.classList.add('hidden');
    loginBox.classList.remove('hidden');
  }
}

const formCadastro = document.getElementById('formCadastro');
if (formCadastro) {
  formCadastro.addEventListener('submit', async (event) => {
    event.preventDefault();


    const nome = document.getElementById('cad-nome').value;
    const cpf = document.getElementById('cad-cpf').value;
    const endereco = document.getElementById('cad-endereco').value;
    const telefone = document.getElementById('cad-telefone').value;
    const email = document.getElementById('cad-email').value;
    const senha = document.getElementById('cad-senha').value;
    const senha2 = document.getElementById('cad-senha2').value;


    if (senha !== senha2) {
      alert('As senhas não coincidem.');
      return;
    }


    try {
      const resposta = await fetch(`${API_URL}/auth/registar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome, cpf, endereco, telefone, email, senha }),
      });


      const dados = await resposta.json();
      if (!resposta.ok) {
        alert(dados.error || 'Erro ao cadastrar.');
        return;
      }


      alert('Cadastro realizado com sucesso!');
      formCadastro.reset();
      alternarFormulario('login');
    } catch (erro) {
      console.error(erro);
      alert('Não foi possível conectar ao servidor.');
    }
  });
}

const formLogin = document.getElementById('formLogin');
if (formLogin) {
  formLogin.addEventListener('submit', async (event) => {
    event.preventDefault();


    const email = document.getElementById('login-email').value;
    const senha = document.getElementById('login-senha').value;


    try {
      const resposta = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, senha }),
      });


      const dados = await resposta.json();
      if (!resposta.ok) {
        alert(dados.error || 'Falha no login.');
        return;
      }


      localStorage.setItem('token', dados.token);
      localStorage.setItem('utilizador', JSON.stringify(dados.utilizador));
      alert(`Bem-vindo(a), ${dados.utilizador.nome}!`);
    } catch (erro) {
      console.error(erro);
      alert('Não foi possível conectar ao servidor.');
    }
  });
}

// FUNÇÃO PARA CRIAR E ALTERAR TAREFAS
function obterToken() {
  return localStorage.getItem('token');
}


function headersAutenticados() {
  const token = obterToken();
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}


function mostrarTelaTarefas() {
  document.getElementById('login-box')?.classList.add('hidden');
  document.getElementById('cadastro-box')?.classList.add('hidden');
  document.getElementById('tarefas-section')?.classList.remove('hidden');
}


function mostrarTelaLogin(limparSessao = false) {
  if (limparSessao) {
    localStorage.removeItem('token');
    localStorage.removeItem('utilizador');
  }
  document.getElementById('tarefas-section')?.classList.add('hidden');
  document.getElementById('cadastro-box')?.classList.add('hidden');
  document.getElementById('login-box')?.classList.remove('hidden');
}


function renderizarTarefas(tarefas) {
  const lista = document.getElementById('lista-tarefas');
  if (!lista) return;


  lista.innerHTML = '';


  if (!tarefas.length) {
    lista.innerHTML = '<li>Nenhuma tarefa cadastrada ainda.</li>';
    return;
  }


  tarefas.forEach((tarefa) => {
    const item = document.createElement('li');
    item.innerHTML = `
      <strong>${tarefa.titulo}</strong>
      <span>(${tarefa.prioridade})</span>
      ${tarefa.descricao ? `<p>${tarefa.descricao}</p>` : ''}
    `;
    lista.appendChild(item);
  });
}


async function carregarTarefas() {
  const token = obterToken();
  if (!token) {
    mostrarTelaLogin();
    return;
  }


  try {
    const resposta = await fetch(`${API_URL}/tarefas`, {
      method: 'GET',
      headers: headersAutenticados(),
    });


    if (resposta.status === 401 || resposta.status === 403) {
      alert('Sessão expirada. Faça login novamente.');
      mostrarTelaLogin(true);
      return;
    }


    const tarefas = await resposta.json();
    if (!resposta.ok) {
      alert(tarefas.error || 'Erro ao carregar tarefas.');
      return;
    }


    mostrarTelaTarefas();
    renderizarTarefas(tarefas);
  } catch (erro) {
    console.error(erro);
    alert('Não foi possível conectar ao servidor para buscar as tarefas.');
  }
}


const formTarefa = document.getElementById('formTarefa');
if (formTarefa) {
  formTarefa.addEventListener('submit', async (event) => {
    event.preventDefault();


    const token = obterToken();
    if (!token) {
      alert('Você precisa estar logado para criar tarefas.');
      mostrarTelaLogin();
      return;
    }


    const titulo = document.getElementById('tarefa-titulo')?.value.trim() || '';
    const descricao =
      document.getElementById('tarefa-descricao')?.value.trim() || '';
    const prioridade =
      document.getElementById('tarefa-prioridade')?.value || 'media';


    try {
      const resposta = await fetch(`${API_URL}/tarefas`, {
        method: 'POST',
        headers: headersAutenticados(),
        body: JSON.stringify({ titulo, descricao, prioridade }),
      });


      if (resposta.status === 401 || resposta.status === 403) {
        alert('Sessão expirada. Faça login novamente.');
        mostrarTelaLogin(true);
        return;
      }


      const dados = await resposta.json();
      if (!resposta.ok) {
        alert(dados.error || 'Erro ao criar tarefa.');
        return;
      }


      formTarefa.reset();
      await carregarTarefas();
    } catch (erro) {
      console.error(erro);
      alert('Não foi possível conectar ao servidor para salvar a tarefa.');
    }
  });
}


document.getElementById('btn-logout')?.addEventListener('click', () => {
  mostrarTelaLogin(true);
});


// Ao carregar a página, se já houver token, carrega as tarefas automaticamente
if (obterToken()) {
  carregarTarefas();
}

function alternarFormulario(tela, doc = typeof document !== "undefined" ? document : null) {
  if (!doc) return;
  const loginBox = doc.getElementById("login-box");
  const cadastroBox = doc.getElementById("cadastro-box");
  if (!loginBox || !cadastroBox) return;


  if (tela === "cadastro") {
    loginBox.classList.add("hidden");
    cadastroBox.classList.remove("hidden");
  } else {
    cadastroBox.classList.add("hidden");
    loginBox.classList.remove("hidden");
  }
}


function validarEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}


function validarCadastro({ nome, email, senha }) {
  const erros = [];
  if (!nome || String(nome).trim().length < 2) {
    erros.push("Nome inválido");
  }
  if (!validarEmail(email)) {
    erros.push("E-mail inválido");
  }
  if (!senha || String(senha).length < 6) {
    erros.push("Senha deve ter ao menos 6 caracteres");
  }
  return { valido: erros.length === 0, erros };
}


function autenticarUsuario(email, senha) {
  if (!validarEmail(email) || !senha) {
    return { autenticado: false, mensagem: "Credenciais inválidas" };
  }
  return { autenticado: true, usuario: String(email).trim() };
}


if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", () => {
    const formLogin = document.getElementById("formLogin");
    if (formLogin) {
      formLogin.addEventListener("submit", function (e) {
        e.preventDefault();
        const email = document.getElementById("login-email").value;
        const senha = document.getElementById("login-senha").value;
        const resultado = autenticarUsuario(email, senha);
        if (resultado.autenticado) {
          alert(`Login efetuado com sucesso para: ${resultado.usuario}`);
        }
      });
    }


    const formCadastro = document.getElementById("formCadastro");
    if (formCadastro) {
      formCadastro.addEventListener("submit", function (e) {
        e.preventDefault();
        const nome = document.getElementById("cad-nome").value;
        const email = document.getElementById("cad-email").value;
        const senha = document.getElementById("cad-senha").value;
        const validacao = validarCadastro({ nome, email, senha });
        if (validacao.valido) {
          alert(`Conta criada com sucesso para ${nome}! Agora faça o login.`);
          alternarFormulario("login");
        }
      });
    }
  });
}


if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    alternarFormulario,
    validarEmail,
    validarCadastro,
    autenticarUsuario,
  };
}