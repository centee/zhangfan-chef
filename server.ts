import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface ChatMessageInput {
  role: 'user' | 'assistant';
  content: string;
}

interface ChefContext {
  city?: string;
  weather?: string;
  mood?: string | null;
  challenge?: string;
  challengeProgress?: string;
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/chef-chat', async (req, res) => {
    try {
      const body = req.body as {
        messages?: ChatMessageInput[];
        context?: ChefContext;
      };

      const messages = Array.isArray(body?.messages) ? body.messages : [];
      if (messages.length === 0) {
        res.status(400).json({ error: '请输入您想咨询的美食或下厨问题。' });
        return;
      }

      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error: 'AI小厨暂未连接到服务密钥，请在设置面板配置 GEMINI_API_KEY 后再试。',
        });
        return;
      }

      const ctx = body?.context ?? {};
      const contextNotes = [
        ctx.city ? `用户所在城市：${ctx.city}` : '',
        ctx.weather ? `当前天气：${ctx.weather}` : '',
        ctx.mood ? `用户今日心情：${ctx.mood}` : '',
        ctx.challenge ? `今日挑战任务：${ctx.challenge}（进度：${ctx.challengeProgress ?? '进行中'}）` : '',
      ]
        .filter(Boolean)
        .join('；');

      const systemInstruction = [
        '你是「掌饭小厨」的专属 AI 小厨助手，性格温柔、治愈、懂生活又实用。',
        '你的回答要简洁清晰、有烟火气，适合手机端阅读（控制在120~220字以内，用简洁短句和清晰序号）。',
        '擅长根据用户的今日心情、所在城市季节气候、现有食材，给出贴心的家常菜谱、食材替代方案、火候小技巧和创意饮品甜品灵感。',
        contextNotes ? `当前页面上下文：${contextNotes}。请在合适时自然结合这些信息回复。` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const contents = messages.slice(-10).map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(m.content || '').slice(0, 1500) }],
      }));

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const replyText = response.text?.trim();
      if (!replyText) {
        res.status(502).json({ error: '小厨暂时走神了，请稍后再试一次。' });
        return;
      }

      res.json({ reply: replyText });
    } catch (error) {
      const errMessage = error instanceof Error ? error.message : '未知错误';
      console.error('Chef chat error:', errMessage);
      res.status(500).json({
        error: '小厨对话服务暂时忙碌，请稍后再试。',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`掌饭小厨 server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
