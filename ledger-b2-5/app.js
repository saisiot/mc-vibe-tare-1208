// 나의 가계부 — 합류용 세트 B2-5 (이번 달 코멘트(Gemini API, 서버 함수))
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
    if (error.code === '42501' && !window.__session) { $('list-msg').textContent = '로그인하면 내 기록이 보입니다.'; render([]); return; }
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

  // 3단계부터: 로그인. 로그인하면 위쪽에 이름(또는 이메일)과 로그아웃 버튼이 보인다.
  // 표의 user_id 칸은 Supabase가 auth.uid()로 채운다(schema-after-login.sql). 화면 코드는 보내지 않는다.
  async function showUser(session) {
    window.__session = session;
    const who = $('who');
    if (!session) {
      who.innerHTML = '';
      $('login').hidden = false;
      return;
    }
    const u = session.user;
    const name = (u.user_metadata && (u.user_metadata.full_name || u.user_metadata.name)) || u.email;
    who.innerHTML = '<span></span> <button id="logout" type="button">로그아웃</button>';
    who.querySelector('span').textContent = name;
    $('logout').onclick = async () => { await db.auth.signOut(); };
    $('login').hidden = true;
  }
  db.auth.onAuthStateChange((_event, session) => { showUser(session); $('list-msg').textContent = ''; loadRows(); });
  $('login-form').onsubmit = async (e) => {
    e.preventDefault();
    const { error } = await db.auth.signInWithPassword({ email: $('email').value, password: $('password').value });
    $('login-msg').textContent = error ? '로그인 실패: ' + error.message : '';
  };
  $('signup').onclick = async () => {
    const { error } = await db.auth.signUp({ email: $('email').value, password: $('password').value });
    $('login-msg').textContent = error ? '가입 실패: ' + error.message : '가입했습니다. 이제 로그인을 누르세요.';
  };
  $('google').onclick = async () => {
    const { error } = await db.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin } });
    if (error) $('login-msg').textContent = '구글 로그인 실패: ' + error.message;
  };

  // 5단계부터: AI 코멘트. 키는 서버 함수(api/comment.js)만 읽는다. 화면은 지출 목록만 보낸다.
  $('comment').onclick = async () => {
    const spend = rows.filter((r) => r.kind === '지출' && String(r.date).startsWith(thisMonth()))
                      .map((r) => ({ date: r.date, item: r.item, amount: r.amount }));
    $('comment-out').textContent = '코멘트를 만드는 중…';
    try {
      const res = await fetch('/api/comment', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ spend }),
      });
      const j = await res.json();
      $('comment-out').textContent = res.ok ? j.comment : '오류: ' + (j.error || res.status);
    } catch (err) {
      $('comment-out').textContent = '오류: ' + err.message + ' (배포 주소에서 눌러 보세요)';
    }
  };
}
