import type { IncomingMessage, ServerResponse } from 'node:http';
import { createMockWhiteboardResponse, normalizeWhiteboardResponse } from '../src/lib/whiteboardContract.js';
import type { WhiteboardGenerateRequest, WhiteboardResponse } from '../src/types/whiteboard.js';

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
      ? 'If mode="ask", return only the ask structure with: type, mainAnswer, tags, sources, cards. Do not return itinerary or checklist.'
      : payload.mode === 'create_checklist'
        ? 'If mode="create_checklist", return only the create_checklist structure with: type, mainAnswer, tags, sources, checklist. Do not return itinerary or cards. checklist must include title, summary, tags, sections. Each section must include title and items.'
        : 'If mode="create_itinerary", return only the create_itinerary structure with: type, mainAnswer, tags, sources, cards, itinerary. Do not return checklist. Return at least 2 cards, preferably route, insight, or warning. itinerary must include title and days. Each day must include day, title, theme, route, description, warnings, sourceIds, missingInfo.';

  return `You are an AI assistant for a Xiaohongshu-style saved-notes workspace.
You must answer using only the notes and boardContext provided by the user.
Do not invent stores, routes, restaurants, or source material that do not exist in the input.
If the available notes are insufficient, explicitly say what information is missing in the appropriate fields.
Output must be strict JSON only. Do not output Markdown. Do not output any explanation outside JSON.
Every response must match the requested mode exactly.
${modeDescription}
Prefer boardContext intent and stylePreference when shaping the answer.
When possible, link conclusions to note ids or source ids that exist in the input.`;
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
    } catch (error) {
      console.error('[aiWhiteboard] Falling back to mock response:', error);
      sendJson(response, 200, markAsMock(createMockWhiteboardResponse(payload)));
    }
  } catch {
    sendJson(response, 400, { error: 'Invalid JSON body' });
  }
}
