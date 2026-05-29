# 🎯 InterviewAI — Simulador de Entrevistas com IA

Simulador inteligente de entrevistas de emprego com feedback em tempo real, powered by **Claude (Anthropic)**. Gere currículos profissionais e pratique respostas para entrevistas reais.

## ✨ Funcionalidades

- 🎤 **Simulador de Entrevistas** — 10 perguntas reais avaliadas pela IA
- 📊 **Feedback Detalhado** — Nota de 0–10 com critérios: clareza, objetividade, comunicação, linguagem e coerência
- 📄 **Gerador de Currículos** — Crie um currículo profissional em minutos
- 📈 **Painel de Progresso** — Acompanhe sua evolução ao longo do tempo
- 🔐 **Autenticação** — Login/cadastro via Firebase

---

## 🚀 Como Rodar Localmente

### Pré-requisitos

- [Node.js](https://nodejs.org) versão 18 ou superior
- Uma chave de API da Anthropic (obtenha gratuitamente em [console.anthropic.com](https://console.anthropic.com))

### Passo a Passo

1. **Clone ou baixe o repositório**
   ```bash
   git clone https://github.com/SEU_USUARIO/interviewai.git
   cd interviewai
   ```

2. **Instale as dependências**
   ```bash
   npm install
   ```

3. **Configure as variáveis de ambiente**
   ```bash
   # Copie o arquivo de exemplo
   cp .env.example backend/.env

   # Edite backend/.env e adicione sua chave real:
   # ANTHROPIC_API_KEY=sk-ant-...sua-chave-aqui...
   ```

4. **Inicie o servidor**
   ```bash
   npm start
   ```

5. **Acesse no navegador**
   ```
   http://localhost:3001
   ```

> **Modo Demo:** Se você não configurar a `ANTHROPIC_API_KEY`, o sistema funciona em modo demo com avaliações simuladas (nota aleatória + feedback padrão).

---

## ☁️ Deploy Gratuito no Railway

O Railway oferece deploy gratuito sem precisar de cartão de crédito.

### Passo 1 — Criar conta no Railway

1. Acesse [railway.app](https://railway.app)
2. Clique em **"Start a New Project"**
3. Faça login com sua conta do **GitHub** (recomendado) ou Google

### Passo 2 — Fazer upload do código no GitHub

1. Crie um repositório no [github.com](https://github.com/new)
   - Nome sugerido: `interviewai`
   - Visibilidade: **Public** (necessário para o plano gratuito do Railway)

2. Faça o upload dos arquivos:
   ```bash
   cd interviewai
   git init
   git add .
   git commit -m "feat: InterviewAI - deploy inicial"
   git branch -M main
   git remote add origin https://github.com/SEU_USUARIO/interviewai.git
   git push -u origin main
   ```

### Passo 3 — Conectar ao Railway

1. No Railway, clique em **"New Project"** → **"Deploy from GitHub repo"**
2. Selecione o repositório `interviewai`
3. O Railway detectará automaticamente o `package.json` e iniciará o deploy

### Passo 4 — Configurar a ANTHROPIC_API_KEY

> ⚠️ **Este passo é essencial** para que a IA funcione em produção!

1. No painel do Railway, clique no seu projeto
2. Vá em **"Variables"** (painel lateral)
3. Clique em **"+ New Variable"** e adicione:

   | Nome | Valor |
   |------|-------|
   | `ANTHROPIC_API_KEY` | `sk-ant-...sua-chave-real...` |

4. O Railway reiniciará o servidor automaticamente após salvar

### Passo 5 — Obter a URL pública

1. Ainda no Railway, clique em **"Settings"** do seu serviço
2. Em **"Networking"**, clique em **"Generate Domain"**
3. Você receberá uma URL como: `https://interviewai-production-xxxx.up.railway.app`
4. Compartilhe essa URL! Funciona em qualquer computador, celular ou tablet 🎉

---

## 📁 Estrutura do Projeto

```
interviewai/
├── index.html              # Página inicial (landing page)
├── package.json            # Dependências + script de start
├── Procfile                # Comando de start para Railway/Render
├── .env.example            # Template de variáveis de ambiente
├── .gitignore              # Arquivos ignorados pelo Git
│
├── pages/                  # Páginas HTML
│   ├── auth.html           # Login e cadastro
│   ├── painel.html         # Painel do usuário
│   ├── entrevista.html     # Simulador de entrevista
│   ├── resultado.html      # Resultado da simulação
│   └── curriculo.html      # Gerador de currículo
│
├── css/
│   └── style.css           # Estilos globais
│
├── js/
│   └── firebase-config.js  # Configuração do Firebase Auth
│
├── assets/
│   └── *.png               # Imagens e recursos estáticos
│
└── backend/
    ├── server.js           # Servidor Express (unificado: API + static)
    ├── api.js              # Rotas da API (/api/avaliar, /api/perguntas)
    ├── package.json        # Dependências do backend
    └── .env                # Variáveis de ambiente (NÃO commitar!)
```

---

## 🔑 Variáveis de Ambiente

| Variável | Obrigatório | Descrição |
|----------|-------------|-----------|
| `ANTHROPIC_API_KEY` | ✅ Sim | Chave da API do Claude (Anthropic) |
| `PORT` | ❌ Não | Porta do servidor (Railway define automaticamente) |
| `ALLOWED_ORIGIN` | ❌ Não | Origem permitida para CORS (padrão: `*`) |

---

## 🛠️ Tecnologias

- **Frontend:** HTML5, CSS3 (vanilla), JavaScript ES6+
- **Backend:** Node.js 18+, Express 4
- **IA:** Claude 3.5 Haiku via [Anthropic SDK](https://www.npmjs.com/package/@anthropic-ai/sdk)
- **Auth/DB:** Firebase Authentication + Firestore
- **Deploy:** Railway (gratuito)

---

## 📝 Licença

MIT — Desenvolvido com ❤️ e Inteligência Artificial.
