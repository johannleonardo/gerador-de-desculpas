const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'secret-key-gerador-desculpas';

// Middleware de Autenticação
const authMiddleware = (req, res, next) => {
  const authHeader = req.header('Authorization');
  if (!authHeader) return res.status(401).json({ error: 'Acesso negado. Token não fornecido.' });

  const token = authHeader.replace('Bearer ', '');
  try {
    const verified = jwt.verify(token, JWT_SECRET);
    req.user = verified;
    next();
  } catch (error) {
    res.status(400).json({ error: 'Token inválido.' });
  }
};

const OpenAI = require('openai');
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Rota para gerar e salvar uma desculpa
router.post('/', authMiddleware, async (req, res) => {
  const { situation } = req.body;
  
  if (!situation) {
    return res.status(400).json({ error: 'Situação é obrigatória para gerar a desculpa.' });
  }

  let generated_excuse = '';

  try {
    const prompt = `Você é um especialista em criar desculpas perfeitas e "plausíveis" para evitar compromissos ou justificar atrasos. 
A situação fornecida pelo usuário é: "${situation}".
Crie uma desculpa incrivelmente boa, soando o mais realista possível, com um leve toque dramático para que ninguém questione. 
IMPORTANTE: Retorne APENAS o texto da desculpa final que a pessoa deve copiar e colar. Não inclua aspas, introduções ou notas.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 200,
      temperature: 0.8
    });

    generated_excuse = completion.choices[0].message.content.trim();
  } catch (error) {
    console.error("Erro na API OpenAI:", error.message);
    return res.status(500).json({ error: 'Erro ao gerar a desculpa com a IA.' });
  }

  const sql = `INSERT INTO excuses (user_id, situation, generated_excuse) VALUES (?, ?, ?)`;
  db.run(sql, [req.user.id, situation, generated_excuse], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Erro ao salvar a desculpa no banco de dados.' });
    }
    
    res.status(201).json({
      id: this.lastID,
      situation,
      generated_excuse
    });
  });
});

// Rota para obter todas as desculpas do usuário logado
router.get('/', authMiddleware, (req, res) => {
  const sql = `SELECT * FROM excuses WHERE user_id = ? ORDER BY created_at DESC`;
  db.all(sql, [req.user.id], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Erro ao buscar as desculpas.' });
    }
    res.json(rows);
  });
});

// Rota para deletar uma desculpa
router.delete('/:id', authMiddleware, (req, res) => {
  const { id } = req.params;
  const sql = `DELETE FROM excuses WHERE id = ? AND user_id = ?`;
  db.run(sql, [id, req.user.id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Erro ao deletar desculpa.' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Desculpa não encontrada.' });
    }
    res.json({ message: 'Desculpa removida com sucesso.' });
  });
});

module.exports = router;
