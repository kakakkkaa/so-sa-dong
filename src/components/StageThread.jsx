// 시그니처 요소: 사유가 지나는 5단계 '실(thread)'. 진행은 에이전트가 이끈다(표시 전용, 탭 불가).
import { STAGES } from '../prompts.js';

export default function StageThread({ stageIndex }) {
  return (
    <nav
      aria-label="사유 단계"
      className="flex items-center gap-0.5 overflow-x-auto no-scrollbar -mx-1 px-1"
    >
      {STAGES.map((s, i) => {
        const state = i < stageIndex ? 'done' : i === stageIndex ? 'current' : 'todo';
        return (
          <div key={s.id} className="flex items-center shrink-0">
            <div
              aria-current={state === 'current' ? 'step' : undefined}
              title={s.hint}
              className={`flex items-center gap-2 rounded-full pl-1.5 pr-3 py-1 text-[13px] select-none ${
                state === 'current' ? 'bg-surface2 text-text' : 'text-faint'
              }`}
            >
              <span
                className={`grid place-items-center h-5 w-5 rounded-full text-[11px] font-semibold ${
                  state === 'done'
                    ? 'bg-synth/25 text-synth'
                    : state === 'current'
                      ? 'bg-thesis text-ink'
                      : 'border border-line text-faint'
                }`}
              >
                {state === 'done' ? '✓' : i + 1}
              </span>
              <span className="whitespace-nowrap">{s.ko}</span>
            </div>
            {i < STAGES.length - 1 && (
              <span className="mx-0.5 h-px w-3 sm:w-4 bg-line shrink-0" aria-hidden />
            )}
          </div>
        );
      })}
    </nav>
  );
}
