const express = require('express');
const prisma = require('../db/prisma');
const autenticarToken = require('../middleware/auth');
const {
  extrairDadosTarefa,
  formatarTarefa,
} = require('../utils/normalizers');


const router = express.Router();
router.use(autenticarToken);


// Listar tarefas do utilizador autenticado (com filtro opcional ?concluida=true|false)
router.get('/', async (req, res, next) => {
  try {
    const where = { utilizadorId: req.utilizador.id };


    if (req.query.concluida === 'true') where.concluida = true;
    if (req.query.concluida === 'false') where.concluida = false;


    const tarefas = await prisma.tarefa.findMany({
      where,
      orderBy: { criadaEm: 'desc' },
    });


    res.json(tarefas.map(formatarTarefa));
  } catch (err) {
    next(err);
  }
});


// Criar nova tarefa
router.post('/', async (req, res, next) => {
  try {
    const dados = extrairDadosTarefa(req.body, { parcial: false });


    if (!dados.titulo) {
      return res
        .status(400)
        .json({ error: 'O título da tarefa é obrigatório' });
    }


    const novaTarefa = await prisma.tarefa.create({
      data: {
        ...dados,
        utilizadorId: req.utilizador.id,
      },
    });


    res.status(201).json(formatarTarefa(novaTarefa));
  } catch (err) {
    next(err);
  }
});


// Atualizar tarefa existente
router.put('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID de tarefa inválido' });
    }


    const existente = await prisma.tarefa.findFirst({
      where: { id, utilizadorId: req.utilizador.id },
    });


    if (!existente) {
      return res.status(404).json({ error: 'Tarefa não encontrada' });
    }


    const dados = extrairDadosTarefa(req.body, { parcial: true });
    if (dados.titulo !== undefined && !dados.titulo) {
      return res
        .status(400)
        .json({ error: 'O título da tarefa não pode ficar vazio' });
    }


    const atualizada = await prisma.tarefa.update({
      where: { id },
      data: dados,
    });


    res.json(formatarTarefa(atualizada));
  } catch (err) {
    next(err);
  }
});


// Eliminar tarefa
router.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID de tarefa inválido' });
    }


    const resultado = await prisma.tarefa.deleteMany({
      where: { id, utilizadorId: req.utilizador.id },
    });


    if (resultado.count === 0) {
      return res.status(404).json({ error: 'Tarefa não encontrada' });
    }


    res.status(204).send();
  } catch (err) {
    next(err);
  }
});


module.exports = router;