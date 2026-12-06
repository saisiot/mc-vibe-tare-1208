// 나의 가계부 — 합류용 세트 B2-7 (서버 승인 뒤 코멘트 열림)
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
  // 6단계부터: 토스페이먼츠 결제위젯(주문서형, v2). 카드 정보는 내 앱이 만지지 않는다.
  // 문서용 위젯 키(test_gck_docs_)는 결제위젯에서만 된다 — 결제창 방식(toss.payment)은 NOT_SUPPORTED_WIDGET_KEY로 거절됨(11/11 확인).
  let widgets = null;
  $('pay').onclick = async () => {
    if (!window.TOSS_CLIENT_KEY) { alert('config.js에 토스 문서용 테스트 클라이언트 키를 넣어 주세요.'); return; }
    try {
      if (!widgets) {
        // 첫 클릭: 결제수단·약관 화면을 그린다
        widgets = TossPayments(window.TOSS_CLIENT_KEY).widgets({ customerKey: TossPayments.ANONYMOUS });
        await widgets.setAmount({ currency: 'KRW', value: 1000 });
        await Promise.all([
          widgets.renderPaymentMethods({ selector: '#payment-method', variantKey: 'DEFAULT' }),
          widgets.renderAgreement({ selector: '#agreement', variantKey: 'AGREEMENT' }),
        ]);
        $('pay').textContent = '결제하기 (1,000원)';
        return;
      }
      // 두 번째 클릭: 고른 결제수단으로 결제 요청
      await widgets.requestPayment({
        orderId: 'order-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8),
        orderName: 'AI 코멘트 열기',
        successUrl: location.origin + '/success',
        failUrl: location.origin + '/fail',
      });
    } catch (err) {
      alert('결제 오류: ' + (err.code ? err.code + ' ' : '') + err.message);
    }
  };

  // 7단계: 서버 승인이 끝난 브라우저에만 코멘트 버튼을 연다(success.html이 표시를 남긴다).
  // (심화) 이 표시는 브라우저 안에만 있어서, 진짜 서비스라면 서버가 결제 기록을 확인해야 한다.
  const paid = localStorage.getItem('paid_ai_comment') === 'yes';
  $('comment').disabled = !paid;
  $('lock-msg').textContent = paid ? '결제가 확인되어 코멘트 버튼이 열렸습니다.' : '결제를 마치면 코멘트 버튼이 열립니다.';
}
