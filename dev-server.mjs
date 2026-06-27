// 로컬 개발용 API 서버. `npm run dev`가 Vite와 함께 실행합니다(포트 8787).
// 운영(Vercel)에서는 api/chat.js가 동일한 handleChat을 사용합니다.
import http from 'node:http';
import fs from 'node:fs';
import { handleChat } from './api/_chat-core.mjs';

// .env 간단 로더(dotenv 의존성 없이).
try {
  const env = fs.readFileSync(new URL('./.env', import.meta.url), 'utf8');
  for (const line of env.split('\n')) {
    const m = line.match(/^\s*([\w.]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  }
} catch {
  /* .env 없으면 무시 */
}

const PORT = process.env.PORT || 8787;

http
  .createServer((req, res) => {
    if (req.method === 'POST' && req.url === '/api/chat') {
      let raw = '';
      req.on('data', (c) => (raw += c));
      req.on('end', async () => {
        let payload = {};
        try {
          payload = JSON.parse(raw || '{}');
        } catch {
          /* noop */
        }
        const { status, body } = await handleChat(payload);
        res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(body));
      });
      return;
    }
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ error: 'not found' }));
  })
  .listen(PORT, () => {
    const hasKey = !!process.env.ANTHROPIC_API_KEY;
    console.log(`[dev-api] http://localhost:${PORT}  (ANTHROPIC_API_KEY: ${hasKey ? 'OK' : '없음 — .env 확인'})`);
  });
