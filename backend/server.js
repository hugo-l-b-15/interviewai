// ============================================================
//  InterviewAI Backend — Servidor Express (Unificado)
//  Serve frontend estático + API REST
//  Porta padrão: 3001
// ============================================================

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { apiRouter } from './api.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Resolver __dirname em ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Caminho raiz do projeto (pasta pai de /backend)
const ROOT_DIR = path.join(__dirname, '..');

// ---- Middlewares ----
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

// CORS — em produção a origem é a mesma, mas mantemos configurável
app.use(cors({
  origin: process.env.ALLOWED_ORIGIN || '*',
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// ---- Servir arquivos estáticos do frontend ----
// O Express servirá index.html, css/, js/, pages/, assets/ diretamente
app.use(express.static(ROOT_DIR));

// ---- Rotas de API ----
app.use('/api', apiRouter);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'InterviewAI Backend rodando',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Fallback: qualquer rota não encontrada devolve index.html
// (permite navegação direta para /pages/auth.html etc.)
app.use((req, res) => {
  // Se a rota começa com /api, retornar 404 JSON
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ error: 'Rota não encontrada' });
  }
  res.sendFile(path.join(ROOT_DIR, 'index.html'));
});

// Tratamento de erros globais
app.use((err, req, res, next) => {
  console.error('[Erro]', err.message);
  res.status(err.status || 500).json({
    error: err.message || 'Erro interno do servidor'
  });
});

// ---- Iniciar servidor ----
app.listen(PORT, () => {
  console.log(`\n🚀 InterviewAI rodando em http://localhost:${PORT}`);
  console.log(`📄 Frontend: http://localhost:${PORT}/`);
  console.log(`📋 Health check: http://localhost:${PORT}/health`);
  console.log(`🤖 Avaliação: POST http://localhost:${PORT}/api/avaliar\n`);

  if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === 'your_anthropic_api_key_here') {
    console.warn('⚠️  ATENÇÃO: ANTHROPIC_API_KEY não configurada!');
    console.warn('   Configure a variável de ambiente ou crie o arquivo .env na pasta backend/\n');
  }
});
