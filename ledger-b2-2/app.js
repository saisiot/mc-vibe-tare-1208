// 나의 가계부 — 합류용 세트 B2-2 (Supabase 저장·삭제(로그인 전))
// 화면 코드에는 비밀 키를 넣지 않는다. Supabase 주소·공개용 키만 config.js에 둔다.

const won = (n) => Number(n).toLocaleString('ko-KR') + '원';
const thisMonth = () => new Date().toISOString().slice(0, 7); // 'YYYY-MM'
const $ = (id) => document.getElementById(id);


// 2단계부터: Supabase의 ledger 표에 저장한다.
if (!window.SUPABASE_URL || !window.SUPABASE_ANON_KEY) {
  $('list-msg').textContent = 'config.js에 내 Supabase 주소와 공개용 키를 먼저 넣어 주세요.';
  document.querySelectorAll('input, select, button').forEach((control) => { control.disabled = true; });
} else if (!window.supabase) {
  $('list-msg').textContent = 'Supabase 연결 도구를 불러오지 못했습니다. 인터넷 연결을 확인한 뒤 다시 열어 주세요.';
  document.querySelectorAll('input, select, button').forEach((control) => { control.disabled = true; });
} else {
  const db = supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
  let rows = [];

  async function loadRows() {
    const { data, error } = await db.from('ledger').select('*').order('date', { ascending: false });
    if (error) { showError(error); return; }
    rows = data;
    render(rows);
  }
  async function addRow(r) {
    const { error } = await db.from('ledger').insert(r);
    if (error) { showError(error); return; }
    await loadRows();
  }
  async function deleteRow(id) {
    const { error } = await db.from('ledger').delete().eq('id', id);
    if (error) { showError(error); return; }
    await loadRows();
  }
  function showError(error) {
    // 오류 전문을 그대로 보여 준다 — 이 글자를 클로드 코드에 붙여 넣으면 된다(42501이면 권한 문제).
    $('list-msg').textContent = '오류: ' + (error.code ? error.code + ' ' : '') + error.message;
  }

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
}
