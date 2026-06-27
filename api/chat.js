// Vercel 배포용 서버리스 함수. 로컬 개발에서는 dev-server.mjs가 같은 로직을 처리합니다.
import { handleChat } from './_chat-core.mjs';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'POST 요청만 허용됩니다.' });
    return;
  }
  let payload = req.body;
  if (typeof payload === 'string') {
    try {
      payload = JSON.parse(payload);
    } catch {
      payload = {};
    }
  }
  const { status, body } = await handleChat(payload || {});
  res.status(status).json(body);
}
