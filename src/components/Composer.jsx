// 입력창: 자동 높이 조절, Enter 전송(Shift+Enter 줄바꿈), 파일 첨부 + 첨부 칩.
import { useRef, useState } from 'react';

const KIND_LABEL = { text: 'TXT', pdf: 'PDF', image: 'IMG', docx: 'DOC', xlsx: 'XLS' };

export default function Composer({
  onSend,
  onAttach,
  attachments,
  onRemoveAttach,
  busy,
  placeholder,
}) {
  const [text, setText] = useState('');
  const fileRef = useRef(null);
  const taRef = useRef(null);

  const submit = () => {
    const t = text.trim();
    if (!t || busy) return;
    setText('');
    if (taRef.current) taRef.current.style.height = 'auto';
    onSend(t);
  };

  const onKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const grow = (e) => {
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 200) + 'px';
    setText(el.value);
  };

  return (
    <div className="border-t border-line bg-ink/85 backdrop-blur px-3 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {attachments.map((a, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-1.5 text-xs bg-surface border border-line rounded-full pl-2 pr-1.5 py-1 text-muted max-w-[15rem]"
            >
              <span className="text-[9px] font-mono tracking-wide text-thesis/90">
                {KIND_LABEL[a.kind] || 'FILE'}
              </span>
              <span className="truncate">{a.name}</span>
              <button
                onClick={() => onRemoveAttach(i)}
                aria-label={`${a.name} 제거`}
                className="grid place-items-center h-4 w-4 rounded-full hover:bg-surface2 text-faint shrink-0"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
      <div className="flex items-end gap-2">
        <button
          onClick={() => fileRef.current?.click()}
          disabled={busy}
          aria-label="자료 첨부"
          title="자료 첨부 (txt·md·csv·json·pdf·docx·xlsx·이미지)"
          className="shrink-0 grid place-items-center h-10 w-10 rounded-xl border border-line text-muted hover:text-text hover:border-thesis/60 transition disabled:opacity-40 text-lg leading-none"
        >
          ＋
        </button>
        <input
          ref={fileRef}
          type="file"
          multiple
          hidden
          accept=".txt,.md,.markdown,.csv,.tsv,.json,.log,.html,.xml,.yaml,.yml,.pdf,.docx,.xlsx,.xls,.png,.jpg,.jpeg,.webp,.gif,.py,.js,.ts,.jsx,.tsx,.c,.cpp,.go,.rb,.rs,.css,.sql,.sh"
          onChange={(e) => {
            onAttach(Array.from(e.target.files || []));
            e.target.value = '';
          }}
        />
        <textarea
          ref={taRef}
          rows={1}
          value={text}
          onChange={grow}
          onKeyDown={onKey}
          placeholder={placeholder}
          disabled={busy}
          className="flex-1 resize-none bg-surface border border-line rounded-xl px-3.5 py-2.5 text-text placeholder:text-faint focus:outline-none focus:border-thesis/70 max-h-[200px] leading-relaxed"
        />
        <button
          onClick={submit}
          disabled={busy || !text.trim()}
          className="shrink-0 h-10 px-4 rounded-xl bg-thesis text-ink font-semibold disabled:opacity-40 hover:brightness-110 transition"
        >
          보내기
        </button>
      </div>
    </div>
  );
}
