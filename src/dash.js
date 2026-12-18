// =====================================================================
//  모여봐요 수학의숲 — 📈 학습 현황판
//  학생이 자기 기기(또는 계정)에서 직접 보고, 그림(PNG)·표(CSV)·글로 저장해서
//  패들렛 등에 올려 학급에서 모아 쓸 수 있어요. 교사용 학급 기능 없이도 돼요.
//  기록: S.stats.topic(주제별 맞힌 수), S.stats.tTry(주제별 푼 수), S.stats.days(날짜별 학습 시도, 안내 풀이의 각 칸 포함)
// =====================================================================
function dashData(){
  const st = S.stats, topic = st.topic || {}, tries = st.tTry || {};
  const cur = [].concat(LEVEL.now);
  const rows = [];
  [1, 2, 3, 4].forEach(z => (TOPICS[z] || []).filter(t => t.w > 0).forEach(t => {
    const c = topic[t.id] || 0, n = Math.max(tries[t.id] || 0, c);
    rows.push({z, id: t.id, name: t.n, g: t.g, cur: cur.includes(t.s), c, n, acc: n ? c / n : null});
  }));
  const tc = rows.reduce((a, r) => a + r.c, 0), tn = rows.reduce((a, r) => a + r.n, 0);
  const zones = [1, 2, 3, 4].map(z => { const rs = rows.filter(r => r.z === z), c = S.quiz[z] || 0;
    const n = Math.max(st.zTry?.[z] ?? rs.reduce((a, r) => a + r.n, 0), c);
    return {z, name: ZONES[z].name, e: ZONES[z].e, c, n, acc: n ? c / n : null}; });
  const enough = rows.filter(r => r.n >= 5);
  const weak = enough.filter(r => r.acc < .8).sort((a, b) => a.acc - b.acc).slice(0, 3);
  const strong = enough.filter(r => r.acc >= .8).sort((a, b) => b.acc - a.acc || b.c - a.c).slice(0, 3);
  const days = st.days || {}, last = [];
  for(let k = 13; k >= 0; k--){ const d = new Date(Date.now() - k*864e5), key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; last.push({d: `${d.getMonth()+1}/${d.getDate()}`, n: days[key] || 0}); }
  return {name: S.name || '내 숲', date: today(), total: st.correct || tc, tc, tn, acc: tn ? tc / tn : null, rows, zones, weak, strong, last,
    word: st.wordOK || 0, wordTry: Math.max(st.wordTry || 0, st.wordOK || 0), chalBest: st.chalBest || 0,
    scaf: st.scaf || 0, guide: st.guide || 0, down: st.down || 0, comeback: st.comeback || 0, best: st.zoneBest || 0,
    achs: ACHS.filter(a => S.achs[a.id] === 'done' || S.achs[a.id] === 'ready').length, achN: ACHS.length,
    activeDays: Object.keys(days).length};
}
const pct = a => a === null ? '–' : Math.round(a * 100) + '%';
const accLabel = r => r.n < 3 ? '아직 적어요' : r.acc >= .85 ? '잘해요' : r.acc >= .6 ? '보통' : '연습해요';
const accCol = a => a === null ? '#cbd5e1' : a >= .85 ? '#22c55e' : a >= .6 ? '#f59e0b' : '#ef4444';

