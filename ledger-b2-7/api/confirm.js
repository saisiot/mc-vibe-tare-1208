// Vercel 서버 함수 — 토스 결제 승인. 시크릿 키는 환경변수 TOSS_SECRET_KEY에서만 읽는다.
// 돌아온 금액이 주문 금액(1,000원)과 다르면 승인하지 않는다 — 화면에서 온 값은 바뀔 수 있다.
const ORDER_AMOUNT = 1000;
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST만 받습니다' });
  const secret = process.env.TOSS_SECRET_KEY;
  if (!secret) return res.status(500).json({ error: 'TOSS_SECRET_KEY 환경변수가 없습니다. Vercel에 넣은 뒤 다시 배포하세요.' });
  const { paymentKey, orderId, amount } = req.body || {};
  if (!paymentKey || !orderId) return res.status(400).json({ error: '결제 정보가 빠졌습니다.' });
  if (Number(amount) !== ORDER_AMOUNT) return res.status(400).json({ error: `금액이 주문(${ORDER_AMOUNT}원)과 다릅니다. 승인하지 않았습니다.` });
  const r = await fetch('https://api.tosspayments.com/v1/payments/confirm', {
    method: 'POST',
    headers: {
      Authorization: 'Basic ' + Buffer.from(secret + ':').toString('base64'),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ paymentKey, orderId, amount: ORDER_AMOUNT }),
  });
  const j = await r.json();
  if (!r.ok) return res.status(r.status).json({ error: (j.code ? j.code + ' ' : '') + (j.message || '승인 실패') });
  return res.status(200).json({ ok: true, orderId: j.orderId, totalAmount: j.totalAmount, method: j.method });
}
