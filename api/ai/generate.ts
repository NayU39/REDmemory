import type { IncomingMessage, ServerResponse } from 'node:http';
import { handleAiGenerateRequest } from '../../server/aiWhiteboard.js';

function pickEnv() {
  const env: Record<string, string> = {};

  for (const key of ['DEEPSEEK_API_KEY', 'DEEPSEEK_MODEL', 'DEEPSEEK_BASE_URL']) {
    const value = process.env[key];

    if (value) {
      env[key] = value;
    }
  }

  return env;
}

export default async function handler(request: IncomingMessage, response: ServerResponse) {
  await handleAiGenerateRequest(request, response, pickEnv());
}
