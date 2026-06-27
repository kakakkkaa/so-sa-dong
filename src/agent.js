// 대화 오케스트레이션: 턴별 호출 + 종합 단계의 3중 검토(초안→자기비평→확정).
import { SYSTEM_BASE, STAGE_PROMPTS } from './prompts.js';

const MAX_TOKENS = { turn: 1024, output: 4096, critique: 1200 };

// 앱 메시지 → Anthropic messages. 첨부 자료는 첫 사용자 턴에 끼워 넣고 마지막 블록을 캐싱한다.
function buildMessages(appMsgs, attachments) {
  const out = appMsgs.map((m) => ({
    role: m.role,
    content: [{ type: 'text', text: m.text }],
  }));

  const blocks = (attachments || []).map((a) => a.block).filter(Boolean);
  if (blocks.length && out.length) {
    const cached = blocks.map((b, i) =>
      i === blocks.length - 1 ? { ...b, cache_control: { type: 'ephemeral' } } : b
    );
    const idx = out.findIndex((m) => m.role === 'user');
    if (idx >= 0) {
      const header = {
        type: 'text',
        text: '[참고 자료] 아래 자료를 읽되 요약에 그치지 말고, 주장·전제·빈틈을 골라 대화의 재료로 삼아라.',
      };
      out[idx] = { role: 'user', content: [header, ...cached, ...out[idx].content] };
    }
  }
  return out;
}

function extractText(data) {
  return (data?.content || [])
    .filter((b) => b.type === 'text')
    .map((b) => b.text)
    .join('\n')
    .trim();
}

async function callApi(body) {
  const r = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data?.error || `요청 실패 (${r.status})`);
  return data;
}

const ADVANCE_TOKEN = '<<NEXT>>';

// 종합 단계의 '대화' 턴용. 실제 산출물은 '종합' 버튼이 generateOutputs로 만든다.
const SYNTHESIS_CHAT = `사용자는 지금 마지막 **종합** 단계에 있다.
- 새 산출물(에세이/보고서)을 직접 쓰지 마라. 그것은 화면의 '종합' 버튼이 코드로 처리한다.
- 대신 사용자가 자신의 합(合)을 한두 문장으로 스스로 말해 보도록 돕거나, 미진하면 어느 단계로 돌아가 더 다질지 짧게 묻는다.
- 준비가 되었으면 "아래 종합 버튼을 누르면 두 편의 글을 만든다"고 가볍게 일러준다.`;

// 한 번의 소크라테스식 턴. 단계 진행 신호(<<NEXT>>)를 감지해 분리한다.
export async function sendTurn({ model, stage, messages, attachments }) {
  const stagePrompt = stage === 'synthesis' ? SYNTHESIS_CHAT : STAGE_PROMPTS[stage] || '';
  const system = `${SYSTEM_BASE}\n\n---\n\n${stagePrompt}`;
  const data = await callApi({
    model,
    system,
    max_tokens: MAX_TOKENS.turn,
    messages: buildMessages(messages, attachments),
  });
  const raw = extractText(data);
  const advance = raw.includes(ADVANCE_TOKEN);
  const text = raw.split(ADVANCE_TOKEN).join('').replace(/\n{3,}/g, '\n\n').trim();
  return { text, advance };
}

function transcript(messages) {
  return messages
    .map((m) => `${m.role === 'user' ? '사용자' : '동반자'}: ${m.text}`)
    .join('\n\n');
}

function splitDocs(text) {
  const E = '===ESSAY===';
  const R = '===REPORT===';
  const e = text.indexOf(E);
  const r = text.indexOf(R);
  if (e === -1 || r === -1) return { essay: text.trim(), report: '' };
  return {
    essay: text.slice(e + E.length, r).trim(),
    report: text.slice(r + R.length).trim(),
  };
}

// 종합 단계: 3중 검토로 두 산출물을 만든다.
export async function generateOutputs({ model, messages, onProgress }) {
  const system = `${SYSTEM_BASE}\n\n---\n\n${STAGE_PROMPTS.synthesis}`;
  const t = transcript(messages);

  onProgress?.('초안 작성 중…');
  const p1 = extractText(
    await callApi({
      model,
      system,
      max_tokens: MAX_TOKENS.output,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: `다음은 전체 대화록이다.\n\n${t}\n\n[PASS 1] 지침에 따라 두 산출물의 초안을 작성하라.`,
            },
          ],
        },
      ],
    })
  );

  onProgress?.('자기비평 검토 중…');
  const p2 = extractText(
    await callApi({
      model,
      system,
      max_tokens: MAX_TOKENS.critique,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: `전체 대화록:\n\n${t}\n\n초안:\n\n${p1}\n\n[PASS 2] 초안을 냉정히 점검하고 고칠 점만 목록으로 적어라. 새 내용을 더하지 마라.`,
            },
          ],
        },
      ],
    })
  );

  onProgress?.('최종본 확정 중…');
  const p3 = extractText(
    await callApi({
      model,
      system,
      max_tokens: MAX_TOKENS.output,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: `전체 대화록:\n\n${t}\n\n초안:\n\n${p1}\n\n검토 의견:\n\n${p2}\n\n[PASS 3] 검토를 반영해 두 산출물의 최종본을 내라. 마커(===ESSAY=== / ===REPORT===)를 정확히 지켜라.`,
            },
          ],
        },
      ],
    })
  );

  return { ...splitDocs(p3), critique: p2 };
}
