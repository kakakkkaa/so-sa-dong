// 업로드 파일 → Anthropic content 블록.
//  - 텍스트류/코드: 그대로 텍스트
//  - PDF·이미지: base64로 네이티브 전달(모델이 직접 "본다")
//  - docx: mammoth로 텍스트 추출 / xlsx: SheetJS로 CSV 변환 (필요할 때만 동적 import)

const TEXT_EXT = [
  'txt', 'md', 'markdown', 'csv', 'tsv', 'json', 'log', 'html', 'htm', 'xml',
  'yaml', 'yml', 'js', 'ts', 'jsx', 'tsx', 'py', 'java', 'c', 'cpp', 'go',
  'rb', 'rs', 'css', 'sql', 'sh',
];
const IMAGE_MIME = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  gif: 'image/gif',
};

function ext(name) {
  return (name.split('.').pop() || '').toLowerCase();
}
function readDataUrl(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = rej;
    r.readAsDataURL(file);
  });
}
function b64(dataUrl) {
  return String(dataUrl).split(',')[1];
}

export async function extractFile(file) {
  const e = ext(file.name);
  const name = file.name;

  if (TEXT_EXT.includes(e)) {
    const text = await file.text();
    return { name, kind: 'text', block: { type: 'text', text: `# 파일: ${name}\n\n${text}` } };
  }

  if (e === 'pdf') {
    const data = b64(await readDataUrl(file));
    return {
      name,
      kind: 'pdf',
      block: {
        type: 'document',
        source: { type: 'base64', media_type: 'application/pdf', data },
      },
    };
  }

  if (IMAGE_MIME[e]) {
    const data = b64(await readDataUrl(file));
    return {
      name,
      kind: 'image',
      block: { type: 'image', source: { type: 'base64', media_type: IMAGE_MIME[e], data } },
    };
  }

  if (e === 'docx') {
    const mod = await import('mammoth');
    const mammoth = mod.extractRawText ? mod : mod.default;
    const { value } = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    return { name, kind: 'docx', block: { type: 'text', text: `# 파일: ${name}\n\n${value}` } };
  }

  if (e === 'xlsx' || e === 'xls') {
    const mod = await import('xlsx');
    const XLSX = mod.read ? mod : mod.default;
    const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
    const parts = wb.SheetNames.map(
      (s) => `## 시트: ${s}\n${XLSX.utils.sheet_to_csv(wb.Sheets[s])}`
    );
    return {
      name,
      kind: 'xlsx',
      block: { type: 'text', text: `# 파일: ${name}\n\n${parts.join('\n\n')}` },
    };
  }

  throw new Error(`지원하지 않는 형식입니다: .${e}`);
}