function learnDash(){
  const D = dashData();
  const tile = (e, v, l) => `<div class="db-t"><b>${e} ${v}</b><small>${l}</small></div>`;
  const bar = (a, w = 100) => `<span class="db-bar"><i style="width:${a === null ? 0 : Math.round(a * w)}%;background:${accCol(a)}"></i></span>`;
  const maxDay = Math.max(1, ...D.last.map(x => x.n));
  const html = `<h2>📈 ${D.name}의 학습 현황 <small class="db-date">${D.date}</small></h2>
    <div class="db-tiles">${tile('✅', D.total, '맞힌 문제')}${tile('🎯', pct(D.acc), '정답률')}${tile('📜', D.word, '맞힌 문장제')}${tile('🔥', D.best, '최고 연속')}${tile('🏆', `${D.achs}/${D.achN}`, '업적')}</div>
    <div class="db-sec">구역별</div>
    <div class="db-zones">${D.zones.map(z => `<div class="db-z"><b>${z.e} ${z.name}</b><span>${z.c}문제 · ${pct(z.acc)}</span>${bar(z.acc)}</div>`).join('')}</div>
    <div class="db-two">
      <div><div class="db-sec">💪 더 연습하면 좋은 주제</div>${D.weak.length ? D.weak.map(r => `<div class="db-tip no">${r.name} <small>${r.g} · ${pct(r.acc)}</small></div>`).join('') : '<div class="db-tip">아직 없어요. 주제마다 5문제 이상 풀면 알려 줘요.</div>'}</div>
      <div><div class="db-sec">⭐ 잘하는 주제</div>${D.strong.length ? D.strong.map(r => `<div class="db-tip ok">${r.name} <small>${r.g} · ${pct(r.acc)}</small></div>`).join('') : '<div class="db-tip">문제를 더 풀면 나타나요.</div>'}</div>
    </div>
    <div class="db-sec">최근 14일 학습 시도</div>
    <div class="db-days">${D.last.map(x => `<div><i style="height:${Math.round(x.n / maxDay * 100)}%"></i><small>${x.d}</small><b>${x.n || ''}</b></div>`).join('')}</div>
    <div class="db-sec">배우는 힘</div>
    <div class="db-tiles sm">${tile('🪜', D.scaf, '한 단계씩 정답')}${tile('🧑‍🏫', D.guide, '같이 풀어요')}${tile('🌱', D.down, '기초 다지기 정답')}${tile('🪀', D.comeback, '다시 맞힌 문제')}</div>
    <details class="db-all"><summary>주제별 자세히 보기 (${D.rows.length}개)</summary>
      <table class="db-tab"><tr><th>구역</th><th>주제</th><th>학년</th><th>맞힘/푼 수</th><th>정답률</th><th></th></tr>
      ${D.rows.map(r => `<tr class="${r.cur ? 'cur' : ''}"><td>${ZONES[r.z].e}</td><td>${r.name}</td><td>${r.g}</td><td>${r.c}/${r.n}</td><td>${pct(r.acc)}</td><td>${bar(r.acc, 100)} <small>${accLabel(r)}</small></td></tr>`).join('')}</table></details>
    <div class="db-btns"><button class="mbtn" id="db-png">🖼️ 그림으로 저장</button><button class="mbtn sub" id="db-csv">📄 표로 저장 (CSV)</button><button class="mbtn sub" id="db-txt">📋 글로 복사</button></div>
    <p class="db-note">저장한 그림을 선생님이 알려 주신 곳(패들렛 등)에 올려요. 상단 정답률은 일반 주제 문제의 기록이고, 구역별 기록은 단계 풀이도 포함해요. 학습 시도에는 같이 풀어요의 빈칸 제출도 포함해요.</p>`;
  const m = modal(html, 'wide dash');
  m.querySelector('#db-png').onclick = () => dashPNG(D);
  m.querySelector('#db-csv').onclick = () => dashCSV(D);
  m.querySelector('#db-txt').onclick = () => { const t = dashText(D);
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('📋 복사했어요. 패들렛 글쓰기에 붙여 넣어요'), () => { prompt('아래 글을 복사해 주세요', t); }); };
}
function dashText(D){
  return `📈 ${D.name} 수학 숲 학습 현황 (${D.date})
맞힌 문제 ${D.total}개 · 정답률 ${pct(D.acc)} · 맞힌 문장제 ${D.word}개 · 최고 연속 ${D.best} · 업적 ${D.achs}/${D.achN}
구역: ${D.zones.map(z => `${z.name} ${z.c}(${pct(z.acc)})`).join(', ')}
잘하는 주제: ${D.strong.map(r => `${r.name}(${pct(r.acc)})`).join(', ') || '-'}
더 연습할 주제: ${D.weak.map(r => `${r.name}(${pct(r.acc)})`).join(', ') || '-'}
배우는 힘: 한 단계씩 ${D.scaf} · 같이 풀어요 ${D.guide} · 기초 다지기 ${D.down} · 다시 맞힘 ${D.comeback}`;
}
function dashSave(blob, name){
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); toast('💾 저장했어요');
}
function dashCSV(D){
  const q = v => `"${String(v).replace(/"/g, '""')}"`;
  const lines = [['이름', '날짜', '구역', '주제', '학년', '맞힌 수', '푼 수', '정답률'].map(q).join(',')];
  D.rows.forEach(r => lines.push([D.name, D.date, ZONES[r.z].name, r.name, r.g, r.c, r.n, pct(r.acc)].map(q).join(',')));
  lines.push(''); lines.push([D.name, D.date, '합계', '일반 주제 문제', '', D.tc, D.tn, pct(D.acc)].map(q).join(','));
  lines.push([D.name, D.date, '문장제', '혹한 챌린지', '', D.word, D.wordTry, D.wordTry ? pct(D.word / D.wordTry) : '-'].map(q).join(','));
  dashSave(new Blob(['﻿' + lines.join('\r\n')], {type: 'text/csv'}), `수학의숲_현황_${D.name}_${D.date}.csv`);
}
// 그림(PNG): 패들렛에 바로 올릴 수 있게 한 장으로
function dashPNG(D){
  const W = 1080, ff = getComputedStyle(document.body).fontFamily || 'sans-serif';
  const rowsH = Math.ceil(D.rows.length / 2) * 30;
  const H = 820 + rowsH;
  const c = document.createElement('canvas'), k = 2; c.width = W*k; c.height = H*k; const x = c.getContext('2d'); x.scale(k, k);
  const T = (t, px, py, sz, col = '#1e2b4d', w = 700, al = 'left') => { x.font = `${w} ${sz}px ${ff}`; x.fillStyle = col; x.textAlign = al; x.fillText(t, px, py); };
  const R = (px, py, w, h, r, col) => { x.fillStyle = col; x.beginPath(); x.roundRect ? x.roundRect(px, py, w, h, r) : x.rect(px, py, w, h); x.fill(); };
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#eef5fd'); g.addColorStop(1, '#dbe8fb'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  T(`📈 ${D.name}의 수학 숲 학습 현황`, 40, 62, 34, '#1f3d6b', 900); T(D.date, W - 40, 62, 20, '#55678f', 700, 'right');
  // 요약 타일
  const tiles = [['맞힌 문제', D.total], ['정답률', pct(D.acc)], ['맞힌 문장제', D.word], ['최고 연속', D.best], ['업적', `${D.achs}/${D.achN}`]];
  tiles.forEach(([l, v], i) => { const px = 40 + i*202; R(px, 90, 190, 96, 16, '#fff'); T(String(v), px + 95, 145, 34, '#1e2b4d', 900, 'center'); T(l, px + 95, 174, 16, '#55678f', 700, 'center'); });
  // 구역별
  T('구역별', 40, 232, 20, '#1f3d6b', 900);
  D.zones.forEach((z, i) => { const px = 40 + i*252; R(px, 244, 240, 86, 14, '#fff'); T(`${z.e} ${z.name}`, px + 16, 276, 19, '#1e2b4d', 800); T(`${z.c}문제 · ${pct(z.acc)}`, px + 16, 302, 16, '#55678f', 700);
    R(px + 16, 312, 208, 8, 4, '#e2e8f0'); if(z.acc !== null) R(px + 16, 312, 208 * z.acc, 8, 4, accCol(z.acc)); });
  // 잘하는·연습할 주제
  T('⭐ 잘하는 주제', 40, 372, 20, '#1f7a4c', 900); T('💪 더 연습하면 좋은 주제', 560, 372, 20, '#b42318', 900);
  (D.strong.length ? D.strong : [{name: '문제를 더 풀면 나타나요', acc: null, g: ''}]).forEach((r, i) => { R(40, 386 + i*40, 480, 32, 10, '#e6f8ef'); T(`${r.name}${r.acc !== null ? `  ${pct(r.acc)}` : ''}`, 54, 408 + i*40, 17, '#1f7a4c', 800); });
  (D.weak.length ? D.weak : [{name: '아직 없어요', acc: null, g: ''}]).forEach((r, i) => { R(560, 386 + i*40, 480, 32, 10, '#fff0f0'); T(`${r.name}${r.acc !== null ? `  ${pct(r.acc)}` : ''}`, 574, 408 + i*40, 17, '#b42318', 800); });
  // 최근 14일
  T('최근 14일 학습 시도', 40, 538, 20, '#1f3d6b', 900); const mx = Math.max(1, ...D.last.map(d => d.n));
  D.last.forEach((d, i) => { const px = 40 + i*72, h = Math.round(d.n / mx * 70); R(px + 14, 624 - h, 40, Math.max(h, 2), 6, d.n ? '#60a5fa' : '#cbd5e1'); T(d.d, px + 34, 646, 13, '#55678f', 700, 'center'); if(d.n) T(String(d.n), px + 34, 618 - h, 13, '#1e2b4d', 800, 'center'); });
  // 배우는 힘
  T(`배우는 힘   🪜 한 단계씩 ${D.scaf}   🧑‍🏫 같이 풀어요 ${D.guide}   🌱 기초 다지기 ${D.down}   🪀 다시 맞힘 ${D.comeback}`, 40, 690, 18, '#1e2b4d', 800);
  // 주제별 (두 줄로)
  T('주제별 (맞힘/푼 수 · 정답률)', 40, 734, 20, '#1f3d6b', 900);
  const half = Math.ceil(D.rows.length / 2);
  D.rows.forEach((r, i) => { const col = i < half ? 0 : 1, row = i < half ? i : i - half, px = 40 + col*520, py = 752 + row*30;
    R(px, py, 500, 26, 8, r.cur ? '#fff' : '#f1f5fb'); T(`${ZONES[r.z].e} ${r.name}`, px + 10, py + 18, 14, '#1e2b4d', 700);
    T(`${r.c}/${r.n}`, px + 330, py + 18, 13, '#55678f', 700, 'right'); R(px + 340, py + 9, 110, 8, 4, '#e2e8f0'); if(r.acc !== null) R(px + 340, py + 9, 110 * r.acc, 8, 4, accCol(r.acc));
    T(pct(r.acc), px + 492, py + 18, 13, '#1e2b4d', 800, 'right'); });
  T('모여봐요 수학의숲', W - 40, H - 20, 14, '#8aa0c0', 700, 'right');
  c.toBlob(b => dashSave(b, `수학의숲_현황_${D.name}_${D.date}.png`), 'image/png');
}
