import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { handleAiGenerateRequest } from './server/aiWhiteboard';

function aiGeneratePlugin(mode: string): Plugin {
  const env = loadEnv(mode, process.cwd(), '');

  const attachRoute = (middlewares: {
    use: (path: string, handler: (request: Parameters<typeof handleAiGenerateRequest>[0], response: Parameters<typeof handleAiGenerateRequest>[1]) => void) => void;
  }) => {
    middlewares.use('/api/ai/generate', (request, response) => {
      void handleAiGenerateRequest(request, response, env);
    });
  };

  return {
    name: 'ai-generate-route',
    configureServer(server) {
      attachRoute(server.middlewares);
    },
    configurePreviewServer(server) {
      attachRoute(server.middlewares);
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), aiGeneratePlugin(mode)],
}));
