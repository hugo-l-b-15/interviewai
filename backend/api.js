// ============================================================
//  InterviewAI Backend — Rotas de API (Claude / Anthropic)
// ============================================================

import { Router } from 'express';
import Anthropic from '@anthropic-ai/sdk';
import rateLimit from 'express-rate-limit';

export const apiRouter = Router();

// ---- Rate Limit: máximo 20 avaliações por IP a cada 15 min ----
const avaliarLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: 'Muitas requisições. Tente novamente em 15 minutos.' },
  standardHeaders: true,
  legacyHeaders: false
});

// ---- Instância do cliente Anthropic ----
let anthropic;
try {
  anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
} catch (e) {
  console.warn('[API] Anthropic SDK não inicializado. Defina ANTHROPIC_API_KEY no .env');
}

// ============================================================
//  POST /api/avaliar
//  Body: { pergunta: string, resposta: string }
//  Returns: { nota: number, feedback: string, criterios: object }
// ============================================================
apiRouter.post('/avaliar', avaliarLimiter, async (req, res) => {
  try {
    const { pergunta, resposta } = req.body;

    // Validação de entrada
    if (!pergunta || typeof pergunta !== 'string' || pergunta.trim().length < 3) {
      return res.status(400).json({ error: 'Pergunta inválida ou ausente.' });
    }

    if (!resposta || typeof resposta !== 'string') {
      return res.status(400).json({ error: 'Resposta ausente.' });
    }

    const respostaLimpa = resposta.trim();

    // Resposta muito curta — feedback direto sem chamar a API
    if (respostaLimpa.length < 10) {
      return res.json({
        nota: 1,
        feedback: 'Sua resposta foi muito curta. Em entrevistas, é importante desenvolver bem suas respostas com exemplos e detalhes relevantes.',
        criterios: {
          clareza: 1,
          objetividade: 2,
          comunicacao: 1,
          linguagem: 2,
          coerencia: 1
        }
      });
    }

    // Verificar se a API está configurada
    if (!anthropic || !process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === 'your_anthropic_api_key_here') {
      // Fallback: avaliação simulada para desenvolvimento
      const notaSimulada = Math.floor(Math.random() * 4) + 5; // 5 a 8
      return res.json({
        nota: notaSimulada,
        feedback: `[MODO DEMO - Configure ANTHROPIC_API_KEY para avaliação real] Sua resposta para "${pergunta}" foi registrada. Em uma avaliação real, a IA analisaria critérios como clareza, objetividade, linguagem profissional e coerência.`,
        criterios: {
          clareza: notaSimulada,
          objetividade: notaSimulada - 1,
          comunicacao: notaSimulada,
          linguagem: notaSimulada + 1 > 10 ? 10 : notaSimulada + 1,
          coerencia: notaSimulada
        },
        demo: true
      });
    }

    // ---- Chamada à API do Claude ----
    const prompt = `Você é um avaliador profissional de entrevistas de emprego no Brasil. 

Avalie a seguinte resposta de um candidato:

PERGUNTA DA ENTREVISTA: "${pergunta.trim()}"

RESPOSTA DO CANDIDATO: "${respostaLimpa}"

Avalie com base nos seguintes critérios (cada um de 0 a 10):
1. Clareza: A resposta é fácil de entender?
2. Objetividade: O candidato foi direto ao ponto?
3. Comunicação: A forma de se expressar é adequada para uma entrevista?
4. Linguagem profissional: O vocabulário é formal e profissional?
5. Coerência textual: A resposta faz sentido e é consistente?

Responda APENAS com um JSON válido no seguinte formato, sem nenhum texto adicional:
{
  "nota": <número de 0 a 10, sendo a média ponderada dos critérios>,
  "feedback": "<parágrafo de 2 a 4 frases em português brasileiro com avaliação construtiva e específica>",
  "criterios": {
    "clareza": <0-10>,
    "objetividade": <0-10>,
    "comunicacao": <0-10>,
    "linguagem": <0-10>,
    "coerencia": <0-10>
  }
}`;

    const message = await anthropic.messages.create({
      model: 'claude-3-5-haiku-20241022',
      max_tokens: 600,
      messages: [{ role: 'user', content: prompt }]
    });

    const rawContent = message.content[0]?.text || '';

    // Parsear JSON da resposta
    let avaliacao;
    try {
      // Extrair JSON mesmo que haja texto extra
      const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
      avaliacao = JSON.parse(jsonMatch ? jsonMatch[0] : rawContent);
    } catch (parseErr) {
      console.error('[API] Erro ao parsear resposta Claude:', rawContent);
      return res.status(500).json({ error: 'Erro ao processar avaliação da IA.' });
    }

    // Garantir que nota seja número entre 0 e 10
    avaliacao.nota = Math.min(10, Math.max(0, Number(avaliacao.nota) || 5));

    return res.json(avaliacao);

  } catch (err) {
    console.error('[API /avaliar] Erro:', err.message);

    if (err.status === 401) {
      return res.status(500).json({ error: 'Chave da API Anthropic inválida. Verifique o arquivo .env' });
    }

    if (err.status === 429) {
      return res.status(429).json({ error: 'Limite de requisições da API atingido. Tente em alguns instantes.' });
    }

    return res.status(500).json({ error: 'Erro ao conectar com a IA. Tente novamente.' });
  }
});

