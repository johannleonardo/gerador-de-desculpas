const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// Inicializa o banco de dados
require('./config/db');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json()); // Parsing JSON bodies
app.use(express.urlencoded({ extended: true }));

// Servir arquivos estáticos do frontend (que criaremos depois)
const publicPath = path.join(__dirname, '../public');
app.use(express.static(publicPath));

// Rotas da API
app.use('/api/auth', require('./routes/auth'));
app.use('/api/excuses', require('./routes/excuses'));

// Rota raiz opcional (se o public/index.html não for pego pelo static)
app.get('/', (req, res) => {
  res.sendFile(path.join(publicPath, 'index.html'));
});

// Iniciando o servidor
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
  console.log(`Acesse: http://localhost:${PORT}`);
});
