import { useEffect, useMemo, useRef, useState } from 'react';
import { STAGES } from './prompts.js';
import { sendTurn, generateOutputs } from './agent.js';
import { extractFile } from './lib/fileExtract.js';
import ModelPicker from './components/ModelPicker.jsx';
import StageThread from './components/StageThread.jsx';
import Message from './components/Message.jsx';
import Composer from './components/Composer.jsx';
import OutputPanel from './components/OutputPanel.jsx';

const STORE_KEY = 'sta:v1';
const DEFAULT_MODEL = 'claude-sonnet-4-6';

function loadSession() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function App() {
  const saved = useMemo(loadSession, []);
  const [model, setModel] = useState(saved?.model || DEFAULT_MODEL);
  const [stageIndex, setStageIndex] = useState(saved?.stageIndex ?? 0);
  const [messages, setMessages] = useState(saved?.messages || []);
  const [attachments, setAttachments] = useState([]); // 메모리에만 유지(용량이 큼)
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [outputs, setOutputs] = useState(null);

  const endRef = useRef(null);
  const stage = STAGES[stageIndex];

  // 세션 저장(첨부 제외).
  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ model, stageIndex, messages }));
    } catch {
      /* 저장 실패는 무시 */
    }
  }, [model, stageIndex, messages]);

  // 새 메시지마다 하단으로.
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, busy]);

  async function handleSend(text) {
    setError('');
    const next = [...messages, { role: 'user', text }];
    setMessages(next);
    setBusy(true);
    try {
      const { text: reply, advance } = await sendTurn({ model, stage: stage.id, messages: next, attachments });
      setMessages((m) => [...m, { role: 'assistant', text: reply || '…' }]);
      if (advance) setStageIndex((i) => Math.min(i + 1, STAGES.length - 1));

    } catch (e) {
      setError(e.message || '응답을 받지 못했습니다.');
    } finally {
      setBusy(false);
    }
  }

  async function handleAttach(files) {
    setError('');
    for (const file of files) {
      try {
        const item = await extractFile(file);
        setAttachments((a) => [...a, item]);
      } catch (e) {
        setError(`${file.name}: ${e.message}`);
      }
    }
  }

  function removeAttach(i) {
    setAttachments((a) => a.filter((_, idx) => idx !== i));
  }

  function jumpStage(i) {
    setStageIndex(i);
  }

  async function handleGenerate() {
    if (messages.length < 2) {
      setError('먼저 대화를 조금 더 나눈 뒤 종합해 주세요.');
      return;
    }
    setError('');
    setBusy(true);
    setStatus('초안 작성 중…');
    try {
      const result = await generateOutputs({ model, messages, onProgress: setStatus });
      setOutputs(result);
    } catch (e) {
      setError(e.message || '결과물 생성에 실패했습니다.');
    } finally {
      setBusy(false);
      setStatus('');
    }
  }

  function newSession() {
    if (messages.length && !confirm('지금까지의 사유를 지우고 새로 시작할까요?')) return;
    setMessages([]);
    setAttachments([]);
    setStageIndex(0);
    setOutputs(null);
    setError('');
    try {
      localStorage.removeItem(STORE_KEY);
    } catch {
      /* noop */
    }
  }

  const isSynthesis = stageIndex === STAGES.length - 1;

  return (
    <div className="dvh flex flex-col bg-ink text-text font-sans">
      <header className="sticky top-0 z-20 bg-ink/85 backdrop-blur border-b border-line">
        <div className="max-w-3xl mx-auto px-4 pt-3 pb-2 flex items-center gap-3">
          <h1 className="font-serif text-lg tracking-tight whitespace-nowrap">
            소크라테스{' '}
            <span className="text-muted font-sans text-[13px] align-middle">사고 동반자</span>
          </h1>
          <div className="ml-auto flex items-center gap-2">
            <ModelPicker value={model} onChange={setModel} />
            <button
              onClick={newSession}
              className="text-faint hover:text-text text-[13px] px-1.5 whitespace-nowrap"
              title="새 사유 시작"
            >
              새로
            </button>
          </div>
        </div>
        <div className="max-w-3xl mx-auto px-4 pb-2.5">
          <StageThread stageIndex={stageIndex} onJump={jumpStage} />
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
          {messages.length === 0 && <Intro stage={stage} />}

          {messages.map((m, i) => (
            <Message key={i} role={m.role} text={m.text} />
          ))}

          {busy && !outputs && (
            <div className="flex justify-start">
              <div className="bg-surface border border-line/60 rounded-2xl rounded-bl-md px-4 py-3 text-muted font-serif italic text-sm">
                {status || '생각하는 중'}
                <span className="dot">·</span>
                <span className="dot">·</span>
                <span className="dot">·</span>
              </div>
            </div>
          )}

          {error && (
            <div className="text-sm text-antithesis bg-antithesis/10 border border-antithesis/30 rounded-xl px-4 py-2.5">
              {error}
            </div>
          )}

          <div ref={endRef} />
        </div>
      </main>

      {isSynthesis && (
        <div className="max-w-3xl mx-auto w-full px-4 pb-2">
          <button
            onClick={handleGenerate}
            disabled={busy}
            className="w-full h-11 rounded-xl bg-synth/90 text-ink font-semibold hover:brightness-110 transition disabled:opacity-50"
          >
            {busy ? status || '생성 중…' : '두 편의 글로 남기기 (성찰문 · 보고서)'}
          </button>
          <p className="text-center text-[11px] text-faint mt-1.5">3중 검토(초안 → 자기비평 → 확정)를 거칩니다</p>
        </div>
      )}

      <div className="max-w-3xl mx-auto w-full">
        <Composer
          onSend={handleSend}
          onAttach={handleAttach}
          attachments={attachments}
          onRemoveAttach={removeAttach}
          busy={busy}
          placeholder={`${stage.ko} — ${stage.hint}`}
        />
      </div>

      {outputs && (
        <OutputPanel
          outputs={outputs}
          onClose={() => setOutputs(null)}
          onRegenerate={handleGenerate}
          busy={busy}
        />
      )}
    </div>
  );
}

function Intro({ stage }) {
  return (
    <div className="text-center py-10 px-2">
      <div className="mx-auto mb-5 h-12 w-12 rounded-full border border-line grid place-items-center">
        <span className="font-serif text-synth text-xl">合</span>
      </div>
      <h2 className="font-serif text-xl text-text mb-2">스스로 답에 이르는 대화</h2>
      <p className="text-muted text-sm leading-relaxed max-w-md mx-auto">
        나는 답을 주지 않습니다. 되묻는 질문과 정·반·합으로, 당신이 당신의 결론에 이르도록 함께
        걷습니다. 자료를 올리면 그것을 근거 삼아 대화를 이어갈 수 있어요.
      </p>
      <p className="text-faint text-[13px] mt-5">
        지금 단계 · <span className="text-thesis">{stage.ko}</span> — {stage.hint}
      </p>
      <p className="text-faint text-[13px] mt-1">무엇을 사유해 볼까요? 아래에 첫 물음을 적어 보세요.</p>
    </div>
  );
}
