# 소크라테스 사고 동반자 (Socratic Thinking Agent)

답을 주지 않고 **되묻는** 철학적 사고 동반자. 소크라테스식 질문과 헤겔 변증법(正·反·合)으로
사용자가 **스스로의 종합 결론**에 이르도록 돕고, 마지막에 **에세이형 성찰문**과 **형식보고서**
두 편을 생성한다. 설치형 PWA라 휴대폰 홈 화면에 추가해 어디서든 쓸 수 있다.

---

## 빠른 시작

```bash
# 1) 의존성 설치
npm install

# 2) 환경변수 설정
cp .env.example .env
#   .env 를 열어 ANTHROPIC_API_KEY 를 채운다 (서버에서만 사용됨)

# 3) 개발 서버 실행 (프론트 + API 프록시 동시 실행)
npm run dev
#   → http://localhost:5173
```

> API 키는 **서버(프록시)에서만** 쓰인다. 프론트엔드 코드나 깃 저장소에 절대 넣지 말 것.
> `.env` 는 `.gitignore` 에 포함되어 있다.

---

## 빌드 & 배포 (Vercel 권장)

```bash
npm run build      # dist/ 생성
```

Vercel에 올리면 `api/chat.js` 가 서버리스 함수로 자동 배포된다. 별도 설정은 필요 없다.

1. 이 폴더를 깃 저장소로 push
2. Vercel에서 Import → 프레임워크 자동 감지(Vite)
3. Project Settings → Environment Variables 에 `ANTHROPIC_API_KEY` 추가
4. Deploy

배포 후 휴대폰 브라우저에서 열고 **홈 화면에 추가**하면 전체화면 앱처럼 동작한다.
(Cloudflare Pages로도 가능 — 그 경우 `api/`를 Pages Functions 형태로 옮기면 된다.)

---

## 모델 선택

헤더의 셀렉터로 **대화 중 언제든** 모델을 전환할 수 있다(다음 턴부터 적용).

| 모델 | 입력/출력(100만 토큰) | 쓰임 |
| --- | --- | --- |
| Haiku 4.5 | $1 / $5 | 가벼운 탐문 턴 — 빠르고 저렴 |
| Sonnet 4.6 | $3 / $15 | 기본값 — 균형 |
| Opus 4.8 | $5 / $25 | 깊은 변증법·종합 |

허용 모델은 `api/_chat-core.mjs` 의 `ALLOWED_MODELS` 에서 관리한다.

### 비용을 잡는 두 레버 (이미 반영됨)
- **프롬프트 캐싱**: system 프롬프트와 업로드 자료 블록에 `cache_control` 적용 → 반복 호출 시 입력 비용 약 90% 절감. 큰 파일을 매 턴 들고 가도 저렴.
- **모델 계층화**: 질문 턴은 Haiku, 마지막 종합은 Sonnet/Opus로 바꿔 쓰면 세션당 수십 센트 수준.

대략적인 비용: 텍스트 대화 한 세션 약 $0.3–0.5(Sonnet+캐싱), 계층화하면 $0.15–0.3.

---

## 자료 업로드

`＋` 버튼으로 자료를 올리면 에이전트가 읽고 근거로 삼아 대화를 잇는다.

| 형식 | 처리 |
| --- | --- |
| txt·md·csv·json·코드 등 | 브라우저에서 텍스트로 읽어 전달 |
| PDF·이미지(png/jpg…) | base64로 모델에 네이티브 전달(직접 "본다") |
| docx | mammoth로 텍스트 추출 |
| xlsx/xls | SheetJS로 CSV 변환 |

(docx·xlsx 라이브러리는 해당 파일을 올릴 때만 동적 로드되어 초기 용량을 늘리지 않는다.)

---

## 사유의 5단계

`목적 → 정의 → 관점 → 정·반·합 → 종합`. 헤더의 **단계 스레드**를 탭해 자유롭게 오갈 수 있다.
각 단계의 행동 지침은 `prompts/stage_*.md` 에, 공통 인격은 `prompts/system_base.md` 에 있다.
마지막 단계에서 **3중 검토(초안 → 자기비평 → 확정)**를 거쳐 두 문서를 만든다.

---

## 구조

```
socratic-thinking-agent/
├── index.html
├── vite.config.js / tailwind.config.js / postcss.config.js
├── dev-server.mjs            # 로컬 개발용 API 프록시
├── api/
│   ├── _chat-core.mjs        # 공통 프록시 로직(키 주입·모델 허용·캐싱)
│   └── chat.js               # Vercel 서버리스 함수
├── prompts/                  # 에이전트의 '두뇌' (md, 자유 수정)
│   ├── system_base.md
│   └── stage_1_purpose.md … stage_5_output.md
└── src/
    ├── App.jsx               # 상태·세션·오케스트레이션
    ├── agent.js              # 턴 호출 + 3중 검토
    ├── prompts.js            # 프롬프트 로더 + 단계 정의
    ├── lib/fileExtract.js    # 업로드 → content 블록
    └── components/           # ModelPicker · StageThread · Message · Composer · OutputPanel
```

자세한 개발 지침은 `CLAUDE.md` 참고.
