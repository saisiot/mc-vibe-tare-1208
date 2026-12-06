// 나의 가계부 — 합류용 세트 B2-1 (가짜 데이터 화면(저장 없음))
// 화면 코드에는 비밀 키를 넣지 않는다. Supabase 주소·공개용 키만 config.js에 둔다.

const won = (n) => Number(n).toLocaleString('ko-KR') + '원';
const thisMonth = () => new Date().toISOString().slice(0, 7); // 'YYYY-MM'
const $ = (id) => document.getElementById(id);

// 1단계: 저장하는 곳이 없다. 아래 목록은 화면 안에만 있어서 새로고침하면 처음 다섯 줄로 돌아간다.
const m = thisMonth();
let rows = [
  { id: 1, date: m + '-01', kind: '수입', item: '월급', amount: 2500000 },
  { id: 2, date: m + '-02', kind: '지출', item: '점심', amount: 9000 },
  { id: 3, date: m + '-03', kind: '지출', item: '교통카드 충전', amount: 50000 },
  { id: 4, date: m + '-05', kind: '지출', item: '책', amount: 18000 },
  { id: 5, date: m + '-06', kind: '지출', item: '저녁 장보기', amount: 42000 },
];
let nextId = 6;

async function loadRows() { render(rows); }
async function addRow(r) { rows.push({ id: nextId++, ...r }); render(rows); }
async function deleteRow(id) { rows = rows.filter((r) => r.id !== id); render(rows); }


function render(list) {
  const tbody = $('list');
  tbody.innerHTML = '';
  for (const r of list) {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${r.date}</td><td>${r.kind}</td><td></td><td class="r">${won(r.amount)}</td><td><button class="del">삭제</button></td>`;
    tr.children[2].textContent = r.item; // 항목은 사람이 쓴 글이라 글자로만 넣는다
    tr.querySelector('.del').onclick = () => deleteRow(r.id);
    tbody.appendChild(tr);
  }
  const mine = list.filter((r) => String(r.date).startsWith(thisMonth()));
  const inc = mine.filter((r) => r.kind === '수입').reduce((a, r) => a + Number(r.amount), 0);
  const out = mine.filter((r) => r.kind === '지출').reduce((a, r) => a + Number(r.amount), 0);
  $('sum-in').textContent = won(inc);
  $('sum-out').textContent = won(out);
  $('sum-left').textContent = won(inc - out);
  if (!list.length) $('list-msg').textContent = $('list-msg').textContent || '아직 기록이 없습니다.';
}

$('f-date').value = new Date().toISOString().slice(0, 10);
$('entry-form').onsubmit = async (e) => {
  e.preventDefault();
  $('list-msg').textContent = '';
  await addRow({
    date: $('f-date').value,
    kind: $('f-kind').value,
    item: $('f-item').value.trim(),
    amount: Number($('f-amount').value),
  });
  $('f-item').value = '';
  $('f-amount').value = '';
};



loadRows();
