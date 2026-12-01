function extrairCredenciaisRegisto(body = {}) {
  const nome = body.nome ?? body.name ?? '';
  const email = body.email ?? body.mail ?? '';
  const palavraPasse =
    body.palavraPasse ?? body.senha ?? body.password ?? body.pass ?? '';


  return {
    nome: String(nome).trim(),
    email: String(email).trim().toLowerCase(),
    palavraPasse: String(palavraPasse),
  };
}


function extrairCredenciaisLogin(body = {}) {
  const email = body.email ?? body.mail ?? body.usuario ?? '';
  const palavraPasse =
    body.palavraPasse ?? body.senha ?? body.password ?? body.pass ?? '';


  return {
    email: String(email).trim().toLowerCase(),
    palavraPasse: String(palavraPasse),
  };
}


function extrairDadosTarefa(body = {}, { parcial = false } = {}) {
  const dados = {};


  const tituloRaw = body.titulo ?? body.title ?? body.nome;
  if (tituloRaw !== undefined || !parcial) {
    dados.titulo = tituloRaw !== undefined ? String(tituloRaw).trim() : '';
  }


  const descricaoRaw = body.descricao ?? body.description ?? body.detalhes;
  if (descricaoRaw !== undefined || !parcial) {
    dados.descricao =
      descricaoRaw !== undefined ? String(descricaoRaw).trim() : '';
  }


  const prioridadeRaw = body.prioridade ?? body.priority;
  if (prioridadeRaw !== undefined || !parcial) {
    const valor = String(prioridadeRaw ?? 'media').trim().toLowerCase();
    const mapaPrioridade = {
      low: 'baixa',
      baixa: 'baixa',
      medium: 'media',
      média: 'media',
      media: 'media',
      high: 'alta',
      alta: 'alta',
    };
    dados.prioridade = mapaPrioridade[valor] ?? 'media';
  }


  const concluidaRaw = body.concluida ?? body.completed ?? body.concluido ?? body.done;
  if (concluidaRaw !== undefined || !parcial) {
    dados.concluida =
      concluidaRaw !== undefined ? Boolean(concluidaRaw) : false;
  }


  return dados;
}


function formatarTarefa(tarefa) {
  return {
    id: tarefa.id,
    titulo: tarefa.titulo,
    descricao: tarefa.descricao,
    prioridade: tarefa.prioridade,
    concluida: tarefa.concluida,
    criadaEm: tarefa.criadaEm,
    atualizadaEm: tarefa.atualizadaEm,
  };
}


module.exports = {
  extrairCredenciaisRegisto,
  extrairCredenciaisLogin,
  extrairDadosTarefa,
  formatarTarefa,
};