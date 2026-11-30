const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../db/prisma');
const {
  extrairCredenciaisRegisto,
  extrairCredenciaisLogin,
} = require('../utils/normalizers');


const router = express.Router();


router.post('/registar', async (req, res, next) => {
  try {
    const { nome, email, palavraPasse } = extrairCredenciaisRegisto(req.body);


    if (!nome || !email || !palavraPasse) {
      return res
        .status(400)
        .json({ error: 'Nome, email e palavra-passe são obrigatórios' });
    }


    const jaExiste = await prisma.utilizador.findUnique({ where: { email } });
    if (jaExiste) {
      return res
        .status(409)
        .json({ error: 'Já existe um utilizador com este email' });
    }


    const palavraPasseHash = await bcrypt.hash(palavraPasse, 10);


    const novoUtilizador = await prisma.utilizador.create({
      data: { nome, email, palavraPasseHash },
      select: { id: true, nome: true, email: true, criadoEm: true },
    });


    return res.status(201).json(novoUtilizador);
  } catch (err) {
    next(err);
  }
});


router.post('/login', async (req, res, next) => {
  try {
    const { email, palavraPasse } = extrairCredenciaisLogin(req.body);


    if (!email || !palavraPasse) {
      return res
        .status(400)
        .json({ error: 'Email e palavra-passe são obrigatórios' });
    }


    const utilizador = await prisma.utilizador.findUnique({ where: { email } });
    if (!utilizador) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }


    const senhaValida = await bcrypt.compare(
      palavraPasse,
      utilizador.palavraPasseHash
    );
    if (!senhaValida) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }


    const token = jwt.sign(
      { id: utilizador.id, email: utilizador.email, nome: utilizador.nome },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );


    return res.json({
      token,
      utilizador: {
        id: utilizador.id,
        nome: utilizador.nome,
        email: utilizador.email,
      },
    });
  } catch (err) {
    next(err);
  }
});


module.exports = router;