// 대화 말풍선. 동반자(에이전트)는 명조 세리프로 — 사색하는 상대의 목소리. 사용자는 산세리프.
export default function Message({ role, text }) {
  const isUser = role === 'user';
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[88%] sm:max-w-[78%] px-4 py-3 rounded-2xl leading-relaxed whitespace-pre-wrap break-words ${
          isUser
            ? 'bg-thesis/15 text-text rounded-br-md'
            : 'bg-surface text-text/95 font-serif text-[1.04rem] leading-[1.75] rounded-bl-md border border-line/60'
        }`}
      >
        {text}
      </div>
    </div>
  );
}
