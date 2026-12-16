import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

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
  app.use(express.json({ limit: '10mb' }));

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

  app.post('/api/ingredient-parse', async (req, res) => {
    try {
      const body = req.body as {
        text?: string;
        imageBase64?: string;
        imageMimeType?: string;
        today?: string;
      };

      const text = String(body?.text ?? '').trim();
      const imageBase64 = String(body?.imageBase64 ?? '').trim();
      const imageMimeType = String(body?.imageMimeType ?? 'image/jpeg').trim() || 'image/jpeg';
      const today =
        /^\d{4}-\d{2}-\d{2}$/.test(String(body?.today ?? ''))
          ? String(body?.today)
          : new Date().toISOString().slice(0, 10);

      if (!text && !imageBase64) {
        res.status(400).json({ error: '请输入食材内容或上传食材照片。' });
        return;
      }

      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error: '暂未连接到 AI 识别服务，请在设置面板配置 GEMINI_API_KEY 后再试。',
        });
        return;
      }

      const systemInstruction = [
        `你是「掌饭小厨」的智能食材录入助手。今天日期是 ${today}。`,
        '请根据用户输入的文字、语音转写内容或上传的照片，精准提取其中的所有食材或调料，返回结构化 JSON。',
        '严格遵守以下规则：',
        '1. category 只能是以下 5 个值之一："鲜蔬"、"肉蛋"、"奶"、"主食"、"调料"。',
        '2. 若用户只说了食材名字（未提及保质期/存放天数/到期时间），请按该食材一般家庭可保存的常见天数设置 shelfLifeDays 与 daysLeft（如：叶菜/番茄约3天、根茎约5-7天、肉禽海鲜约2天、鸡蛋约10天、牛奶约5天、主食米面约10-30天、瓶装调料约180-365天）。',
        `3. 如果录入的是调料（category 为 "调料"，或 isCondiment 为 true）：若用户或图片未明确说明生产日期，必须把今天录入日期 "${today}" 作为 productionDate；若用户或图片包装上明确说明了生产日期，则使用对应的 YYYY-MM-DD 日期，并根据 productionDate 和 shelfLifeDays 计算剩余 daysLeft（当天录入且保质期180天则 daysLeft 为 180，不能填 0）。`,
        '4. 如果用户在文字、语音或图片中明确说了保质期、能放几天或剩余天数（例如“牛肉保质期5天”、“能放一周”、“剩2天”、“保质期18个月”），必须严格按用户说的天数设置 shelfLifeDays 和 daysLeft。',
        '5. 若完全无法识别出任何食材（如无关文字或模糊空白图片），items 返回空数组，并在 reply 中温和提示用户重新输入或拍清晰一点。',
      ].join('\n');

      const parts: Array<
        | { text: string }
        | { inlineData: { mimeType: string; data: string } }
      > = [];

      if (imageBase64) {
        parts.push({
          inlineData: {
            mimeType: imageMimeType,
            data: imageBase64,
          },
        });
      }

      parts.push({
        text: text
          ? `用户输入内容：${text}${imageBase64 ? '（请同时结合图片识别食材、调料及包装上的生产日期或保质期信息）' : ''}`
          : '请识别图片中的所有食材或调料；如果包装上有生产日期或保质期信息也请一并提取。',
      });

      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          items: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                amount: { type: Type.NUMBER },
                unit: { type: Type.STRING },
                category: { type: Type.STRING },
                isCondiment: { type: Type.BOOLEAN },
                shelfLifeDays: { type: Type.INTEGER },
                daysLeft: { type: Type.INTEGER },
                productionDate: { type: Type.STRING },
                emoji: { type: Type.STRING },
              },
              required: ['name', 'category', 'isCondiment', 'shelfLifeDays', 'daysLeft'],
            },
          },
          reply: { type: Type.STRING },
        },
        required: ['items', 'reply'],
      };

      const modelAttempts: Array<{ model: string; useLowThinking: boolean }> = [
        { model: 'gemini-3.5-flash-lite', useLowThinking: false },
        { model: 'gemini-3.5-flash-lite', useLowThinking: false },
        { model: 'gemini-3.5-flash-lite', useLowThinking: false },
        { model: 'gemini-4-hydrogen', useLowThinking: true },
      ];

      let response: Awaited<ReturnType<typeof ai.models.generateContent>> | null = null;
      let lastError: unknown = null;

      for (let idx = 0; idx < modelAttempts.length; idx += 1) {
        const attempt = modelAttempts[idx];
        try {
          response = await ai.models.generateContent({
            model: attempt.model,
            contents: { parts },
            config: {
              systemInstruction,
              ...(attempt.useLowThinking
                ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                : {}),
              responseMimeType: 'application/json',
              responseSchema,
            },
          });
          break;
        } catch (err) {
          lastError = err;
          const status = (err as { status?: number })?.status;
          const isTransient = status === 503 || status === 500 || status === 429;
          if (!isTransient || idx === modelAttempts.length - 1) {
            throw err;
          }
          await new Promise((resolve) => setTimeout(resolve, 500 * (idx + 1)));
        }
      }

      if (!response) {
        throw lastError ?? new Error('未收到模型响应');
      }

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText) as {
        items?: Array<{
          name?: string;
          amount?: number;
          unit?: string;
          category?: string;
          isCondiment?: boolean;
          shelfLifeDays?: number;
          daysLeft?: number;
          productionDate?: string;
          emoji?: string;
        }>;
        reply?: string;
      };

      res.json({
        items: Array.isArray(parsed.items) ? parsed.items : [],
        reply: typeof parsed.reply === 'string' ? parsed.reply : '',
      });
    } catch (error) {
      const errStatus = (error as { status?: number })?.status;
      const errMessage = error instanceof Error ? error.message : '未知错误';
      console.error('Ingredient parse error:', errStatus, errMessage);

      if (errStatus === 400 || errStatus === 403) {
        res.status(errStatus).json({
          error: 'AI 识别服务密钥或请求参数异常，请检查 Settings > Secrets 中的 GEMINI_API_KEY 配置。',
        });
        return;
      }
      if (errStatus === 429) {
        res.status(429).json({
          error: 'AI 识别请求过于频繁，请稍等几秒后再试。',
        });
        return;
      }
      if (errStatus === 503) {
        res.status(503).json({
          error: 'AI 识别服务当前访问高峰暂时繁忙，请稍后再试。',
        });
        return;
      }

      res.status(500).json({
        error: '识别食材失败，请稍后重试。',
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
