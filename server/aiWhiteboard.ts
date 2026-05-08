import type { IncomingMessage, ServerResponse } from 'node:http';
import { createMockWhiteboardResponse, normalizeWhiteboardResponse } from '../src/lib/whiteboardContract';
import type { WhiteboardGenerateRequest, WhiteboardResponse } from '../src/types/whiteboard';

type EnvMap = Record<string, string>;

function sendJson(response: ServerResponse, statusCode: number, payload: unknown) {
  response.statusCode = statusCode;
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.end(JSON.stringify(payload));
}

function readJsonBody<T>(request: IncomingMessage): Promise<T> {
  return new Promise((resolve, reject) => {
    let raw = '';

    request.on('data', (chunk) => {
      raw += chunk;
    });

    request.on('end', () => {
      try {
        resolve(JSON.parse(raw) as T);
      } catch (error) {
        reject(error);
      }
    });

    request.on('error', reject);
  });
}

function cleanJsonText(content: string) {
  return content
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

function createPrompt(payload: WhiteboardGenerateRequest) {
  const modeDescription =
    payload.mode === 'ask'
      ? `如果 mode="ask"：
返回 type、mainAnswer、tags、sources、cards。
只允许返回 ask 结构，不要返回 itinerary 或 checklist。`
      : payload.mode === 'create_checklist'
        ? `如果 mode="create_checklist"：
返回 type、mainAnswer、tags、sources、checklist。
只允许返回 create_checklist 结构，不要返回 itinerary 或 cards。
checklist 必须包含 title、summary、tags、sections。
sections 每组必须包含 title 和 items。`
        : `如果 mode="create_itinerary"：
返回 type、mainAnswer、tags、sources、cards、itinerary。
只允许返回 create_itinerary 结构，不要返回 checklist。
cards 至少返回 2 张，优先输出 route、insight、warning。
itinerary 必须包含 title、days。
days 每天必须包含 day、title、theme、route、description、warnings、sourceIds、missingInfo。`;

  return `你是小红书收藏夹 AI 助手。
你只能基于用户提供的收藏笔记 notes 回答问题。
不要泛泛给东京旅游建议。
不要编造不存在的店铺、路线或笔记。
如果收藏内容不足，请明确说明缺少哪些信息。
每个结论尽量引用具体 noteId 或评论。
输出必须是严格 JSON，不要 Markdown，不要输出 JSON 之外的解释。

${modeDescription}

回答时优先使用 boardContext 中的意图和风格偏好。`;
}

async function callDeepSeek(payload: WhiteboardGenerateRequest, env: EnvMap): Promise<WhiteboardResponse> {
  const apiKey = env.DEEPSEEK_API_KEY;

  if (!apiKey) {
    throw new Error('Missing DEEPSEEK_API_KEY');
  }

  const response = await fetch(`${env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com'}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: env.DEEPSEEK_MODEL || 'deepseek-v4-flash',
      response_format: { type: 'json_object' },
      max_tokens: 2200,
      stream: false,
      thinking: { type: 'disabled' },
      messages: [
        {
          role: 'system',
          content: createPrompt(payload),
        },
        {
          role: 'user',
          content: JSON.stringify(payload),
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`DeepSeek request failed: ${response.status} ${errorText}`);
  }

  const completion = (await response.json()) as {
    choices?: Array<{
      message?: {
        content?: string;
      };
    }>;
  };

  const content = completion.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error('DeepSeek returned empty content');
  }

  return normalizeWhiteboardResponse(payload, JSON.parse(cleanJsonText(content)));
}

function markAsMock(response: WhiteboardResponse): WhiteboardResponse {
  if (response.type === 'create_itinerary') {
    return {
      ...response,
      tags: ['Mock模式', ...response.tags],
      mainAnswer: {
        ...response.mainAnswer,
        title: response.mainAnswer.title.startsWith('[Mock]') ? response.mainAnswer.title : `[Mock] ${response.mainAnswer.title}`,
      },
      itinerary: {
        ...response.itinerary,
        title: response.itinerary.title.startsWith('[Mock]') ? response.itinerary.title : `[Mock] ${response.itinerary.title}`,
      },
    };
  }

  if (response.type === 'create_checklist') {
    return {
      ...response,
      tags: ['Mock模式', ...response.tags],
      mainAnswer: {
        ...response.mainAnswer,
        title: response.mainAnswer.title.startsWith('[Mock]') ? response.mainAnswer.title : `[Mock] ${response.mainAnswer.title}`,
      },
      checklist: {
        ...response.checklist,
        title: response.checklist.title.startsWith('[Mock]') ? response.checklist.title : `[Mock] ${response.checklist.title}`,
      },
    };
  }

  return {
    ...response,
    tags: ['Mock模式', ...response.tags],
    mainAnswer: {
      ...response.mainAnswer,
      title: response.mainAnswer.title.startsWith('[Mock]') ? response.mainAnswer.title : `[Mock] ${response.mainAnswer.title}`,
    },
  };
}

export async function handleAiGenerateRequest(
  request: IncomingMessage,
  response: ServerResponse,
  env: EnvMap,
) {
  if (request.method !== 'POST') {
    sendJson(response, 405, { error: 'Method not allowed' });
    return;
  }

  try {
    const payload = await readJsonBody<WhiteboardGenerateRequest>(request);

    try {
      if (payload.runtimeMode === 'mock') {
        sendJson(response, 200, markAsMock(createMockWhiteboardResponse(payload)));
        return;
      }

      const aiResponse = await callDeepSeek(payload, env);
      sendJson(response, 200, aiResponse);
    } catch {
      sendJson(response, 200, markAsMock(createMockWhiteboardResponse(payload)));
    }
  } catch {
    sendJson(response, 400, { error: 'Invalid JSON body' });
  }
}
