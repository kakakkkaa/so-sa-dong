// 공통 프록시 로직 — Vercel 함수(api/chat.js)와 로컬 개발 서버(dev-server.mjs)가 함께 사용.
// 핵심 역할: ① API 키를 서버에서만 주입 ② 허용 모델만 통과 ③ system 블록에 프롬프트 캐싱 적용.

// 사용자가 헤더에서 선택할 수 있는 모델(그때그때 전환 가능). 그 외 모델은 거부.
const ALLOWED_MODELS = new Set([
  'claude-haiku-4-5-20251001', // Haiku 4.5 — 빠르고 저렴
  'claude-sonnet-4-6', // Sonnet 4.6 — 균형
  'claude-opus-4-8', // Opus 4.8 — 가장 깊이
]);

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';
const ANTHROPIC_VERSION = '2023-06-01';

export async function handleChat(payload) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    return {
      status: 500,
      body: { error: '서버에 ANTHROPIC_API_KEY가 설정되어 있지 않습니다. .env를 확인하세요.' },
    };
  }

  const { model, system, messages, max_tokens } = payload || {};

  if (!ALLOWED_MODELS.has(model)) {
    return { status: 400, body: { error: `허용되지 않은 모델입니다: ${model ?? '(없음)'}` } };
  }
  if (!Array.isArray(messages) || messages.length === 0) {
    return { status: 400, body: { error: 'messages가 비어 있습니다.' } };
  }

  // system을 캐시 가능한 블록으로 감싼다(반복 호출 시 입력 비용 90% 절감).
  const systemBlocks =
    typeof system === 'string'
      ? [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }]
      : system;

  const body = {
    model,
    max_tokens: clamp(max_tokens ?? 1024, 256, 8192),
    system: systemBlocks,
    messages,
  };

  let res;
  try {
    res = await fetch(ANTHROPIC_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': key,
        'anthropic-version': ANTHROPIC_VERSION,
      },
      body: JSON.stringify(body),
    });
  } catch (e) {
    return { status: 502, body: { error: `Anthropic API에 연결하지 못했습니다: ${e.message}` } };
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      status: res.status,
      body: { error: data?.error?.message || 'Anthropic API 호출에 실패했습니다.' },
    };
  }
  return { status: 200, body: data };
}

function clamp(n, lo, hi) {
  n = Number(n) || lo;
  return Math.min(Math.max(n, lo), hi);
}