// ============================================================
//  GET /api/perguntas
//  Retorna lista de perguntas de entrevista
// ============================================================
apiRouter.get('/perguntas', (req, res) => {
  const perguntas = [
    {
      id: 1,
      texto: 'Fale sobre você — sua trajetória, experiências e o que te motivou a chegar até aqui.',
      categoria: 'Apresentação Pessoal',
      dica: 'Seja objetivo. Foque em experiências relevantes para a vaga. Evite falar sobre vida pessoal.'
    },
    {
      id: 2,
      texto: 'Quais são seus principais pontos fortes?',
      categoria: 'Autoconhecimento',
      dica: 'Cite 2 a 3 pontos fortes com exemplos práticos de como você os aplica no trabalho.'
    },
    {
      id: 3,
      texto: 'Quais são suas maiores fraquezas e o que você tem feito para melhorá-las?',
      categoria: 'Autoconhecimento',
      dica: 'Seja honesto, mas mostre que você tem consciência e está trabalhando para melhorar.'
    },
    {
      id: 4,
      texto: 'Como você lida com situações de pressão e prazos apertados?',
      categoria: 'Comportamental',
      dica: 'Use a técnica STAR: Situação, Tarefa, Ação, Resultado. Dê um exemplo real.'
    },
    {
      id: 5,
      texto: 'Por que devemos contratar você e não outro candidato?',
      categoria: 'Diferencial',
      dica: 'Destaque sua combinação única de habilidades, experiência e valores alinhados à empresa.'
    },
    {
      id: 6,
      texto: 'Onde você se vê profissionalmente daqui a 5 anos?',
      categoria: 'Objetivos',
      dica: 'Mostre ambição equilibrada com realismo. Alinhe seus objetivos ao crescimento na empresa.'
    },
    {
      id: 7,
      texto: 'Conte sobre um desafio profissional difícil que você enfrentou e como o superou.',
      categoria: 'Comportamental',
      dica: 'Use a técnica STAR. Foque no que você fez especificamente e no resultado positivo.'
    },
    {
      id: 8,
      texto: 'Como você trabalha em equipe? Descreva sua experiência colaborando com outras pessoas.',
      categoria: 'Trabalho em equipe',
      dica: 'Mostre sua capacidade de ouvir, comunicar e contribuir. Cite situações reais.'
    },
    {
      id: 9,
      texto: 'Por que você quer trabalhar nesta empresa e nesta área?',
      categoria: 'Motivação',
      dica: 'Pesquise a empresa antes. Mostre conhecimento sobre os valores e missão dela.'
    },
    {
      id: 10,
      texto: 'Você tem alguma pergunta para nós sobre a vaga ou a empresa?',
      categoria: 'Interesse',
      dica: 'Sempre tenha 2 ou 3 perguntas preparadas. Demonstra interesse genuíno e preparo.'
    }
  ];

  return res.json({ perguntas });
});
