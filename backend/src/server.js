require('dotenv').config();
const express = require('express');
const cors = require('cors');


const authRoutes = require('./routes/auth.routes');
const tarefasRoutes = require('./routes/tarefas.routes');


const app = express();
const PORT = process.env.PORT || 3000;


app.use(cors());
app.use(express.json());


app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'API de gestão de tarefas ativa' });
});


app.use('/api/auth', authRoutes);
app.use('/api/tarefas', tarefasRoutes);


app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Erro interno do servidor' });
});


app.listen(PORT, () => {
  console.log(`Servidor a correr em http://localhost:${PORT}`);
});