// Vercel 서버 함수 — Gemini 키는 환경변수 GEMINI_API_KEY에서만 읽는다(화면 코드에 넣지 않는다).
// 모델 이름은 GEMINI_MODEL 환경변수로 바꿀 수 있다. 기본값 = AI Studio 모델 문서의 Stable 목록(2026-11-08 확인)에 있는 이름.
// 리허설에서 고정한다(script-d3 확인 필요). gemini-2.5 계열은 신규 사용자 API 제한이라 쓰지 않는다.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST만 받습니다' });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: 'GEMINI_API_KEY 환경변수가 없습니다. Vercel에 넣은 뒤 다시 배포하세요.' });
  const spend = Array.isArray(req.body && req.body.spend) ? req.body.spend.slice(0, 200) : [];
  if (!spend.length) return res.status(400).json({ error: '이번 달 지출 기록이 없습니다.' });
  const lines = spend.map((r) => `${r.date} ${String(r.item).slice(0, 50)} ${Number(r.amount)}원`).join('\n');
  const prompt = `다음은 한 사람의 이번 달 지출 목록이다. 한국어로 한 단락(4문장 이내) 코멘트를 써 줘. 합계와 가장 큰 항목을 짚고, 다음 달에 해 볼 일 하나를 제안해. 꾸짖지 말고 담백하게.\n\n${lines}`;
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
  });
  const j = await r.json();
  if (!r.ok) return res.status(502).json({ error: 'Gemini 오류: ' + ((j.error && j.error.message) || r.status) });
  const text = (((j.candidates || [])[0] || {}).content || {}).parts?.map((p) => p.text).join('') || '';
  return res.status(200).json({ comment: text.trim() || '(빈 응답)' });
}
