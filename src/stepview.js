// =====================================================================
//  🧪 단계별 학습 미리보기 (교사용)
//  주제마다 풀이 보기 · 한 칸 문제(모든 칸) · 같이 풀어요(모든 단계)를 한 화면에서 바로 봐요.
//  여는 법: 설정 → 🧪 단계별 학습 미리보기, 또는 주소 끝에 #steps
// =====================================================================
function stepView(){
  const old = document.getElementById('stepview'); if(old) old.remove();
  const topics = [];
  Object.entries(TOPICS).forEach(([z, list]) => list.forEach(t => { if(WORK.has(t.id)) topics.push(Object.assign({zone: +z}, t)); }));
  const el = document.createElement('div'); el.id = 'stepview';
  el.innerHTML = `<div class="sv-head"><b>🧪 단계별 학습 미리보기</b><span>주제를 고르면 풀이·한 칸 문제·같이 풀어요를 한 번에 보여 줘요. 숫자는 매번 새로 만들어요.</span><button class="mbtn sub" id="sv-x">✕ 닫기</button></div>
    <div class="sv-body"><div class="sv-list">${[1,2,3,4].map(z => `<div class="sv-z">${ZONES[z].e} ${ZONES[z].name}</div>` +
      topics.filter(t => t.zone === z).map(t => `<button class="sv-t" data-id="${t.id}">${t.n}<small>${t.g}</small></button>`).join('')).join('')}</div>
    <div class="sv-main" id="sv-main"><div class="sv-empty">← 왼쪽에서 주제를 골라요</div></div></div>`;
  document.body.appendChild(el);
  el.querySelector('#sv-x').onclick = () => { el.remove(); if(location.hash === '#steps') history.replaceState(null, '', location.pathname + location.search); };
  const main = el.querySelector('#sv-main');
  const show = (t, p) => {
    const T = WORK.T[t.id], G = WORK.G[t.id];
    for(let n = 0; !p && n < 40; n++) p = T.make();
    if(!p){ main.innerHTML = '<div class="sv-empty">숫자를 만들지 못했어요. 다시 눌러 주세요.</div>'; return; }
    const parts = T.parts(p), gs = G ? G(p) : [];
    const ans = v => `<span class="sv-ans">정답 ${v}</span>`;
    main.innerHTML = `<div class="sv-top"><h3>${ZONES[t.zone].e} ${t.n} <small>${t.g}</small></h3>
        <button class="mbtn" id="sv-new">🔄 새 숫자</button><button class="mbtn sub" id="sv-s">▶ 실제 창: 🪜 한 칸 문제</button>${G ? '<button class="mbtn sub" id="sv-g">▶ 실제 창: 🧑‍🏫 같이 풀어요</button>' : ''}</div>
      <section><h4>📝 풀이 보기 <small>틀렸을 때 해설에 나와요</small></h4><div class="wk">${T.view(p, null)}<div class="wk-tip">💡 ${T.tip(p)}</div></div></section>
      <section><h4>🪜 한 칸 문제 <small>${parts.length}가지 · 실제로는 이 중 하나가 나와요 (앞과 같은 칸은 피해요)</small></h4><div class="sv-grid">${parts.map((x, i) =>
        `<div class="sv-card"><div class="sv-no">칸 ${i + 1}${x.ask ? ` · ${x.ask}` : ''}</div><div class="wk wk-q">${T.view(p, x.k)}</div>${ans(x.v)}<div class="sv-w">틀린 보기 후보: ${[...new Set(x.w.map(String))].filter(w => w !== String(x.v)).join(', ') || '-'}</div></div>`).join('')}</div></section>
      ${G ? `<section><h4>🧑‍🏫 같이 풀어요 <small>${gs.length}단계 · 한 칸 문제도 틀리면 주제마다 한 번 나와요</small></h4><div class="sv-grid">${gs.map((x, i) =>
        `<div class="sv-card"><div class="sv-no">${i + 1}단계</div><div class="wk wk-q">${T.view(p, x.k)}</div><div class="g-hint">💬 ${x.hint}</div>${ans(x.v)}</div>`).join('')}</div></section>` : ''}`;
    main.scrollTop = 0;
    main.querySelector('#sv-new').onclick = () => show(t);
    const real = d => { el.remove(); closeModals(); session = {zone: t.zone, streak: 0, solved: 0, got: 0, gold: 0, path: [], drill: d, mode: d[0] === 'S' ? 'scaf' : 'guide', fails: {}, guided: {}}; askZone(); };
    main.querySelector('#sv-s').onclick = () => real('S:' + t.id);
    const gb = main.querySelector('#sv-g'); if(gb) gb.onclick = () => real('G:' + t.id);
  };
  el.querySelectorAll('.sv-t').forEach(b => b.onclick = () => { el.querySelectorAll('.sv-t').forEach(x => x.classList.toggle('on', x === b)); show(topics.find(t => t.id === b.dataset.id)); });
}
