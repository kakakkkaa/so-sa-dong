// 프롬프트 .md 파일을 문자열로 불러온다. 프롬프트는 /prompts 폴더에서 자유롭게 수정 가능.
import systemBase from '../prompts/system_base.md?raw';
import s1 from '../prompts/stage_1_purpose.md?raw';
import s2 from '../prompts/stage_2_definition.md?raw';
import s3 from '../prompts/stage_3_perspectives.md?raw';
import s4 from '../prompts/stage_4_dialectic.md?raw';
import s5 from '../prompts/stage_5_output.md?raw';

export const SYSTEM_BASE = systemBase;

export const STAGE_PROMPTS = {
  purpose: s1,
  definition: s2,
  perspectives: s3,
  dialectic: s4,
  synthesis: s5,
};

export const STAGES = [
  { id: 'purpose', ko: '목적', hint: '무엇을, 왜 지금 사유하려 하나' },
  { id: 'definition', ko: '정의', hint: '핵심 단어를 정확히' },
  { id: 'perspectives', ko: '관점', hint: '대립하는 입장을 강하게' },
  { id: 'dialectic', ko: '정·반·합', hint: '모순에서 합을 빚다' },
  { id: 'synthesis', ko: '종합', hint: '두 편의 글로 남기다' },
];
