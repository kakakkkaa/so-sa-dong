# CLAUDE.md

VS Code의 Claude Code 세션을 위한 안내. 이 프로젝트의 구조·관례·확장 지점을 정리한다.

## 프로젝트 한 줄 정의
답을 주지 않고 **되묻는** 사고 동반자 PWA. 소크라테스식 질문 + 헤겔 변증법(正·反·合)으로
사용자가 스스로 결론에 이르게 하고, 마지막에 성찰문·보고서 두 문서를 3중 검토로 생성한다.

## 스택
- 프론트: React 18 + Vite 5 + TailwindCSS 3 + vite-plugin-pwa
- 서버: Anthropic Messages API 프록시 — 로컬은 `dev-server.mjs`, 운영은 Vercel `api/chat.js`
- 두 서버는 `api/_chat-core.mjs` 의 `handleChat()` 을 **공유**한다(로직 단일 출처)

## 절대 지켜야 할 가드레일
- **API 키를 클라이언트로 보내지 말 것.** 키는 `process.env.ANTHROPIC_API_KEY` 로 서버에서만 주입한다.
  프론트는 항상 `/api/chat` 만 호출한다.
- 모델은 `_chat-core.mjs` 의 `ALLOWED_MODELS` 허용목록으로 통제한다. 새 모델 추가 시 여기에 등록.
- 에이전트 인격의 핵심: **답을 단정하지 않고 한 번에 한 질문**. 프롬프트 수정 시 이 원칙을 깨지 말 것.

## 디렉터리 지도
- `prompts/system_base.md` — 공통 인격(모든 단계에 주입)
- `prompts/stage_1..5_*.md` — 단계별 행동 지침. **여기를 고치면 에이전트 행동이 바뀐다.**
- `src/prompts.js` — 위 .md를 `?raw` 로 로드 + `STAGES` 배열(단계 메타) 정의
- `src/agent.js` — `sendTurn()`(턴) / `generateOutputs()`(종합 3중 검토). 첨부 캐싱·마커 분리 로직 포함
- `src/lib/fileExtract.js` — 업로드 → Anthropic content 블록(text/document/image)
- `src/App.jsx` — 상태·localStorage 세션·오케스트레이션의 중심
- `src/components/` — ModelPicker(모델 전환), StageThread(시그니처 단계 스레드), Message, Composer, OutputPanel

## 핵심 데이터 흐름
1. 사용자가 입력 → `App.handleSend` → `agent.sendTurn({model, stage, messages, attachments})`
2. `buildMessages` 가 첨부 블록을 첫 사용자 턴에 끼우고 마지막 블록에 `cache_control` 부여
3. system = `SYSTEM_BASE + 현재 단계 프롬프트`. `/api/chat` 로 POST
4. 종합 단계 버튼 → `generateOutputs` 가 PASS1(초안)→PASS2(자기비평)→PASS3(확정) 3회 호출
5. PASS3 출력을 `===ESSAY===` / `===REPORT===` 마커로 분리해 OutputPanel에 렌더

## 디자인 토큰 (tailwind.config.js)
- 배경 ink #1B1E26 / surface #232733 / line #343A47 / text #E8E4DA
- 변증법 색: thesis(正) #7BA0C9 · antithesis(反) #C68F63 · synth(合) #C9B27E
- 글꼴: 본문/UI = Pretendard(sans), 동반자 발화·문서 = Noto Serif KR(serif)
- 시그니처: 헤더의 5단계 '실(thread)' — 정·반·합을 색 노드로 표현

## 자주 하게 될 작업
- **단계 추가/수정**: `prompts/`에 .md 추가 → `src/prompts.js`의 `STAGE_PROMPTS`·`STAGES`에 등록
- **모델 추가**: `_chat-core.mjs`의 `ALLOWED_MODELS` + `components/ModelPicker.jsx`의 `MODELS`
- **첨부 형식 추가**: `src/lib/fileExtract.js`의 분기

## 확장 아이디어 (TODO)
- [ ] **스트리밍 응답**: 현재는 비스트리밍. 프록시에서 SSE 패스스루 + 클라이언트 점진 렌더로 체감 속도 개선.
- [ ] **PDF/DOCX 내보내기**: 지금은 .md 다운로드. 보고서를 docx/pdf로 내보내려면 서버 측 변환 추가.
- [ ] **세션 보관함**: 여러 사유 세션을 저장·열람(현재는 단일 세션 localStorage).
- [ ] **인증/사용량 제한**: 공개 배포 시 남용 방지를 위해 프록시 앞에 간단한 토큰·레이트리밋.
- [ ] **단계 자동 추천**: 모델이 "다음 단계로" 시점을 제안하면 UI에서 한 번에 이동.
- [ ] **스킬화**: 단계 지침을 `/socratic-question` `/map-perspectives` `/dialectic-synthesize` 같은
      명령형 스킬로 분리해 재사용성 강화(현재는 단계 프롬프트로 통합되어 있음).

## 로컬 실행 메모
- `npm run dev` 는 Vite(5173)와 `dev-server.mjs`(8787)를 동시에 띄우고, Vite가 `/api`를 8787로 프록시한다.
- 네트워크가 막힌 환경에서 `npm install` 이 안 되면, 의존성은 위 목록 기준으로 동일 버전대 설치.
- 폰트(Pretendard/Noto Serif KR)는 CDN에서 로드 — 오프라인일 때는 시스템 폰트로 폴백된다.
