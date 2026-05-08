import type { WhiteboardGenerateRequest, WhiteboardResponse } from '../types/whiteboard';

export async function generateWhiteboardResponse(
  payload: WhiteboardGenerateRequest,
): Promise<WhiteboardResponse> {
  const response = await fetch('/api/ai/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`AI request failed with ${response.status}`);
  }

  return (await response.json()) as WhiteboardResponse;
}
