import { createMockWhiteboardResponse, normalizeWhiteboardResponse } from '../lib/whiteboardContract';
import type { WhiteboardGenerateRequest, WhiteboardResponse } from '../types/whiteboard';

export async function generateWhiteboardResponse(
  payload: WhiteboardGenerateRequest,
): Promise<WhiteboardResponse> {
  try {
    if (payload.runtimeMode === 'mock') {
      return createMockWhiteboardResponse(payload);
    }

    const response = await fetch('/api/ai/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      return createMockWhiteboardResponse({ ...payload, runtimeMode: 'mock' });
    }

    return normalizeWhiteboardResponse(payload, await response.json());
  } catch {
    return createMockWhiteboardResponse({ ...payload, runtimeMode: 'mock' });
  }
}
