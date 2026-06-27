// 헤더에 상시 노출되는 모델 셀렉터. 대화 중 언제든 전환 가능(다음 턴부터 적용).
const MODELS = [
  { id: 'claude-haiku-4-5-20251001', label: 'Haiku', sub: '빠르고 저렴', tier: '$' },
  { id: 'claude-sonnet-4-6', label: 'Sonnet', sub: '균형', tier: '$$' },
  { id: 'claude-opus-4-8', label: 'Opus', sub: '가장 깊이', tier: '$$$' },
];

export default function ModelPicker({ value, onChange }) {
  return (
    <div
      role="radiogroup"
      aria-label="모델 선택"
      className="flex items-center gap-0.5 rounded-full border border-line bg-surface/60 p-1"
    >
      {MODELS.map((m) => {
        const active = m.id === value;
        return (
          <button
            key={m.id}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(m.id)}
            title={m.sub}
            className={`px-2.5 sm:px-3 py-1.5 rounded-full text-[13px] leading-none transition ${
              active
                ? 'bg-thesis text-ink font-semibold'
                : 'text-muted hover:text-text'
            }`}
          >
            {m.label}
            <span className="ml-1 text-[10px] opacity-70 align-middle">{m.tier}</span>
          </button>
        );
      })}
    </div>
  );
}

export { MODELS };
