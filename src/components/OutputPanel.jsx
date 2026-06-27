// 결과물 패널: 성찰문 / 보고서 탭, 복사·.md 내려받기·다시 검토.
import { useState } from 'react';
import { marked } from 'marked';

marked.setOptions({ breaks: true, gfm: true });

export default function OutputPanel({ outputs, onClose, onRegenerate, busy }) {
  const [tab, setTab] = useState('essay');
  const doc = tab === 'essay' ? outputs.essay : outputs.report;
  const label = tab === 'essay' ? '성찰문' : '보고서';

  const download = () => {
    const blob = new Blob([doc || ''], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${label}-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const copy = () => navigator.clipboard?.writeText(doc || '');

  return (
    <div
      className="fixed inset-0 z-30 bg-ink/70 backdrop-blur-sm flex items-stretch sm:items-center sm:justify-center sm:p-6"
      onClick={onClose}
    >
      <div
        className="bg-surface w-full sm:max-w-2xl sm:rounded-2xl border border-line flex flex-col max-h-full sm:max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-line">
          <div className="flex gap-1 rounded-full border border-line p-1">
            {[
              ['essay', '성찰문'],
              ['report', '보고서'],
            ].map(([id, t]) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`px-3.5 py-1.5 rounded-full text-sm ${
                  tab === id ? 'bg-thesis text-ink font-semibold' : 'text-muted hover:text-text'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <button onClick={onClose} className="text-faint hover:text-text px-2 text-sm">
            닫기
          </button>
        </header>

        <div className="overflow-y-auto px-5 sm:px-8 py-6">
          {doc ? (
            <article
              className="prose-doc font-serif"
              dangerouslySetInnerHTML={{ __html: marked.parse(doc) }}
            />
          ) : (
            <p className="text-muted text-sm">이 문서를 생성하지 못했습니다. 다시 검토를 눌러 보세요.</p>
          )}
        </div>

        <footer className="flex items-center gap-2 px-4 sm:px-5 py-3 border-t border-line">
          <button
            onClick={download}
            className="h-9 px-4 rounded-lg bg-thesis text-ink font-semibold text-sm hover:brightness-110"
          >
            .md 내려받기
          </button>
          <button
            onClick={copy}
            className="h-9 px-4 rounded-lg border border-line text-sm text-muted hover:text-text"
          >
            복사
          </button>
          <button
            onClick={onRegenerate}
            disabled={busy}
            className="h-9 px-4 rounded-lg border border-line text-sm text-muted hover:text-text disabled:opacity-40 ml-auto"
          >
            다시 검토
          </button>
        </footer>
      </div>
    </div>
  );
}
