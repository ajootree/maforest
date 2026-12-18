// =====================================================================
//  모여봐요 수학의숲 — 세로셈·단계별 풀이 (수학익힘 스타일)
//  1) 풀이 보기: 틀렸을 때 그 문제의 숫자로 세로셈/계산 과정을 네모 칸에 그려 보여 줘요.
//  2) 단계 문제(비계): 같은 과정에서 한 칸만 '?'로 비워 "□ 안에 알맞은 수는?"을 물어요.
//     틀리면 이전 학년 개념으로 바로 내려가지 않고, 먼저 이 단계 문제로 과정을 짚어요.
//  유형마다 make(숫자 만들기), view(그리기, 숨길 칸), parts(물어볼 칸), tip(한 줄 요령)이 있어요.
// =====================================================================
const WORK = (() => {
const {F, fr, H, decStr} = MATH;
const D = (int, places) => F(int, 10 ** places);
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pk = arr => arr[Math.floor(Math.random() * arr.length)];
const shuffle = arr => { const a = arr.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const gcd = (a, b) => { while(b){ [a, b] = [b, a % b]; } return a; };
const lcm = (a, b) => a / gcd(a, b) * b;
const N = n => Number(n).toLocaleString('ko-KR');

// ---------- 칸 ----------
// 글자 하나가 한 칸: 숫자, ' '(빈칸), '?'(물어보는 칸), '_'(아직 안 채운 칸), 'o'(자리 맞춤용 흐린 0), '.'(앞 칸 오른쪽 아래 소수점)
function tk(s){
  const out = [];
  for(const ch of String(s)){
    if(ch === '.'){ if(out.length) out[out.length - 1].dot = 1; continue; }
    out.push(ch === ' ' ? {v: ''} : ch === '?' ? {tg: 1} : ch === '_' ? {bx: 1} : ch === 'o' ? {v: '0', f: 1} : {v: ch});
  }
  return out;
}
const Q = s => String(s).replace(/\d/g, '?');   // 물어보는 칸
const E = s => String(s).replace(/\d/g, '_');   // 아직 안 채운 칸
const BQ = '<span class="bxq">?</span>', BE = '<span class="bxe"></span>';
// 계산 과정의 값: 순서상 물어보는 값은 ?, 그 뒤 값은 빈 네모, 앞 값은 그대로
const slot = (i, k, v) => k === null || k === undefined || i < k ? v : i === k ? BQ : BE;
const rowv = (i, k, s) => { s = String(s);
  if(k && typeof k === 'object' && 'row' in k){ if(i < k.row) return s; if(i > k.row) return E(s); return s.slice(0, k.d) + '?' + s.slice(k.d + 1); } // 숫자 한 칸만
  return k === null || k === undefined || i < k ? s : i === k ? Q(s) : E(s); };
const isNum = k => typeof k === 'number' || (k && typeof k === 'object' && 'row' in k);


// rows: {t, end(오른쪽 끝 칸, 기본 맨 끝), op(왼쪽 기호), left(나누는 수), line(true: 아래 줄 전체, 'own': 쓴 칸만), br(나눗셈 기호), note}
function grid(rows, cols){
  const R = rows.map(r => Object.assign({}, r, {k: tk(r.t)}));
  cols = cols || Math.max(...R.map(r => r.end || r.k.length));
  let h = '<table class="vc"><tbody>';
  R.forEach(r => {
    const end = r.end || cols, st = end - r.k.length;
    h += `<tr><td class="vc-g${r.line === true ? ' vc-u' : ''}">${r.left !== undefined ? r.left : (r.op || '')}</td>`;
    for(let c = 0; c < cols; c++){
      const t = c >= st && c < end ? r.k[c - st] : null, cl = [];
      if(r.line === true || (r.line === 'own' && t)) cl.push('vc-u');
      if(r.br && t){ cl.push('vc-b'); if(c === st) cl.push('vc-bl'); }
      if(t){ if(t.tg) cl.push('vc-q'); if(t.bx) cl.push('vc-e'); if(t.f) cl.push('vc-f'); if(t.dot) cl.push('vc-d'); }
      h += `<td class="${cl.join(' ')}">${t ? (t.tg ? '?' : t.v || '') : ''}</td>`;
    }
    h += `<td class="vc-n">${r.note || ''}</td></tr>`;
  });
  return h + '</tbody></table>';
}
const steps = lines => `<div class="wk-st">${lines.map(l => `<div>${l}</div>`).join('')}</div>`;
const fx = (int, p) => { if(!p) return String(int); const s = String(int).padStart(p + 1, '0'); return s.slice(0, -p) + '.' + s.slice(-p); };
const fade0 = s => s.includes('.') ? s.replace(/0+$/, m => 'o'.repeat(m.length)) : s; // 소수 끝의 0은 흐리게

// ---------- 유형 ----------
const T = {};

// (세 자리) × (두 자리)
function mulRows(a, b, k){
  const o = b % 10, t = Math.floor(b / 10), rows = [{t: a}, {t: b, op: '×', line: true}];
  if(t === 0){ rows.push({t: rowv(0, k, a * b)}); return rows; }
  rows.push({t: rowv(0, k, a * o), note: `← ${a} × ${o}`});
  rows.push({t: rowv(1, k, a * t) + 'o', note: `← ${a} × ${t * 10}`, line: true});
  rows.push({t: rowv(2, k, a * b), note: '← 두 줄을 더해요'});
  return rows;
}
T.mul = {
  make: () => { const b = ri(12, 49); return b % 10 ? {a: ri(112, 489), b} : null; },
  view: (p, k) => grid(mulRows(p.a, p.b, k)),
  parts: ({a, b}) => { const o = b % 10, t = Math.floor(b / 10);
    return [{k: 0, v: a * o, w: [a * o + a, a * o - a, a * t, a * o + 10]},
            {k: 1, v: a * t, w: [a * t * 10, a * o, a * t + a, a * t - a], ask: '회색 0은 한 칸 옮겨 쓴 자리를 나타내요. ?에 들어갈 수는?'},
            {k: 2, v: a * b, w: [a * o + a * t, a * b + 100, a * b - 100, a * b + 10]}]; },
  tip: () => '십의 자리 숫자를 곱할 때는 한 칸 왼쪽으로 옮겨 써요(끝에 0이 있는 것과 같아요).'
};

// (세 자리) ÷ (두 자리)
function divRows(a, b, k){
  const D = String(a).split('').map(Number), n = D.length, q = Math.floor(a / b);
  const body = []; let cur = 0, started = false, rem = null, idx = 1; // idx: 0=몫, 1.. 과정 순서
  for(let i = 0; i < n; i++){
    cur = cur * 10 + D[i];
    if(rem) { rem.t = String(cur); rem.end = i + 1; }
    if(!started && cur < b && i < n - 1) continue;
    started = true; const qd = Math.floor(cur / b);
    if(qd === 0) continue;
    if(rem) rem.ord = idx++;
    const pr = {t: String(qd * b), end: i + 1, line: 'own', ord: idx++, note: `← ${b} × ${qd}`};
    body.push(pr); cur -= qd * b; rem = {t: String(cur), end: i + 1}; body.push(rem);
  }
  rem.ord = idx++;
  // 몫(0번) 먼저, 그다음 과정 순서대로
  const rows = [{t: rowv(0, k, q), end: n}, {t: a, left: b, br: true}];
  body.forEach(r => rows.push(Object.assign({}, r, {t: rowv(r.ord, k, r.t), note: typeof k === 'number' && r.ord >= k ? '' : r.note})));
  return {rows, last: rem.ord, m1: 1};
}
T.div = {
  make: () => { const b = ri(12, 35), q = ri(11, 29), r = ri(1, b - 1), a = b * q + r; return a >= 100 && a <= 999 ? {a, b} : null; },
  view: (p, k) => grid(divRows(p.a, p.b, k).rows),
  parts: ({a, b}) => { const q = Math.floor(a / b), r = a % b, L = divRows(a, b).last;
    const D = String(a).split('').map(Number); let cur = 0, i = 0; while(cur < b){ cur = cur * 10 + D[i++]; } const m1 = Math.floor(cur / b) * b;
    return [{k: 0, v: q, w: [q + 1, q - 1, q + 10, q * 10], ask: '몫은?'},
            {k: 1, v: m1, w: [m1 + b, m1 - b, cur, m1 + 1]},
            {k: L, v: r, w: [r + b, Math.abs(b - r), r + 1, r === 1 ? 2 : r - 1], ask: '나머지는?'}]; },
  tip: () => '나머지는 언제나 나누는 수보다 작아야 해요. 크면 몫을 1 크게 해 봐요.'
};

// 소수의 곱셈: 자연수처럼 곱하고 → 소수점 옮기기
T.decmul = {
  make: () => { const t = ri(1, 3); let a, p1, b, p2;
    if(t === 1){ a = ri(12, 99); p1 = ri(1, 2); b = ri(2, 9); p2 = 0; }
    else if(t === 2){ a = ri(2, 39); p1 = 1; b = ri(2, 9); p2 = 1; }
    else { a = ri(11, 99); p1 = pk([1, 2]); b = ri(11, 49); p2 = 1; }
    return a % 10 && b % 10 ? {a, p1, b, p2} : null; },
  view: ({a, p1, b, p2}, k) => {
    // k: 숫자면 왼쪽 자연수 곱셈의 줄, 'pl' 자리 수, 'dec' 소수 곱, null 모두 보기
    const P = a * b, pl = p1 + p2, nat = isNum(k);
    const left = grid(mulRows(a, b, nat ? k : null));
    const plH = k === 'pl' ? BQ : nat ? BE : `<b>${pl}</b>`;
    const decT = k === 'dec' ? '?' : (nat || k === 'pl') ? '_' : fade0(fx(P, pl)); // 소수점 위치가 드러나지 않게 한 칸으로
    const right = grid([{t: fx(a, p1)}, {t: fx(b, p2), op: '×', line: true}, {t: decT}]);
    return `<div class="wk-row">${left}<div class="wk-arr">→<small>소수점<br>찍기</small></div>${right}</div>` +
      `<div class="wk-cap">소수점 아래 자리 수: ${p1}자리 + ${p2}자리 = ${plH}자리</div>`;
  },
  parts: ({a, p1, b, p2}) => { const P = a * b, pl = p1 + p2, d = n => decStr(F(P, 10 ** n));
    const ps = [{k: 'pl', v: pl, w: [pl + 1, Math.max(p1, p2), pl - 1 || 3, p1 * p2 || 4], ask: '소수점 아래 자리 수의 합 ?는?'},
                {k: 'dec', v: d(pl), w: [d(pl - 1), d(pl + 1), d(Math.max(0, pl - 2)), d(pl + 2)], ask: '자연수의 곱을 보고 소수점을 찍어요. ?에 알맞은 수는?'}];
    if(b >= 10){ const o = b % 10, t = Math.floor(b / 10);
      ps.push({k: 2, v: P, w: [a * o + a * t, P + 100, P - 10, P + 10], ask: '먼저 소수점이 없다고 생각하고 곱해요. ?에 알맞은 수는?'},
        {k: 0, v: a * o, w: [a * o + a, a * t, a * o + 10, Math.abs(a * o - a)]}, {k: 1, v: a * t, w: [a * t * 10, a * o, a * t + a, a * t + 1], ask: '회색 0은 한 칸 옮겨 쓴 자리를 나타내요. ?에 들어갈 수는?'}); }
    else ps.push({k: 0, v: P, w: [P + 10, P - 10, P + a, P - a], ask: '먼저 소수점이 없다고 생각하고 곱해요. ?에 알맞은 수는?'});
    return ps; },
  tip: () => '소수점이 없다고 생각하고 곱한 뒤, 두 수의 소수점 아래 자리 수를 더한 만큼 소수점을 왼쪽으로 옮겨요.'
};

// 소수의 덧셈·뺄셈: 소수점끼리 맞추기
T.decadd = {
  make: () => { const A = ri(11, 99), B = ri(101, 999); if(A % 10 === 0 || B % 10 === 0) return null;
    const pa = 1, pb = 2, x = A * 10, y = B, add = Math.random() < .5;
    if(!add && x === y) return null; return {A, pa, B, pb, add}; },
  view: ({A, pa, B, pb, add}, k) => {
    const m = Math.max(pa, pb), x = A * 10 ** (m - pa), y = B * 10 ** (m - pb);
    let top = {I: x, s: fx(A, pa) + 'o'.repeat(m - pa)}, bot = {I: y, s: fx(B, pb) + 'o'.repeat(m - pb)};
    if(!add && x < y) [top, bot] = [bot, top];
    const R = add ? x + y : top.I - bot.I, rs = fx(R, m);
    return grid([{t: top.s}, {t: bot.s, op: add ? '+' : '−', line: true}, {t: k === 'r' ? Q(rs) : fade0(rs)}]) +
      `<div class="wk-cap">소수점끼리 세로로 맞춰요. 빈자리(흐린 0)는 0이 있다고 생각해요.</div>`;
  },
  parts: ({A, pa, B, pb, add}) => { const x = A * 10, y = B, R = add ? x + y : Math.abs(x - y), d = n => decStr(F(n, 100));
    return [{k: 'r', v: d(R), w: [add ? d(A + B) : d(Math.abs(A - B)), d(R + 10), d(Math.abs(R - 10)), d(R + 100)]}]; },
  tip: () => '소수점끼리 맞춰 쓰고 같은 자리끼리 계산해요.'
};

// 최대공약수·최소공배수: 공약수로 나누기(사다리)
const PR = [2, 3, 5, 7];
function ladder(a, b){ const st = []; let x = a, y = b;
  for(;;){ const p = PR.find(p => x % p === 0 && y % p === 0); if(!p) break; st.push([p, x, y]); x /= p; y /= p; }
  return {st, x, y}; }
T.gcdlcm = {
  make: () => { const g = pk([4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 24, 30]), x = ri(2, 9), y = ri(2, 9);
    if(x === y || gcd(x, y) !== 1 || g * x * y > 600) return null; return {a: g * x, b: g * y}; },
  // k: {r, c} 사다리의 칸(c 0=나눈 수, 1·2=두 수), 'g' 최대공약수, 'l' 최소공배수
  view: ({a, b}, k) => {
    const {st, x, y} = ladder(a, b), g = gcd(a, b), L = lcm(a, b), ps = st.map(s => s[0]);
    const rows = st.map(s => [s[0], s[1], s[2]]).concat([[null, x, y]]), cellK = k && typeof k === 'object';
    let h = '<table class="vl"><tbody>';
    rows.forEach((r, i) => { const last = r[0] === null;
      // 물어보는 칸은 ?, 그보다 아래 줄은 빈 네모(거꾸로 맞히지 않게)
      const cell = (v, j) => !cellK ? v : (i === k.r && j === k.c) ? BQ
        : (i === 0 && j > 0) ? v // 맨 윗줄 두 수는 문제라서 언제나 보여요
        : (k.strict ? (i > k.r || (i === k.r && k.c > 0 && (j > k.c || j === 0))) : i > (k.c === 0 ? k.r + 1 : k.r)) ? BE : v; // 나눈 수를 물을 땐 바로 아래 몫 줄까지 보여 줘요(같이 풀기에선 안 보여요)
      h += `<tr><td class="vl-g">${last ? '' : cell(r[0], 0)}</td><td class="${last ? 'vl-q' : 'vl-n vl-b'}">${cell(r[1], 1)}</td><td class="${last ? 'vl-q' : 'vl-n'}">${cell(r[2], 2)}</td></tr>`; });
    h += '</tbody></table>';
    // 식을 고르는 문제(gx·lx)면 식을 감춰요(왼쪽 수만 곱해 답이 보이지 않게)
    const lines = cellK || k === 'gx' || k === 'lx' ? [`최대공약수: ${k === 'gx' ? BQ : k === 'lx' ? g : BE}`, `최소공배수: ${k === 'lx' ? BQ : BE}`]
      : [`최대공약수: ${ps.join(' × ')} = ${k === 'g' ? BQ : g}`, `최소공배수: ${[...ps, x, y].join(' × ')} = ${k === 'l' ? BQ : k === 'g' ? BE : L}`];
    return `<div class="wk-row">${h}</div>` + steps(lines);
  },
  parts: ({a, b}) => { const {st, x, y} = ladder(a, b), g = gcd(a, b), L = lcm(a, b), rows = st.map(s => [s[0], s[1], s[2]]).concat([[null, x, y]]), out = [];
    rows.forEach((r, i) => {
      if(r[0] !== null) out.push({k: {r: i, c: 0}, v: r[0], w: PR.filter(p => p !== r[0]).concat([r[0] * 2]), ask: '두 수를 어떤 수로 나누었을까요?'});
      if(i > 0) [1, 2].forEach(j => { const up = rows[i - 1][j], v = r[j]; out.push({k: {r: i, c: j}, v, w: [up - rows[i - 1][0], v + 1, v * 2, up, v + 2, v > 1 ? v - 1 : v + 3], ask: `${up} ÷ ${rows[i - 1][0]}의 몫 ?는?`}); });
    });
    // 알맞은 식 고르기: 사다리의 어느 수를 곱하는지 헷갈리기 쉬운 식들을 보기로
    const ps = st.map(s => s[0]), prod = l => l.reduce((m, v) => m * v, 1);
    const ex = l => l.length > 1 ? `${l.join(' × ')} = ${prod(l)}` : `${l[0]}`;
    const gE = ex(ps), lE = ex([...ps, x, y]), bot = ex([x, y]), ab = `${a} × ${b} = ${a * b}`, half = ex([...ps, x]), plus = ps.length > 1 ? `${ps.join(' + ')} = ${ps.reduce((m, v) => m + v, 0)}` : ex([ps[0], x]);
    out.push({k: 'gx', v: gE, w: [bot, lE, half, plus], ask: '최대공약수를 구하는 식으로 알맞은 것은?'});
    out.push({k: 'lx', v: lE, w: [gE, bot, ab, half], ask: '최소공배수를 구하는 식으로 알맞은 것은?'});
    return out; },
  tip: () => '두 수를 공약수로 더 나눌 수 없을 때까지 나눠요. 왼쪽 수를 모두 곱하면 최대공약수, 왼쪽 수와 맨 아래 수를 모두 곱하면 최소공배수예요.'
};

// 자연수의 혼합 계산: 순서대로 한 단계씩
T.mixed = {
  make: () => { const f = ri(1, 4), a = ri(10, 40), b = ri(2, 9), c = ri(2, 9), d = ri(2, 9);
    if(f === 3){ const bb = b * c; return a > bb / c + d ? {f, a, b: bb, c, d} : null; }
    if(f === 1 && a + b * c - d < 0) return null; return {f, a, b, c, d}; },
  vals: ({f, a, b, c, d}) => f === 1 ? [b * c, a + b * c, a + b * c - d] : f === 2 ? [a + b, (a + b) * c, (a + b) * c - d] : f === 3 ? [b / c, a - b / c, a - b / c + d] : [b + c, a * (b + c), a * (b + c) - d],
  view: (p, k) => { const {f, a, b, c, d} = p, V = T.mixed.vals(p), s = i => slot(i, k, V[i]), u = x => `<u>${x}</u>`;
    const L = f === 1 ? [`${a} + ${u(`${b} × ${c}`)} − ${d}`, `= ${u(`${a} + ${s(0)}`)} − ${d}`, `= ${s(1)} − ${d}`, `= ${s(2)}`]
      : f === 2 ? [`${u(`(${a} + ${b})`)} × ${c} − ${d}`, `= ${u(`${s(0)} × ${c}`)} − ${d}`, `= ${s(1)} − ${d}`, `= ${s(2)}`]
      : f === 3 ? [`${a} − ${u(`${b} ÷ ${c}`)} + ${d}`, `= ${u(`${a} − ${s(0)}`)} + ${d}`, `= ${s(1)} + ${d}`, `= ${s(2)}`]
      : [`${a} × ${u(`(${b} + ${c})`)} − ${d}`, `= ${u(`${a} × ${s(0)}`)} − ${d}`, `= ${s(1)} − ${d}`, `= ${s(2)}`];
    return steps(L) + `<div class="wk-cap">밑줄 친 부분부터 계산해요.</div>`; },
  parts: p => { const V = T.mixed.vals(p), {f, a, b, c, d} = p;
    const w0 = f === 1 ? [a + b, b + c, b * c + 1] : f === 2 ? [b * c, a * b, a + b + 1] : f === 3 ? [a - b, b - c, b / c + 1] : [a * b, b * c, b + c + 1];
    return [{k: 0, v: V[0], w: w0}, {k: 1, v: V[1], w: [V[1] + 1, V[1] - 1, V[1] + 10]}, {k: 2, v: V[2], w: [V[2] + 1, V[2] - 1, V[2] + d + d]}]; },
  tip: () => '( ) 안 → 곱셈·나눗셈 → 덧셈·뺄셈 순서로, 같은 단계끼리는 앞에서부터 계산해요.'
};

// 분모가 다른 분수의 덧셈·뺄셈: 통분 → 분자끼리
function fAS(add){ const vals = ({a, b, c, d, add}) => { const L = lcm(b, d), A = a * L / b, C = c * L / d; return [L, A, C, add ? A + C : A - C]; };
 return {
  make: () => { const [b, d] = denPick();
    const a = cop(b), c = cop(d); if(gcd(a, b) > 1 || gcd(c, d) > 1) return null;
    const L = lcm(b, d), A = a * L / b, C = c * L / d; if(!add && A === C) return null;
    return A >= C || add ? {a, b, c, d, add} : {a: c, b: d, c: a, d: b, add}; },
  vals,
  view: (p, k) => { const [L, A, C, S] = vals(p), op = p.add ? '+' : '−', s = i => slot(i, k, [L, A, C, S][i]), s0 = k === 0 ? BE : s(0);
    const res = F(S, L), fin = (res.d !== L || S > L) && !(k !== null && k !== undefined) ? ` = ${H(res)}` : '';
    return steps([`${fr(p.a, p.b)} ${op} ${fr(p.c, p.d)}`, `= ${fr(s(1), s(0))} ${op} ${fr(s(2), s0)}`, `= ${fr(s(3), s0)}${fin}`]) +
      `<div class="wk-cap">두 분모 ${p.b}, ${p.d}의 공통분모로 통분하고 분자끼리 ${p.add ? '더해요' : '빼요'}.</div>`; },
  parts: p => { const [L, A, C, S] = vals(p);
    return [{k: 0, v: L, w: [p.b * p.d === L ? L * 2 : p.b * p.d, p.b + p.d, Math.max(p.b, p.d)], ask: '공통분모 ?는?'},
            {k: 1, v: A, w: [p.a, A + 1, L - A || A + 2, p.a * p.d === A ? A * 2 : p.a * p.d]},
            {k: 2, v: C, w: [p.c, C + 1, L - C || C + 2, p.c * p.b === C ? C * 2 : p.c * p.b]},
            {k: 3, v: S, w: [p.add ? p.a + p.c : Math.abs(p.a - p.c), S + 1, Math.abs(S - 1) || S + 2, L]}]; },
  tip: () => '분모가 다르면 먼저 통분해요. 분모끼리 더하거나 빼면 안 돼요.'
}; }
T.fadd = fAS(true); T.fsub = fAS(false);

// 분수의 곱셈
T.fmul = {
  make: () => { const f = ri(1, 3), b = pk([3, 4, 5, 6, 8, 10]), a = ri(1, b - 1); if(gcd(a, b) > 1) return null;
    if(f === 1) return {f, n: ri(2, 9), a, b};
    const d = pk([2, 3, 4, 5, 6, 8]), c = ri(1, d - 1); if(gcd(c, d) > 1) return null;
    return f === 2 ? {f, a, b, c, d} : {f, w: ri(1, 3), a, b, c, d}; },
  vals: p => p.f === 1 ? [p.n * p.a] : p.f === 2 ? [p.a * p.c, p.b * p.d] : [p.w * p.b + p.a, (p.w * p.b + p.a) * p.c, p.b * p.d],
  view: (p, k) => { const V = T.fmul.vals(p), s = i => S1(i, k, V[i]), done = k === null || k === undefined;
    if(p.f === 1){ const r = F(V[0], p.b); return steps([`${p.n} × ${fr(p.a, p.b)}`, `= ${fr(`${p.n} × ${p.a}`, p.b)}`, `= ${fr(s(0), p.b)}${done && (r.d !== p.b || V[0] > p.b) ? ` = ${H(r)}` : ''}`]) + `<div class="wk-cap">자연수는 분자에만 곱해요.</div>`; }
    if(p.f === 2){ const r = F(V[0], V[1]); return steps([`${fr(p.a, p.b)} × ${fr(p.c, p.d)}`, `= ${fr(`${p.a} × ${p.c}`, `${p.b} × ${p.d}`)}`, `= ${fr(s(0), s(1))}${done && r.d !== V[1] ? ` = ${H(r)}` : ''}`]) + `<div class="wk-cap">분자는 분자끼리, 분모는 분모끼리 곱해요.</div>`; }
    const r = F(V[1], V[2]);
    return steps([`<span class="mx">${p.w}${fr(p.a, p.b)}</span> × ${fr(p.c, p.d)}`, `= ${fr(s(0), p.b)} × ${fr(p.c, p.d)}`, `= ${fr(s(1), s(2))}${done ? ` = ${H(r)}` : ''}`]) +
      `<div class="wk-cap">대분수는 먼저 가분수로 바꿔요: ${p.w} × ${p.b} + ${p.a} = ${S1(0, k, V[0])}</div>`; },
  parts: p => { const V = T.fmul.vals(p);
    if(p.f === 1) return [{k: 0, v: V[0], w: [p.n + p.a, p.n * p.b, V[0] + 1, p.a]}];
    if(p.f === 2) return [{k: 0, v: V[0], w: [p.a + p.c, p.a * p.d, V[0] + 1]}, {k: 1, v: V[1], w: [p.b + p.d, p.b * p.c, V[1] + 1]}];
    return [{k: 0, v: V[0], w: [p.w * p.a, p.w + p.a, p.w * p.b, V[0] + 1]}, {k: 1, v: V[1], w: [V[0] + p.c, V[1] + p.c, (p.w * p.b + p.a) * p.d]}, {k: 2, v: V[2], w: [p.b + p.d, p.b * p.c, V[2] + p.b]}]; },
  tip: () => '대분수는 가분수로 바꾼 뒤, 분자는 분자끼리 분모는 분모끼리 곱해요. 약분할 수 있으면 해요.'
};

// 평균: 모두 더하고 → 개수로 나누기
T.avg = {
  make: () => { const n = ri(4, 5), m = ri(15, 45), v = []; let s = 0;
    for(let i = 0; i < n - 1; i++){ const x = m + ri(-9, 9); v.push(x); s += x; } const last = m * n - s; if(last < 5 || last > 90) return null; v.push(last); return {v, m}; },
  view: ({v, m}, k) => { const S = v.reduce((a, b) => a + b, 0);
    return steps([`(모두 더한 수) = ${v.join(' + ')} = ${slot(0, k, S)}`, `(평균) = ${k === 0 ? BE : slot(0, k, S)} ÷ ${v.length} = ${slot(1, k, m)}`]); },
  parts: ({v, m}) => { const S = v.reduce((a, b) => a + b, 0);
    return [{k: 0, v: S, w: [S + 10, S - 10, S + 1, S - 1]}, {k: 1, v: m, w: [m + 1, m - 1, Math.round(S / (v.length + 1)), S]}]; },
  tip: () => '평균 = (자료 값을 모두 더한 수) ÷ (자료의 수)'
};

// 올림·버림·반올림: 어느 자리를 보는지
T.round = {
  make: () => { const p = pk([10, 100, 1000]), n = ri(p * 3 + 1, Math.min(99999, p * 100)); if(n % p === 0) return null;
    return {n, p, kind: pk(['올림', '버림', '반올림'])}; },
  vals: ({n, p, kind}) => { const up = Math.ceil(n / p) * p, dn = Math.floor(n / p) * p, low = Math.floor((n % p) / (p / 10));
    return [low, kind === '올림' ? up : kind === '버림' ? dn : (low >= 5 ? up : dn)]; },
  view: (p, k) => { const [low, res] = T.round.vals(p), s = String(p.n), L = s.length, PN = ['일', '십', '백', '천', '만'];
    const e = Math.round(Math.log10(p.p)), tpos = L - 1 - e; // 목표 자리 칸
    const pn = PN[e];
    let h = '<table class="vc vr"><tbody><tr>';
    s.split('').forEach((d, i) => { h += `<td class="${i === tpos ? 'vc-hl' : i === tpos + 1 ? 'vc-hl2' : i > tpos + 1 ? 'vc-f2' : ''}">${i === tpos + 1 && k === 0 ? '?' : d}</td>`; });
    h += '</tr><tr>' + s.split('').map((_, i) => `<td class="vc-lab">${PN[L - 1 - i]}</td>`).join('') + '</tr></tbody></table>';
    const how = p.kind === '올림' ? `${pn}의 자리 아래가 0이 아니면 ${pn}의 자리를 1 크게, 아래는 모두 0` : p.kind === '버림' ? `${pn}의 자리 아래를 모두 0으로` : `바로 아래 자리 숫자가 0~4면 버리고, 5~9면 올려요`;
    return `<div class="wk-row">${h}</div>` + steps([`${p.kind}하여 <b>${pn}의 자리</b>까지: ${how}`, ...(p.kind === '반올림' ? [`바로 아래 자리 숫자: ${slot(0, k, low)}`] : []), `→ ${slot(1, k, N(res))}`]); },
  parts: p => { const [low, res] = T.round.vals(p), up = Math.ceil(p.n / p.p) * p.p, dn = Math.floor(p.n / p.p) * p.p;
    const ps = [{k: 1, v: N(res), w: [N(up === res ? dn : up), N(res + p.p), N(Math.max(0, res - p.p)), N(Math.round(p.n / (p.p * 10)) * p.p * 10)]}];
    if(p.kind === '반올림') ps.push({k: 0, v: low, w: [(low + 1) % 10, (low + 9) % 10, Number(String(p.n)[0])], ask: '반올림할 때 보는 숫자 ?는?'});
    return ps; },
  tip: () => '어느 자리까지 나타내는지 먼저 찾고, 그 바로 아래 자리부터 봐요.'
};


// ---------- 🧑‍🏫 같이 풀기: 빈칸을 처음부터 끝까지 순서대로, 단계마다 설명과 함께 ----------
// 단계 문제도 틀리면(정말 모를 때) 나와요. G[id](p) = [{k, v, hint}] (k는 view에서 숨길 칸, 앞 단계는 채워진 채로 보여요)
const G = {};
G.mul = ({a, b}) => { const o = b % 10, t = Math.floor(b / 10);
  if(!t) return [{k: 0, v: a * b, hint: `${a} × ${o}를 일의 자리부터 곱해요. 올림이 있으면 윗자리에 더해요.`}];
  return [{k: 0, v: a * o, hint: `① 일의 자리 숫자 ${o}부터 곱해요: ${a} × ${o} = ?`},
          {k: 1, v: a * t, hint: `② 십의 자리 숫자 ${t}는 사실 ${t * 10}이에요. ${a} × ${t}를 구해서 한 칸 왼쪽으로 옮겨 써요(끝의 흐린 0).`},
          {k: 2, v: a * b, hint: `③ 두 줄을 더해요: ${a * o} + ${a * t * 10} = ?`}]; };
G.div = ({a, b}) => { const R = divRows(a, b).rows.slice(2), q = Math.floor(a / b), st = [{k: 0, v: q, hint: `① 앞자리부터 ${b}가 몇 번 들어가는지 찾아 몫을 써요. (${b} × ${Math.floor(q / 10) || q % 10} = ${b * (Math.floor(q / 10) || q % 10)})`}];
  R.forEach((r, i) => { const prod = r.line === 'own', last = i === R.length - 1;
    st.push({k: r.ord, v: +r.t, hint: prod ? `몫의 숫자와 나누는 수를 곱해요: ${r.note.replace('← ', '')} = ?` : last ? '마지막으로 빼요. 이 수가 나머지예요 (나누는 수보다 작아야 해요).' : '위 두 수를 빼고, 다음 자리 숫자를 내려 써요.'}); });
  return st; };
G.decmul = ({a, p1, b, p2}) => { const P = a * b, pl = p1 + p2;
  return [...G.mul({a, b}).map((x, i) => i === 0 ? Object.assign({}, x, {hint: '① 소수점이 없다고 생각하고 자연수처럼 곱해요. ' + x.hint.replace(/^①\s*/, '')}) : x),
    {k: 'pl', v: pl, hint: `소수점 아래 자리 수를 세어 더해요: ${p1}자리 + ${p2}자리 = ?`},
    {k: 'dec', v: decStr(F(P, 10 ** pl)), hint: `${P}에서 소수점을 오른쪽 끝부터 왼쪽으로 ${pl}칸 옮겨 찍어요. (끝자리 0은 지워요)`}]; };
G.decadd = ({A, B, add}) => [{k: 'r', v: decStr(F(add ? A * 10 + B : Math.abs(A * 10 - B), 100)), hint: '소수점끼리 세로로 맞추고, 빈자리는 0이 있다고 생각해요. 맨 오른쪽 자리부터 같은 자리끼리 계산해요.'}];
G.gcdlcm = ({a, b}) => { const {st, x, y} = ladder(a, b), g = gcd(a, b), L = lcm(a, b), rows = st.map(s => [s[0], s[1], s[2]]).concat([[null, x, y]]), out = [];
  rows.forEach((r, i) => { if(r[0] === null) return;
    out.push({k: {r: i, c: 0, strict: 1}, v: r[0], hint: `${r[1]}와 ${r[2]}를 함께 나눌 수 있는 수(공약수)를 2, 3, 5, 7 중에서 찾아요.`});
    out.push({k: {r: i + 1, c: 1, strict: 1}, v: rows[i + 1][1], hint: `${r[1]} ÷ ${r[0]} = ?`});
    out.push({k: {r: i + 1, c: 2, strict: 1}, v: rows[i + 1][2], hint: `${r[2]} ÷ ${r[0]} = ?  (더 나눌 수 있는 공약수가 없으면 멈춰요)`}); });
  const ps = st.map(s => s[0]);
  out.push({k: 'gx', v: g, hint: `최대공약수는 왼쪽에 나눈 수만 모두 곱해요: ${ps.join(' × ')} = ?`});
  out.push({k: 'lx', v: L, hint: `최소공배수는 왼쪽 수와 맨 아래 두 수를 모두 곱해요: ${[...ps, x, y].join(' × ')} = ?`});
  return out; };
G.mixed = p => { const V = T.mixed.vals(p), {f, a, b, c, d} = p;
  const h = f === 1 ? [`곱셈을 먼저: ${b} × ${c} = ?`, `이제 앞에서부터: ${a} + ${V[0]} = ?`, `${V[1]} − ${d} = ?`]
    : f === 2 ? [`( ) 안을 먼저: ${a} + ${b} = ?`, `${V[0]} × ${c} = ?`, `${V[1]} − ${d} = ?`]
    : f === 3 ? [`나눗셈을 먼저: ${b} ÷ ${c} = ?`, `이제 앞에서부터: ${a} − ${V[0]} = ?`, `${V[1]} + ${d} = ?`]
    : [`( ) 안을 먼저: ${b} + ${c} = ?`, `${a} × ${V[0]} = ?`, `${V[1]} − ${d} = ?`];
  return V.map((v, i) => ({k: i, v, hint: h[i]})); };
const gAS = p => { const L = lcm(p.b, p.d), A = p.a * L / p.b, C = p.c * L / p.d;
  return [{k: 0, v: L, hint: `두 분모 ${p.b}와 ${p.d}의 최소공배수를 공통분모로 해요.`},
    {k: 1, v: A, hint: `분모 ${p.b}에 ${L / p.b}를 곱해 ${L}을 만들었으니, 분자 ${p.a}에도 ${L / p.b}를 곱해요.`},
    {k: 2, v: C, hint: `분모 ${p.d}에 ${L / p.d}를 곱했으니, 분자 ${p.c}에도 ${L / p.d}를 곱해요.`},
    {k: 3, v: p.add ? A + C : A - C, hint: `분모는 그대로 두고 분자끼리 ${p.add ? '더해요' : '빼요'}: ${A} ${p.add ? '+' : '−'} ${C} = ?`}]; };
G.fadd = gAS; G.fsub = gAS;
G.fmul = p => { const V = T.fmul.vals(p);
  if(p.f === 1) return [{k: 0, v: V[0], hint: `자연수는 분자에만 곱해요: ${p.n} × ${p.a} = ?`}];
  if(p.f === 2) return [{k: 0, v: V[0], hint: `분자끼리 곱해요: ${p.a} × ${p.c} = ?`}, {k: 1, v: V[1], hint: `분모끼리 곱해요: ${p.b} × ${p.d} = ?`}];
  return [{k: 0, v: V[0], hint: `대분수를 가분수로: ${p.w} × ${p.b} + ${p.a} = ?`}, {k: 1, v: V[1], hint: `분자끼리 곱해요: ${V[0]} × ${p.c} = ?`}, {k: 2, v: V[2], hint: `분모끼리 곱해요: ${p.b} × ${p.d} = ?`}]; };
G.avg = ({v, m}) => { const S2 = v.reduce((x, y) => x + y, 0); return [{k: 0, v: S2, hint: `자료 값을 모두 더해요: ${v.join(' + ')} = ?`}, {k: 1, v: m, hint: `모두 더한 수를 자료의 수 ${v.length}로 나눠요: ${S2} ÷ ${v.length} = ?`}]; };
G.round = p => { const [low, res] = T.round.vals(p), PN = ['일', '십', '백', '천', '만'], e = Math.round(Math.log10(p.p)), st = [];
  if(p.kind === '반올림') st.push({k: 0, v: low, hint: `${PN[e]}의 자리 바로 아래, ${PN[e - 1]}의 자리 숫자를 봐요.`});
  st.push({k: 1, v: res, hint: p.kind === '올림' ? `${PN[e]}의 자리 아래에 0이 아닌 수가 있으면 ${PN[e]}의 자리를 1 크게, 아래는 모두 0으로.` : p.kind === '버림' ? `${PN[e]}의 자리 아래를 모두 0으로 바꿔요.` : `바로 아래 숫자가 ${low}이니 ${low >= 5 ? '올려요' : '버려요'}.`});
  return st; };

// =====================================================================
//  더 많은 주제: 대분수 덧셈·뺄셈, 약분·통분, 둘레·넓이, 들이·무게, 시간
//  오답 보기(w)는 학생들이 자주 하는 실수에서 골라요.
// =====================================================================
const mxs = (w, n, d) => `<span class="mx">${w}${fr(n, d)}</span>`;
const nz = arr => arr.filter(x => Number.isFinite(x) && x > 0);
const sw = (P, M) => ({ // 진분수(P)와 대분수(M) 유형을 섞어 써요
  make: () => (Math.random() < .5 ? M : P).make(),
  view: (p, k) => (p.mx ? M : P).view(p, k), parts: p => (p.mx ? M : P).parts(p), tip: p => (p.mx ? M : P).tip(p), vals: p => (p.mx ? M : P).vals(p)});

// ---- 대분수의 덧셈·뺄셈: 통분 → 자연수끼리·분수끼리 → 받아올림/받아내림 ----
function mixAS(add, same){
  const vals = p => { const L = lcm(p.b, p.d), A = p.a * L / p.b, C = p.c * L / p.d, V = [L, A, C];
    if(add){ V.push(p.w1 + p.w2, A + C); if(A + C >= L) V.push(p.w1 + p.w2 + 1, A + C - L); }
    else if(A < C) V.push(p.w1 - 1, A + L, p.w1 - 1 - p.w2, A + L - C);
    else V.push(p.w1 - p.w2, A - C);
    return V; };
  return {
    make: () => { let [b, d] = denPick();
      if(same) b = d = pk([4, 5, 6, 8, 10, 12]);
      const a = cop(b), c = cop(d); if(!same && (gcd(a, b) > 1 || gcd(c, d) > 1)) return null;
      const w1 = add ? ri(1, 5) : ri(3, 7), w2 = add ? ri(1, 4) : ri(1, w1 - 2), L = lcm(b, d), A = a * L / b, C = c * L / d;
      if(A + C === L && add) return null; if(!add && A === C) return null;
      return {mx: 1, w1, a, b, w2, c, d, add}; },
    vals,
    view: (p, k) => { const V = vals(p), s = i => slot(i, k, V[i]), s0 = k === 0 ? BE : s(0), op = add ? '+' : '−', L = V[0], done = k === null || k === undefined;
      const lines = [`${mxs(p.w1, p.a, p.b)} ${op} ${mxs(p.w2, p.c, p.d)}`];
      if(p.b !== p.d) lines.push(`= ${mxs(p.w1, s(1), s(0))} ${op} ${mxs(p.w2, s(2), s0)}`);
      let cap = p.b !== p.d ? `분모 ${p.b}, ${p.d}를 통분한 뒤 ` : '';
      const Ld = k === 0 ? BE : L, Lf = k === 0 ? fr(BE, BE) : fr(L, L);
      if(add){ lines.push(`= ${mxs(s(3), s(4), Ld)}`); cap += '자연수끼리, 분수끼리 더해요.';
        if(V.length > 5){ lines.push(`= ${mxs(s(5), s(6), Ld)}`); cap += ` 분수 부분이 ${Lf} = 1을 넘으면 자연수로 1 받아올려요.`; } }
      else if(V.length > 5){ lines.push(`= ${mxs(s(3), s(4), Ld)} − ${mxs(p.w2, V[2], Ld)}`, `= ${mxs(s(5), s(6), Ld)}`); cap += `분수끼리 뺄 수 없으면 자연수 1을 ${Lf}로 바꿔 받아내려요.`; }
      else { lines.push(`= ${mxs(s(3), s(4), Ld)}`); cap += '자연수끼리, 분수끼리 빼요.'; }
      const n = V[V.length - 1], r = F(n, L); if(done && r.d !== L) lines.push(`= ${mxs(V[V.length - 2], r.n, r.d)}`);
      return steps(lines) + `<div class="wk-cap">${cap}</div>`; },
    parts: p => { const V = vals(p), [L, A, C] = V, ps = [];
      if(p.b !== p.d) ps.push({k: 0, v: L, w: nz([p.b * p.d === L ? L * 2 : p.b * p.d, p.b + p.d, Math.max(p.b, p.d)]), ask: '공통분모 ?는?'},
        {k: 1, v: A, w: nz([p.a, A + 1, p.a + L - p.b])}, {k: 2, v: C, w: nz([p.c, C + 1, p.c + L - p.d])});
      if(add){ ps.push({k: 3, v: V[3], w: nz([p.w1 * p.w2, V[3] + 1, V[3] - 1])}, {k: 4, v: V[4], w: nz([p.a + p.c, V[4] + L, V[4] - 1, V[4] + 1])});
        if(V.length > 5) ps.push({k: 5, v: V[5], w: nz([V[3], V[5] + 1, V[4]])}, {k: 6, v: V[6], w: nz([V[4], V[6] + 1, L - V[6], V[4] - 10])}); }
      else if(V.length > 5) ps.push({k: 3, v: V[3], w: nz([p.w1, p.w1 - 2, p.w1 + 1])}, {k: 4, v: V[4], w: nz([A + 10, A, L, A + 1])},
        {k: 5, v: V[5], w: nz([p.w1 - p.w2, V[5] + 1, V[5] - 1])}, {k: 6, v: V[6], w: nz([C - A, A + 10 - C, V[6] + 1, L - V[6]])});
      else ps.push({k: 3, v: V[3], w: nz([p.w1 + p.w2, V[3] + 1, V[3] - 1])}, {k: 4, v: V[4], w: nz([A + C, Math.abs(p.a - p.c), V[4] + 1, V[4] - 1])});
      return ps; },
    tip: () => add ? '자연수는 자연수끼리, 분수는 분수끼리 더해요. 분수 부분이 1과 같거나 크면 자연수로 받아올려요.'
      : '자연수끼리, 분수끼리 빼요. 분수끼리 뺄 수 없으면 자연수에서 1을 받아내려 분수로 바꿔요 (1 = 분모/분모).'
  };
}
const MX = {fadd: mixAS(true), fsub: mixAS(false), fsameA: mixAS(true, true), fsameS: mixAS(false, true)};
T.fadd = sw(T.fadd, MX.fadd); T.fsub = sw(T.fsub, MX.fsub);
T.fsame = {make: () => (Math.random() < .5 ? MX.fsameA : MX.fsameS).make(), view: (p, k) => MX[p.add ? 'fsameA' : 'fsameS'].view(p, k),
  parts: p => MX[p.add ? 'fsameA' : 'fsameS'].parts(p), tip: p => MX[p.add ? 'fsameA' : 'fsameS'].tip(p)};
const gMix = p => { const M = p.b === p.d ? MX[p.add ? 'fsameA' : 'fsameS'] : MX[p.add ? 'fadd' : 'fsub'], V = M.vals(p), [L, A, C] = V, st = [];
  if(p.b !== p.d) st.push({k: 0, v: L, hint: `두 분모 ${p.b}와 ${p.d}의 최소공배수를 공통분모로 해요.`},
    {k: 1, v: A, hint: `분모 ${p.b}에 ${L / p.b}를 곱했으니 분자 ${p.a}에도 ${L / p.b}를 곱해요. 자연수 ${p.w1}는 그대로예요.`},
    {k: 2, v: C, hint: `분모 ${p.d}에 ${L / p.d}를 곱했으니 분자 ${p.c}에도 ${L / p.d}를 곱해요.`});
  if(p.add){ st.push({k: 3, v: V[3], hint: `자연수끼리 더해요: ${p.w1} + ${p.w2} = ?`}, {k: 4, v: V[4], hint: `분수끼리, 분자만 더해요: ${A} + ${C} = ?`});
    if(V.length > 5) st.push({k: 5, v: V[5], hint: `분자 ${V[4]}가 분모 ${L}보다 크거나 같아요. ${fr(L, L)} = 1을 자연수로 받아올려요: ${V[3]} + 1 = ?`}, {k: 6, v: V[6], hint: `남은 분자: ${V[4]} − ${L} = ?`}); }
  else if(V.length > 5) st.push({k: 3, v: V[3], hint: `분자 ${A}에서 ${C}를 뺄 수 없어요. 자연수 ${p.w1}에서 1을 빌려와요: ${p.w1} − 1 = ?`},
    {k: 4, v: V[4], hint: `빌려온 1은 ${fr(L, L)}이에요 (10이 아니에요!). ${A} + ${L} = ?`}, {k: 5, v: V[5], hint: `자연수끼리 빼요: ${V[3]} − ${p.w2} = ?`}, {k: 6, v: V[6], hint: `분자끼리 빼요: ${V[4]} − ${C} = ?`});
  else st.push({k: 3, v: V[3], hint: `자연수끼리 빼요: ${p.w1} − ${p.w2} = ?`}, {k: 4, v: V[4], hint: `분자끼리 빼요: ${A} − ${C} = ?`});
  return st; };

// ---- 약분: 최대공약수로 분자·분모를 나눠요 ----
T.reduce = {
  make: () => { const q = pk([3, 4, 5, 6, 8, 10, 12]), p = ri(1, q - 1); if(gcd(p, q) > 1) return null; const g = pk([4, 6, 8, 9, 10, 12]); return {n: p * g, d: q * g, g, p, q}; },
  vals: x => [x.g, x.p, x.q],
  view: (x, k) => { const s = i => S1(i, k, [x.g, x.p, x.q][i]);
    return steps([`${fr(x.n, x.d)} = ${fr(`${x.n} ÷ ${s(0)}`, `${x.d} ÷ ${s(0)}`)} = ${fr(s(1), s(2))}`]) +
      `<div class="wk-cap">${x.n}와 ${x.d}의 최대공약수 ${S1(0, k, x.g)}(으)로 분자와 분모를 함께 나누면 기약분수가 돼요.</div>`; },
  parts: x => { const cd = divisors2(x.g).filter(v => v > 1 && v < x.g);
    return [{k: 0, v: x.g, w: nz([cd[0], cd[cd.length - 1], x.d - x.n, x.g * 2]), ask: '최대공약수 ?는?'},
      {k: 1, v: x.p, w: nz([x.n - x.g, x.p + 1, x.n / (cd[0] || 2)])}, {k: 2, v: x.q, w: nz([x.d - x.g, x.q + 1, x.d / (cd[0] || 2)])}]; },
  tip: () => '분자와 분모를 같은 수로 나눠야 해요(빼면 안 돼요). 최대공약수로 나누면 한 번에 기약분수가 돼요.'
};
function divisors2(n){ const r = []; for(let i = 1; i <= n; i++) if(n % i === 0) r.push(i); return r; }
G.reduce = x => [{k: 0, v: x.g, hint: `${x.n}와 ${x.d}를 함께 나눌 수 있는 가장 큰 수를 찾아요.`}, {k: 1, v: x.p, hint: `분자를 나눠요: ${x.n} ÷ ${x.g} = ?`}, {k: 2, v: x.q, hint: `분모도 똑같이 나눠요: ${x.d} ÷ ${x.g} = ?`}];

// ---- 통분: 최소공배수를 공통분모로, 분모에 곱한 수를 분자에도 ----
T.common = {
  make: () => { const [B, D] = denPick();
    const a = cop(B), c = cop(D); if(gcd(a, B) > 1 || gcd(c, D) > 1) return null; return {a, b: B, c, d: D}; },
  vals: p => { const L = lcm(p.b, p.d); return [L, L / p.b, p.a * L / p.b, L / p.d, p.c * L / p.d]; },
  view: (p, k) => { const V = T.common.vals(p), s = i => S1(i, k, V[i]), s0 = k === 0 ? BE : s(0);
    return steps([`(${fr(p.a, p.b)}, ${fr(p.c, p.d)})`, `= (${fr(`${p.a} × ${s(1)}`, `${p.b} × ${s(1)}`)}, ${fr(`${p.c} × ${s(3)}`, `${p.d} × ${s(3)}`)})`, `= (${fr(s(2), s(0))}, ${fr(s(4), s0)})`]) +
      `<div class="wk-cap">공통분모는 ${p.b}와 ${p.d}의 최소공배수예요. 분모에 곱한 수를 분자에도 똑같이 곱해요.</div>`; },
  parts: p => { const [L, m1, A, m2, C] = T.common.vals(p);
    return [{k: 0, v: L, w: nz([p.b * p.d === L ? L * 2 : p.b * p.d, p.b + p.d, Math.max(p.b, p.d)]), ask: '가장 작은 공통분모 ?는?'},
      {k: 1, v: m1, w: nz([L - p.b, m1 + 1, p.d])}, {k: 2, v: A, w: nz([p.a, p.a + L - p.b, A + 1])},
      {k: 3, v: m2, w: nz([L - p.d, m2 + 1, p.b])}, {k: 4, v: C, w: nz([p.c, p.c + L - p.d, C + 1])}]; },
  tip: () => '분모만 바꾸면 안 돼요. 분모에 곱한 수만큼 분자에도 곱해야 크기가 같아요.'
};
G.common = p => { const [L, m1, A, m2, C] = T.common.vals(p);
  return [{k: 0, v: L, hint: `${p.b}와 ${p.d}의 공배수 중 가장 작은 수를 찾아요.`}, {k: 1, v: m1, hint: `${p.b} × ? = ${L}`}, {k: 2, v: A, hint: `분자에도 같은 수를 곱해요: ${p.a} × ${m1} = ?`},
    {k: 3, v: m2, hint: `${p.d} × ? = ${L}`}, {k: 4, v: C, hint: `분자에도 같은 수를 곱해요: ${p.c} × ${m2} = ?`}]; };

// ---- 둘레 ----
const PN = {3: '정삼각형', 4: '정사각형', 5: '정오각형', 6: '정육각형', 8: '정팔각형'};
T.perim = {
  make: () => Math.random() < .6 ? (() => { const w = ri(5, 25), h = ri(3, 18); return w === h ? null : {t: 'rect', w, h}; })() : {t: 'reg', n: pk([3, 5, 6, 8]), s: ri(3, 15)},
  view: (p, k) => { const s = (i, v) => slot(i, k, v);
    if(p.t === 'rect') return steps([`(가로 + 세로) × 2`, `= (${p.w} + ${p.h}) × 2`, `= ${s(0, p.w + p.h)} × 2`, `= ${s(1, 2 * (p.w + p.h))} (cm)`]) + `<div class="wk-cap">가로 ${p.w} cm, 세로 ${p.h} cm인 직사각형: 가로와 세로가 2번씩 있어요.</div>`;
    return steps([`(한 변) × (변의 수)`, `= ${p.s} × ${p.n}`, `= ${s(0, p.s * p.n)} (cm)`]) + `<div class="wk-cap">한 변이 ${p.s} cm인 ${PN[p.n]}: 변 ${p.n}개의 길이가 모두 같아요.</div>`; },
  parts: p => p.t === 'rect' ? [{k: 0, v: p.w + p.h, w: nz([p.w * p.h, p.w + p.h + 1, p.w * 2])}, {k: 1, v: 2 * (p.w + p.h), w: nz([p.w * p.h, p.w + p.h, 2 * p.w + p.h, 4 * p.w])}]
    : [{k: 0, v: p.s * p.n, w: nz([p.s * 4, p.s + p.n, p.s * (p.n - 1), p.s * p.s])}],
  tip: p => p.t === 'rect' ? '둘레는 테두리의 길이예요. 가로 × 세로(넓이)와 헷갈리지 말아요!' : '정다각형은 모든 변의 길이가 같아요. 한 변 × 변의 수!'
};
G.perim = p => p.t === 'rect' ? [{k: 0, v: p.w + p.h, hint: `가로와 세로를 하나씩 더해요: ${p.w} + ${p.h} = ?`}, {k: 1, v: 2 * (p.w + p.h), hint: `가로와 세로는 2번씩 있으니 2를 곱해요: ${p.w + p.h} × 2 = ?`}]
  : [{k: 0, v: p.s * p.n, hint: `${PN[p.n]}은 변이 ${p.n}개예요: ${p.s} × ${p.n} = ?`}];

// ---- 넓이 ----
T.area = {
  make: () => { const t = pk(['rect', 'para', 'tri', 'tri', 'rhom', 'trap', 'trap']);
    if(t === 'rect'){ const w = ri(4, 18), h = ri(3, 12); return w === h ? null : {t, w, h}; }
    if(t === 'para'){ const [o, h, s] = pk(TRI3); return {t, b: ri(o + 2, o + 12), h, s}; }
    if(t === 'tri'){ const [o, h, s] = pk(TRI3), b = ri(o + 2, o + 12); return (b * h) % 2 ? null : {t, b, h, s}; }
    if(t === 'rhom'){ const p = 2 * ri(3, 10), q = 2 * ri(2, 8); return p === q ? null : {t, p, q}; }
    const a = ri(3, 10), b = a + ri(2, 8), h = ri(3, 10); return ((a + b) * h) % 2 ? null : {t, a, b, h}; },
  vals: p => p.t === 'rect' ? [p.w * p.h] : p.t === 'para' ? [p.b * p.h] : p.t === 'tri' ? [p.b * p.h, p.b * p.h / 2] : p.t === 'rhom' ? [p.p * p.q, p.p * p.q / 2] : [p.a + p.b, (p.a + p.b) * p.h, (p.a + p.b) * p.h / 2],
  view: (p, k) => { const V = T.area.vals(p), s = i => slot(i, k, V[i]), u = ' (cm²)';
    if(p.t === 'rect') return steps(['(가로) × (세로)', `= ${p.w} × ${p.h}`, `= ${s(0)}${u}`]) + `<div class="wk-cap">가로 ${p.w} cm, 세로 ${p.h} cm인 직사각형</div>`;
    if(p.t === 'para') return steps(['(밑변) × (높이)', `= ${p.b} × ${p.h}`, `= ${s(0)}${u}`]) + `<div class="wk-cap">밑변 ${p.b} cm, 높이 ${p.h} cm, 비스듬한 변 ${p.s} cm인 평행사변형. 비스듬한 변은 높이가 아니에요!</div>`;
    if(p.t === 'tri') return steps(['(밑변) × (높이) ÷ 2', `= ${p.b} × ${p.h} ÷ 2`, `= ${s(0)} ÷ 2`, `= ${s(1)}${u}`]) + `<div class="wk-cap">밑변 ${p.b} cm, 높이 ${p.h} cm, 비스듬한 변 ${p.s} cm인 삼각형. 평행사변형의 반이라서 ÷ 2!</div>`;
    if(p.t === 'rhom') return steps(['(한 대각선) × (다른 대각선) ÷ 2', `= ${p.p} × ${p.q} ÷ 2`, `= ${s(0)} ÷ 2`, `= ${s(1)}${u}`]) + `<div class="wk-cap">두 대각선이 ${p.p} cm, ${p.q} cm인 마름모. 대각선으로 만든 직사각형의 반이에요.</div>`;
    return steps(['(윗변 + 아랫변) × (높이) ÷ 2', `= (${p.a} + ${p.b}) × ${p.h} ÷ 2`, `= ${s(0)} × ${p.h} ÷ 2`, `= ${s(1)} ÷ 2`, `= ${s(2)}${u}`]) + `<div class="wk-cap">윗변 ${p.a} cm, 아랫변 ${p.b} cm, 높이 ${p.h} cm인 사다리꼴</div>`; },
  parts: p => { const V = T.area.vals(p);
    if(p.t === 'rect') return [{k: 0, v: V[0], w: nz([2 * (p.w + p.h), p.w + p.h, V[0] + p.w])}];
    if(p.t === 'para') return [{k: 0, v: V[0], w: nz([p.b * p.s, V[0] / 2 | 0, 2 * (p.b + p.s), p.b + p.h])}];
    if(p.t === 'tri') return [{k: 0, v: V[0], w: nz([p.b * p.s, p.b + p.h, V[0] + p.b])}, {k: 1, v: V[1], w: nz([V[0], V[0] * 2, p.b * p.s / 2 % 1 ? p.b * p.s : p.b * p.s / 2, V[1] + 1])}];
    if(p.t === 'rhom') return [{k: 0, v: V[0], w: nz([p.p + p.q, 2 * (p.p + p.q), V[0] + 1])}, {k: 1, v: V[1], w: nz([V[0], V[0] * 2, V[0] / 4 % 1 ? V[1] + 1 : V[0] / 4])}];
    return [{k: 0, v: V[0], w: nz([p.b - p.a, p.a * p.b, V[0] + 1])}, {k: 1, v: V[1], w: nz([V[0] + p.h, p.a + p.b * p.h, V[1] + p.h])}, {k: 2, v: V[2], w: nz([V[1], p.b * p.h, V[2] + 1, V[1] * 2])}]; },
  tip: p => p.t === 'rect' ? '넓이는 가로 × 세로, 둘레는 (가로 + 세로) × 2. 헷갈리지 말아요!' : p.t === 'para' ? '높이는 밑변과 수직인 선분이에요. 비스듬한 변을 곱하면 안 돼요.' : '÷ 2를 잊지 말아요! 삼각형·마름모·사다리꼴은 모두 어떤 사각형의 반이에요.'
};
const TRI3 = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]];
G.area = p => { const V = T.area.vals(p);
  if(p.t === 'rect') return [{k: 0, v: V[0], hint: `가로 × 세로: ${p.w} × ${p.h} = ?`}];
  if(p.t === 'para') return [{k: 0, v: V[0], hint: `밑변 × 높이: ${p.b} × ${p.h} = ?  (비스듬한 변 ${p.s} cm는 쓰지 않아요)`}];
  if(p.t === 'tri') return [{k: 0, v: V[0], hint: `먼저 밑변 × 높이: ${p.b} × ${p.h} = ?`}, {k: 1, v: V[1], hint: `삼각형은 평행사변형의 반이에요: ${V[0]} ÷ 2 = ?`}];
  if(p.t === 'rhom') return [{k: 0, v: V[0], hint: `두 대각선을 곱해요: ${p.p} × ${p.q} = ?`}, {k: 1, v: V[1], hint: `마름모는 그 직사각형의 반이에요: ${V[0]} ÷ 2 = ?`}];
  return [{k: 0, v: V[0], hint: `윗변과 아랫변을 더해요: ${p.a} + ${p.b} = ?`}, {k: 1, v: V[1], hint: `높이를 곱해요: ${V[0]} × ${p.h} = ?`}, {k: 2, v: V[2], hint: `사다리꼴 두 개를 붙이면 평행사변형이니 반으로: ${V[1]} ÷ 2 = ?`}]; };

// ---- 길이·들이·무게 단위 ----
const UNITS = [['km', 'm', 1000], ['L', 'mL', 1000], ['kg', 'g', 1000], ['cm', 'mm', 10]];
T.unit = {
  make: () => { const [U, u, m] = pk(UNITS), a = ri(1, 9), b = m === 10 ? ri(1, 9) : ri(5, 950); return {U, u, m, a, b, rev: Math.random() < .4}; },
  view: (p, k) => { const s = (i, v) => slot(i, k, v), v = p.a * p.m + p.b;
    if(p.rev) return steps([`${N(v)} ${p.u}`, `= ${s(0, N(p.a * p.m))} ${p.u} + ${p.b} ${p.u}`, `= ${s(1, p.a)} ${p.U} ${p.b} ${p.u}`]) + `<div class="wk-cap">1 ${p.U} = ${N(p.m)} ${p.u}. ${N(p.m)} ${p.u}씩 묶어 ${p.U}로 바꿔요.</div>`;
    return steps([`${p.a} ${p.U} ${p.b} ${p.u}`, `= ${s(0, N(p.a * p.m))} ${p.u} + ${p.b} ${p.u}`, `= ${s(1, N(v))} ${p.u}`]) + `<div class="wk-cap">1 ${p.U} = ${N(p.m)} ${p.u}이니까 ${p.a} ${p.U} = ${p.a} × ${N(p.m)} ${p.u}</div>`; },
  parts: p => { const v = p.a * p.m + p.b, big = p.m === 1000;
    if(p.rev) return [{k: 0, v: p.a * p.m, w: nz(big ? [p.a * 100, p.a * 10, p.a * 10000] : [p.a, p.a * 100, p.a * 1000])}, {k: 1, v: p.a, w: nz([p.a * 10, p.a + 1, p.a - 1, Math.floor(v / 100)])}];
    return [{k: 0, v: p.a * p.m, w: nz(big ? [p.a * 100, p.a * 10, p.a * 10000] : [p.a, p.a * 100, p.a * 1000])},
      {k: 1, v, w: nz(big ? [p.a * 100 + p.b, Number(`${p.a}${p.b}`), p.a * 1000 + p.b * 10, p.a + p.b] : [p.a * 100 + p.b, p.a + p.b, Number(`${p.a}${p.b}`) === v ? v + 10 : Number(`${p.a}${p.b}`)])}]; },
  tip: p => p.m === 1000 ? `1 ${p.U} = 1000 ${p.u}예요 (100이 아니에요!). 1 km = 1000 m, 1 L = 1000 mL, 1 kg = 1000 g.` : '1 cm = 10 mm예요.'
};
G.unit = p => { const v = p.a * p.m + p.b;
  return p.rev ? [{k: 0, v: p.a * p.m, hint: `${N(v)} ${p.u}에서 ${N(p.m)} ${p.u}씩 묶을 수 있는 만큼: ${N(v)} − ${p.b} = ?`}, {k: 1, v: p.a, hint: `${N(p.a * p.m)} ${p.u}는 ${N(p.m)} ${p.u}가 몇 번? = 몇 ${p.U}?`}]
    : [{k: 0, v: p.a * p.m, hint: `1 ${p.U} = ${N(p.m)} ${p.u}이니까 ${p.a} × ${N(p.m)} = ?`}, {k: 1, v, hint: `남은 ${p.b} ${p.u}를 더해요: ${N(p.a * p.m)} + ${p.b} = ?`}]; };

// ---- 시간의 계산 (시간 | 분 세로셈, 60분 = 1시간) ----
function tgrid(rows){ // rows: [op, 시간, 분, 줄]
  let h = '<table class="vc vl-t"><tbody><tr><td class="vc-g"></td><td class="vc-n">시간</td><td class="vc-n">분</td></tr>';
  rows.forEach(([op, a, b, line]) => { h += `<tr><td class="vc-g${line ? ' vc-u' : ''}">${op || ''}</td><td class="vl-tc${line ? ' vc-u' : ''}">${a}</td><td class="vl-tc${line ? ' vc-u' : ''}">${b}</td></tr>`; });
  return h + '</tbody></table>';
}
T.time = {
  make: () => { const t = pk(['add', 'add', 'sub', 'sub', 'min']);
    if(t === 'add'){ const h1 = ri(1, 4), m1 = ri(15, 55), h2 = ri(1, 3), m2 = ri(20, 55); return m1 + m2 < 60 || m1 + m2 === 60 ? null : {t, h1, m1, h2, m2}; }
    if(t === 'sub'){ const h1 = ri(3, 6), m1 = ri(5, 40), h2 = ri(1, h1 - 1), m2 = ri(m1 + 5, 55); return {t, h1, m1, h2, m2}; }
    return {t, h: ri(1, 4), m: ri(5, 55)}; },
  vals: p => p.t === 'add' ? [p.m1 + p.m2, p.m1 + p.m2 - 60, p.h1 + p.h2 + 1] : p.t === 'sub' ? [p.m1 + 60, p.m1 + 60 - p.m2, p.h1 - 1 - p.h2] : [p.h * 60, p.h * 60 + p.m],
  view: (p, k) => { const V = T.time.vals(p), s = i => S1(i, k, V[i]);
    if(p.t === 'add') return tgrid([['', p.h1, p.m1], ['+', p.h2, p.m2, 1], ['', p.h1 + p.h2, s(0)], ['', s(2), s(1)]]) +
      `<div class="wk-cap">분끼리 더해 ${S1(0, k, V[0])}분. 60분은 1시간으로 받아올려요 → 분은 ${S1(1, k, V[1])}분, 시간은 1 커져요.</div>`;
    if(p.t === 'sub') return tgrid([['', `<i class="vl-b">${p.h1 - 1}</i>`, `<i class="vl-b">${s(0)}</i>`], ['', `<s>${p.h1}</s>`, `<s>${p.m1}</s>`], ['−', p.h2, p.m2, 1], ['', s(2), s(1)]]) +
      `<div class="wk-cap">${p.m1}분에서 ${p.m2}분을 뺄 수 없어요. 1시간을 60분으로 받아내려요 (100분이 아니에요!).</div>`;
    return steps([`${p.h}시간 ${p.m}분`, `= ${p.h} × 60분 + ${p.m}분`, `= ${s(0)}분 + ${p.m}분`, `= ${s(1)}분`]) + '<div class="wk-cap">1시간 = 60분이에요.</div>'; },
  parts: p => { const V = T.time.vals(p);
    if(p.t === 'add') return [{k: 0, v: V[0], w: nz([V[0] + 1, V[0] - 10, p.m1 + p.m2 + 60])}, {k: 1, v: V[1], w: nz([V[0], V[0] - 100, V[0] - 50, V[1] + 1])}, {k: 2, v: V[2], w: nz([p.h1 + p.h2, V[2] + 1, p.h1 * p.h2])}];
    if(p.t === 'sub') return [{k: 0, v: V[0], w: nz([p.m1 + 100, p.m1 + 10, p.m1, V[0] + 1])}, {k: 1, v: V[1], w: nz([p.m1 + 100 - p.m2, p.m2 - p.m1, V[1] + 1, V[1] - 1])}, {k: 2, v: V[2], w: nz([p.h1 - p.h2, p.h1 - 1, V[2] - 1, V[2] + 1])}];
    return [{k: 0, v: V[0], w: nz([p.h * 100, p.h * 10, V[0] + 60])}, {k: 1, v: V[1], w: nz([p.h * 100 + p.m, p.h * 10 + p.m, V[1] + 1, p.h + p.m])}]; },
  tip: () => '시간은 60분마다 1시간이에요. 받아올림·받아내림할 때 100이 아니라 60을 써요!'
};
G.time = p => { const V = T.time.vals(p);
  if(p.t === 'add') return [{k: 0, v: V[0], hint: `분끼리 더해요: ${p.m1} + ${p.m2} = ?`}, {k: 1, v: V[1], hint: `${V[0]}분은 60분이 넘어요. 60분을 1시간으로 바꾸고 남은 분: ${V[0]} − 60 = ?`}, {k: 2, v: V[2], hint: `시간끼리 더하고 받아올린 1시간도 더해요: ${p.h1} + ${p.h2} + 1 = ?`}];
  if(p.t === 'sub') return [{k: 0, v: V[0], hint: `${p.m1}분에서 ${p.m2}분을 못 빼요. 1시간을 60분으로 바꿔 더해요: ${p.m1} + 60 = ?`}, {k: 1, v: V[1], hint: `분끼리 빼요: ${V[0]} − ${p.m2} = ?`}, {k: 2, v: V[2], hint: `1시간을 빌려줬으니 ${p.h1 - 1}시간에서 빼요: ${p.h1 - 1} − ${p.h2} = ?`}];
  return [{k: 0, v: V[0], hint: `1시간 = 60분: ${p.h} × 60 = ?`}, {k: 1, v: V[1], hint: `남은 ${p.m}분을 더해요: ${V[0]} + ${p.m} = ?`}]; };
const gF = G.fadd; G.fadd = p => p.mx ? gMix(p) : gF(p); G.fsub = p => p.mx ? gMix(p) : gF(p); G.fsame = gMix;


// =====================================================================
const once = k => { const seen = {}; return (i, kk, v) => { const r = slot(i, kk, v); if(i === kk){ if(seen[i]) return BE; seen[i] = 1; } return r; }; };
let S1 = slot; // view마다 다시 만들어요(같은 칸의 ?는 처음 한 곳에만)
//  3·4·6학년 단계 풀이
// =====================================================================
const qn = (i, k, v) => slot(i, k, v);
// ---- 세 자리 수의 덧셈·뺄셈: 일의 자리부터 한 자리씩 ----
T.add3 = {
  make: () => { const add = Math.random() < .5;
    if(add){ const a = ri(125, 689), b = ri(117, 899); if(a + b > 999 || ((a % 10) + (b % 10) < 10 && Math.floor(a / 10) % 10 + Math.floor(b / 10) % 10 < 10)) return null; return {a, b, add}; }
    const a = ri(312, 951), b = ri(118, a - 100); if(a % 10 >= b % 10 && Math.floor(a / 10) % 10 >= Math.floor(b / 10) % 10) return null; return {a, b, add}; },
  vals: ({a, b, add}) => { const r = add ? a + b : a - b; return [r % 10, Math.floor(r / 10) % 10, Math.floor(r / 100)]; },
  view: (p, k) => { const V = T.add3.vals(p), r = p.add ? p.a + p.b : p.a - p.b, L = String(Math.max(p.a, r)).length;
    const row = k === null || k === undefined ? String(r) : (() => { let s = ''; for(let i = L - 1; i >= 0; i--){ const d = i < 3 ? V[i] : Math.floor(r / 10 ** i) % 10; s += i < k ? '_' : i === k ? '?' : String(d); } return s; })();
    const cells = row.split('').reverse().map((ch, i) => ch === '_' ? '?' : ch);
    const shown = k === null || k === undefined ? String(r) : String(r).split('').map((d, idx, arr) => { const i = arr.length - 1 - idx; return i < k ? d : i === k ? '?' : '_'; }).join('');
    return grid([{t: p.a}, {t: p.b, op: p.add ? '+' : '−', line: true}, {t: shown, note: k === null || k === undefined ? '' : '← 일의 자리부터'}]) +
      `<div class="wk-cap">${p.add ? '같은 자리끼리 더하고, 10이 되면 바로 윗자리로 1을 받아올려요.' : '같은 자리끼리 빼고, 뺄 수 없으면 윗자리에서 10을 받아내려요(윗자리는 1 작아져요).'}</div>`; },
  parts: p => { const V = T.add3.vals(p), A = digs(p.a).reverse(), B = digs(p.b).reverse(), PN = ['일', '십', '백'];
    return [0, 1, 2].filter(i => i < String(p.add ? p.a + p.b : p.a - p.b).length).map(i => ({k: i, v: V[i], w: nz([p.add ? ((A[i] || 0) + (B[i] || 0)) % 10 === V[i] ? V[i] + 1 : ((A[i] || 0) + (B[i] || 0)) % 10 : Math.abs((A[i] || 0) - (B[i] || 0)), (V[i] + 1) % 10 || 9, (V[i] + 9) % 10 || 1, V[i] + 10]), ask: `${PN[i]}의 자리 숫자 ?는?`})); },
  tip: p => p.add ? '받아올린 1을 윗자리 계산에 꼭 더해요!' : '받아내린 자리는 10을 더해서 빼고, 윗자리는 1 작아진 수로 계산해요.'
};
const digs = n => String(n).split('').map(Number);
G.add3 = p => { const A = digs(p.a).reverse(), B = digs(p.b).reverse(), V = T.add3.vals(p), PN = ['일', '십', '백'], st = []; let c = 0;
  for(let i = 0; i < String(p.add ? p.a + p.b : p.a - p.b).length; i++){
    if(p.add){ const s = (A[i] || 0) + (B[i] || 0) + c; st.push({k: i, v: V[i], hint: `${PN[i]}의 자리: ${A[i] || 0} + ${B[i] || 0}${c ? ' + 받아올린 1' : ''} = ${s}${s >= 10 ? ` → ${s % 10}을 쓰고 1을 윗자리로` : ''}`}); c = s >= 10 ? 1 : 0; }
    else { let x = (A[i] || 0) - c, y = B[i] || 0, bor = x < y; st.push({k: i, v: V[i], hint: `${PN[i]}의 자리: ${c && A[i] === 0 ? `윗자리에서 10을 받고, 아랫자리에 빌려준 1을 빼면 9예요. 9 − ${y}` : `${c ? `(받아내려 줘서 ${A[i]} − 1 = ${x}) ` : ''}${bor ? `${x}에서 ${y}를 뺄 수 없으니 10을 받아내려 ${x + 10} − ${y}` : `${x} − ${y}`}`} = ?`}); c = bor ? 1 : 0; } }
  return st; };

// ---- 곱셈 (두 자리×한 자리, 세 자리×한 자리, 두 자리×두 자리): 같은 세로셈 ----
const mulT = make => ({make, view: T.mul.view, tip: T.mul.tip,
  parts: p => { const o = p.b % 10, t = Math.floor(p.b / 10);
    if(!t) return [{k: 0, v: p.a * p.b, w: nz([digs(p.a).reverse().reduce((r, d, i) => r + ((d * p.b) % 10) * 10 ** i, 0), Math.floor(p.a / 10) * p.b + (p.a % 10) * p.b, p.a * p.b + 10, p.a * (p.b + 1)]), ask: '곱은?'}];
    return T.mul.parts(p); }});
T.mul21 = mulT(() => { const a = ri(12, 49), b = ri(2, 9); return a % 10 && (a % 10) * b >= 10 ? {a, b} : null; });
T.mul3 = mulT(() => Math.random() < .5 ? (() => { const a = ri(112, 489); return a % 10 ? {a, b: ri(2, 9)} : null; })() : (() => { const a = ri(12, 49), b = ri(12, 39); return a % 10 && b % 10 ? {a, b} : null; })());
G.mul21 = G.mul; G.mul3 = G.mul;
// ---- 나눗셈 (÷ 한 자리) ----
T.div3 = {make: () => { const b = ri(2, 9), q = Math.random() < .5 ? ri(21, 99) : ri(11, 19), r = Math.random() < .6 ? ri(1, b - 1) : 0, a = b * q + r; return a <= 999 && a >= 20 ? {a, b} : null; },
  view: T.div.view, parts: p => T.div.parts(p).filter(x => !(x.k !== 0 && x.v === 0 && x.ask === '나머지는?') ), tip: T.div.tip};
G.div3 = G.div;
// ---- 곱셈구구로 나눗셈 ----
T.divbase = {make: () => { const b = ri(2, 9), q = ri(2, 9); return {a: b * q, b, q}; },
  view: (p, k) => steps([`${p.a} ÷ ${p.b} = ${S1(1, k, p.q)}`, `<span style="font-size:.85em;color:#55678f">곱셈구구로: ${p.b} × ${S1(0, k, p.q)} = ${p.a}</span>`]) + '<div class="wk-cap">나눗셈의 몫은 곱셈구구에서 찾아요.</div>',
  parts: p => [{k: 0, v: p.q, w: nz([p.q + 1, p.q - 1, p.a - p.b])}],
  tip: () => '나누는 수의 단 곱셈구구에서 나누어지는 수가 나오는 곳을 찾아요.'};
G.divbase = p => [{k: 0, v: p.q, hint: `${p.b}의 단을 외워 봐요: ${p.b} × ? = ${p.a}`}, {k: 1, v: p.q, hint: `그래서 ${p.a} ÷ ${p.b} = ?`}];
// ---- 분수만큼은 얼마 ----
T.fracof = {make: () => { const b = pk([2, 3, 4, 5, 6, 8]), a = cop(b), k = ri(2, 6); return {n: b * k, a, b}; },
  view: (p, k) => { const one = p.n / p.b; return steps([`${p.n}의 ${fr(p.a, p.b)}`, `한 묶음: ${p.n} ÷ ${p.b} = ${S1(0, k, one)}`, `${p.a}묶음: ${S1(0, k, one)} × ${p.a} = ${S1(1, k, one * p.a)}`]) + `<div class="wk-cap">${p.n}을 똑같이 ${p.b}묶음으로 나눈 것 중 ${p.a}묶음이에요.</div>`; },
  parts: p => [{k: 0, v: p.n / p.b, w: nz([p.n - p.b, p.n * p.b, p.b])}, {k: 1, v: p.n / p.b * p.a, w: nz([p.n / p.b, p.n * p.a, p.n / p.b + p.a])}],
  tip: () => '분모만큼 똑같이 나누고(÷ 분모), 분자만큼 모아요(× 분자).'};
G.fracof = p => [{k: 0, v: p.n / p.b, hint: `${p.n}을 ${p.b}묶음으로 똑같이 나눠요: ${p.n} ÷ ${p.b} = ?`}, {k: 1, v: p.n / p.b * p.a, hint: `그중 ${p.a}묶음: ${p.n / p.b} × ${p.a} = ?`}];
// ---- 길이·들이·무게 계산 (큰 단위 | 작은 단위 세로셈) ----
function ugridT(sets){ return {
  make: () => { const [U, u, m] = pk(sets), add = Math.random() < .5, big = m === 1000, b1 = big ? 10 * ri(10, 90) : ri(1, 9), b2 = big ? 10 * ri(10, 90) : ri(1, 9), a1 = ri(2, 8), a2 = ri(1, add ? 6 : a1 - 1);
    if(add && b1 + b2 <= m) return null; if(!add && (b1 >= b2 || a1 - 1 - a2 < 1)) return null; return {U, u, m, a1, b1, a2, b2, add}; },
  vals: p => p.add ? [p.b1 + p.b2, p.b1 + p.b2 - p.m, p.a1 + p.a2 + 1] : [p.b1 + p.m, p.b1 + p.m - p.b2, p.a1 - 1 - p.a2],
  view(p, k){ const V = this.vals(p), s = i => S1(i, k, V[i]), hd = `<table class="vc vl-t"><tbody><tr><td class="vc-g"></td><td class="vc-n">${p.U}</td><td class="vc-n">${p.u}</td></tr>`;
    const R = (op, a, b, line) => `<tr><td class="vc-g${line ? ' vc-u' : ''}">${op}</td><td class="vl-tc${line ? ' vc-u' : ''}">${a}</td><td class="vl-tc${line ? ' vc-u' : ''}">${b}</td></tr>`;
    const body = p.add ? R('', p.a1, p.b1) + R('+', p.a2, p.b2, 1) + R('', p.a1 + p.a2, s(0)) + R('', s(2), s(1))
      : R('', `<i class="vl-b">${p.a1 - 1}</i>`, `<i class="vl-b">${s(0)}</i>`) + R('', `<s>${p.a1}</s>`, `<s>${p.b1}</s>`) + R('−', p.a2, p.b2, 1) + R('', s(2), s(1));
    return hd + body + '</tbody></table>' + `<div class="wk-cap">1 ${p.U} = ${N(p.m)} ${p.u}. ${p.add ? `${p.u}끼리 더해 ${N(p.m)}이 넘으면 1 ${p.U}로 받아올려요.` : `${p.u}끼리 뺄 수 없으면 1 ${p.U}를 ${N(p.m)} ${p.u}로 받아내려요 (${p.m === 1000 ? '100이' : '100이'} 아니에요!).`}</div>`; },
  parts(p){ const V = this.vals(p), big = p.m === 1000;
    return p.add ? [{k: 0, v: V[0], w: nz([V[0] + 10, V[0] - 10, V[0] + p.m])}, {k: 1, v: V[1], w: nz([V[0], big ? V[0] - 100 : V[0] - 1, V[1] + 10])}, {k: 2, v: V[2], w: nz([p.a1 + p.a2, V[2] + 1, p.a1 * p.a2])}]
      : [{k: 0, v: V[0], w: nz([p.b1 + (big ? 100 : 100), p.b1 + 10, p.b1])}, {k: 1, v: V[1], w: nz([p.b2 - p.b1, (big ? 100 : 100) + p.b1 - p.b2, V[1] + 10])}, {k: 2, v: V[2], w: nz([p.a1 - p.a2, V[2] + 1, p.a1 - 1])}]; },
  tip: p => p.m === 1000 ? `1 ${p.U} = 1000 ${p.u}예요. 받아올림·받아내림도 1000으로!` : '1 cm = 10 mm예요. 받아올림·받아내림도 10으로!'
}; }
T.unitlen = ugridT([['km', 'm', 1000], ['cm', 'mm', 10]]); T.unitvw = ugridT([['L', 'mL', 1000], ['kg', 'g', 1000]]);
const gU = function(p){ const V = (p.U === 'km' || p.U === 'cm' ? T.unitlen : T.unitvw).vals(p);
  return p.add ? [{k: 0, v: V[0], hint: `${p.u}끼리 더해요: ${p.b1} + ${p.b2} = ?`}, {k: 1, v: V[1], hint: `${N(p.m)} ${p.u}는 1 ${p.U}로 받아올려요: ${V[0]} − ${p.m} = ?`}, {k: 2, v: V[2], hint: `${p.U}끼리 더하고 받아올린 1도: ${p.a1} + ${p.a2} + 1 = ?`}]
    : [{k: 0, v: V[0], hint: `${p.b1}에서 ${p.b2}를 뺄 수 없어요. 1 ${p.U} = ${N(p.m)} ${p.u}를 받아내려요: ${p.b1} + ${p.m} = ?`}, {k: 1, v: V[1], hint: `${p.u}끼리 빼요: ${V[0]} − ${p.b2} = ?`}, {k: 2, v: V[2], hint: `1 ${p.U}를 빌려줬으니: ${p.a1} − 1 − ${p.a2} = ?`}]; };
G.unitlen = gU; G.unitvw = gU;
// ---- 원: 반지름 ↔ 지름 ----
T.circle = {make: () => { const t = pk(['d', 'r', 'n']), r = ri(2, 12); return {t, r, n: ri(2, 5)}; },
  view: (p, k) => p.t === 'd' ? steps([`(지름) = (반지름) × 2`, `= ${p.r} × 2 = ${S1(0, k, 2 * p.r)} (cm)`]) : p.t === 'r' ? steps([`(반지름) = (지름) ÷ 2`, `= ${2 * p.r} ÷ 2 = ${S1(0, k, p.r)} (cm)`])
    : steps([`원 하나의 지름: ${p.r} × 2 = ${S1(0, k, 2 * p.r)} (cm)`, `원 ${p.n}개: ${S1(0, k, 2 * p.r)} × ${p.n} = ${S1(1, k, 2 * p.r * p.n)} (cm)`]) + `<div class="wk-cap">반지름이 ${p.r} cm인 원 ${p.n}개를 한 줄로 맞닿게 그렸을 때 양 끝 사이의 길이</div>`,
  parts: p => p.t === 'n' ? [{k: 0, v: 2 * p.r, w: nz([p.r, p.r + 2, p.r * 4])}, {k: 1, v: 2 * p.r * p.n, w: nz([p.r * p.n, 2 * p.r + p.n, 2 * p.r * (p.n - 1)])}] : [{k: 0, v: p.t === 'd' ? 2 * p.r : p.r, w: nz(p.t === 'd' ? [p.r, p.r + 2, p.r * 4] : [4 * p.r, 2 * p.r, p.r + 2])}],
  tip: () => '지름은 반지름의 2배, 반지름은 지름의 반이에요.'};
G.circle = p => T.circle.parts(p).map((x, i) => ({k: x.k, v: x.v, hint: p.t === 'r' ? `지름을 반으로: ${2 * p.r} ÷ 2 = ?` : i === 0 ? `지름 = 반지름 × 2: ${p.r} × 2 = ?` : `지름 ${2 * p.r} cm가 ${p.n}개: ${2 * p.r} × ${p.n} = ?`}));
// ---- 각도: 삼각형 180°, 사각형 360° ----
T.angle = {make: () => { if(Math.random() < .5){ const a = 5 * ri(6, 22), b = 5 * ri(6, 22); return 180 - a - b >= 25 ? {t: 'tri', a, b} : null; }
    const a = 5 * ri(14, 28), b = 5 * ri(14, 28), c = 5 * ri(14, 28), d = 360 - a - b - c; return d >= 50 && d <= 170 ? {t: 'quad', a, b, c} : null; },
  view: (p, k) => p.t === 'tri' ? steps([`세 각의 합은 180°`, `알고 있는 두 각: ${p.a}° + ${p.b}° = ${S1(0, k, p.a + p.b)}°`, `나머지 한 각: 180° − ${S1(0, k, p.a + p.b)}° = ${S1(1, k, 180 - p.a - p.b)}°`]) + `<div class="wk-cap">삼각형의 두 각이 ${p.a}°, ${p.b}°일 때 나머지 한 각</div>`
    : steps([`네 각의 합은 360°`, `알고 있는 세 각: ${p.a}° + ${p.b}° + ${p.c}° = ${S1(0, k, p.a + p.b + p.c)}°`, `나머지 한 각: 360° − ${S1(0, k, p.a + p.b + p.c)}° = ${S1(1, k, 360 - p.a - p.b - p.c)}°`]) + `<div class="wk-cap">사각형의 세 각이 ${p.a}°, ${p.b}°, ${p.c}°일 때 나머지 한 각</div>`,
  parts: p => { const S = p.t === 'tri' ? p.a + p.b : p.a + p.b + p.c, T0 = p.t === 'tri' ? 180 : 360; return [{k: 0, v: S, w: nz([S + 10, S - 10, S + 5])}, {k: 1, v: T0 - S, w: nz([(p.t === 'tri' ? 360 : 180) - S, T0 - S + 10, S])}]; },
  tip: p => p.t === 'tri' ? '삼각형의 세 각의 합은 180°예요 (360°가 아니에요!).' : '사각형의 네 각의 합은 360°예요.'};
G.angle = p => { const [x, y] = T.angle.parts(p); return [{k: 0, v: x.v, hint: `알고 있는 각을 모두 더해요.`}, {k: 1, v: y.v, hint: `${p.t === 'tri' ? 180 : 360}°에서 빼요: ${p.t === 'tri' ? 180 : 360} − ${x.v} = ?`}]; };

// ----- 6학년 -----
T.fdiv1 = {make: () => { if(Math.random() < .35){ const b = pk([3, 4, 5, 6, 8]), a = ri(1, 2 * b); return a % b ? {t: 'nn', a, b} : null; } const b = pk([2, 3, 4, 5, 6, 8]), n = ri(2, 6), a = cop(b); return {t: 'fn', a, b, n}; },
  view: (p, k) => { if(p.t === 'nn') return steps([`${p.a} ÷ ${p.b}`, `= ${p.a} × ${fr(1, p.b)}`, `= ${fr(S1(0, k, p.a), S1(1, k, p.b))}`]) + '<div class="wk-cap">나누어지는 수는 분자, 나누는 수는 분모</div>';
    const r = F(p.a, p.b * p.n); return steps([`${fr(p.a, p.b)} ÷ ${p.n}`, `= ${fr(p.a, p.b)} × ${fr(1, S1(0, k, p.n))}`, `= ${fr(p.a, S1(1, k, p.b * p.n))}${(k === null || k === undefined) && r.d !== p.b * p.n ? ` = ${H(r)}` : ''}`]) + `<div class="wk-cap">÷ ${p.n}은 × ${fr(1, p.n)}과 같아요. 분모에 ${p.n}을 곱해요.</div>`; },
  parts: p => p.t === 'nn' ? [{k: 0, v: p.a, w: nz([p.b, p.a + p.b])}, {k: 1, v: p.b, w: nz([p.a, p.a * p.b])}] : [{k: 0, v: p.n, w: nz([p.a, p.b])}, {k: 1, v: p.b * p.n, w: nz([p.b + p.n, p.b, p.a * p.n])}],
  tip: () => '(분수) ÷ (자연수)는 (분수) × 1/(자연수)로 바꿔 계산해요.'};
G.fdiv1 = p => p.t === 'nn' ? [{k: 0, v: p.a, hint: `분자에는 나누어지는 수 ${p.a}를 써요.`}, {k: 1, v: p.b, hint: `분모에는 나누는 수 ${p.b}를 써요.`}] : [{k: 0, v: p.n, hint: `÷ ${p.n}을 곱셈으로: × 1/?`}, {k: 1, v: p.b * p.n, hint: `분모끼리 곱해요: ${p.b} × ${p.n} = ?`}];
T.fdiv2 = {make: () => { const [b, d] = denPick(), a = cop(b), c = cop(d); return a * d === b * c ? null : {a, b, c, d}; },
  view: (p, k) => { const r = F(p.a * p.d, p.b * p.c); return steps([`${fr(p.a, p.b)} ÷ ${fr(p.c, p.d)}`, `= ${fr(p.a, p.b)} × ${fr(S1(0, k, p.d), S1(0, k, p.c))}`, `= ${fr(S1(1, k, p.a * p.d), S1(2, k, p.b * p.c))}${(k === null || k === undefined) ? ` = ${H(r)}` : ''}`]) + '<div class="wk-cap">나누는 분수의 분자와 분모를 바꾸어 곱해요.</div>'; },
  parts: p => [{k: 1, v: p.a * p.d, w: nz([p.a * p.c, p.b * p.d, p.a + p.d])}, {k: 2, v: p.b * p.c, w: nz([p.b * p.d, p.a * p.c, p.b + p.c])}],
  tip: () => '÷ (분수)는 × (뒤집은 분수)! 앞의 분수는 그대로 둬요.'};
G.fdiv2 = p => [{k: 1, v: p.a * p.d, hint: `${fr(p.c, p.d)}를 뒤집으면 ${fr(p.d, p.c)}. 분자끼리 곱해요: ${p.a} × ${p.d} = ?`}, {k: 2, v: p.b * p.c, hint: `분모끼리 곱해요: ${p.b} × ${p.c} = ?`}];
T.ddiv1 = {make: () => { const n = ri(2, 9), q = ri(12, 99); return q % 10 ? {P: n * q, pp: pk([1, 1, 2]), n} : null; },
  view: (p, k) => { const q = p.P / p.n; return steps([`${decStr(F(p.P, 10 ** p.pp))} ÷ ${p.n}`, `소수점 없이: ${p.P} ÷ ${p.n} = ${S1(0, k, q)}`, `소수점을 그대로 올려 찍어요: ${S1(1, k, decStr(F(q, 10 ** p.pp)))}`]) + `<div class="wk-cap">나누어지는 수의 소수점 아래 자리 수(${p.pp}자리)만큼 몫에도 소수점을 찍어요.</div>`; },
  parts: p => { const q = p.P / p.n; return [{k: 0, v: q, w: nz([q + 1, q - 1, q * 10])}, {k: 1, v: decStr(F(q, 10 ** p.pp)), w: [decStr(F(q, 10 ** (p.pp + 1))), decStr(F(q * 10, 10 ** p.pp)), String(q)]}]; },
  tip: () => '자연수의 나눗셈처럼 나누고, 몫의 소수점은 나누어지는 수의 소수점 바로 위에!'};
G.ddiv1 = p => [{k: 0, v: p.P / p.n, hint: `소수점을 잠시 지우고 ${p.P} ÷ ${p.n} = ?`}, {k: 1, v: decStr(F(p.P / p.n, 10 ** p.pp)), hint: `나누어지는 수가 소수 ${p.pp}자리니까 몫도 소수 ${p.pp}자리로: ?`}];
T.ddiv2 = {make: () => { const y = ri(2, 9), q = ri(2, 19); return q % 10 ? {Xi: y * q, px: pk([1, 2]), y} : null; },
  view: (p, k) => { const X = decStr(F(p.Xi, 10 ** p.px)), X10 = decStr(F(p.Xi, 10 ** (p.px - 1))), r = decStr(F(p.Xi, p.y * 10 ** (p.px - 1)));
    return steps([`${X} ÷ ${decStr(F(p.y, 10))}`, `두 수의 소수점을 한 자리씩 옮겨요: ${S1(0, k, X10)} ÷ ${S1(1, k, p.y)}`, `= ${S1(2, k, r)}`]) + '<div class="wk-cap">나누는 수가 자연수가 되도록 두 수에 똑같이 10을 곱해요. 몫은 그대로예요.</div>'; },
  parts: p => { const X10 = decStr(F(p.Xi, 10 ** (p.px - 1))), r = decStr(F(p.Xi, p.y * 10 ** (p.px - 1))); return [{k: 0, v: X10, w: [decStr(F(p.Xi, 10 ** p.px)), String(p.Xi), decStr(F(p.Xi, 10 ** (p.px + 1)))]}, {k: 1, v: p.y, w: ['0.' + p.y, String(p.y * 10), String(p.y + 1)]}, {k: 2, v: r, w: [decStr(F(p.Xi * 10, p.y * 10 ** (p.px - 1))), decStr(F(p.Xi, p.y * 10 ** p.px)), String(+r + 1)]}]; },
  tip: () => '나누는 수의 소수점을 옮긴 만큼 나누어지는 수의 소수점도 똑같이 옮겨요.'};
G.ddiv2 = p => { const [a, b, c] = T.ddiv2.parts(p); return [{k: 0, v: a.v, hint: `${decStr(F(p.Xi, 10 ** p.px))}에 10을 곱하면?`}, {k: 1, v: b.v, hint: `${decStr(F(p.y, 10))}에 10을 곱하면?`}, {k: 2, v: c.v, hint: `이제 ${a.v} ÷ ${p.y} = ?`}]; };
T.ratio = {make: () => { const N = pk([20, 25, 40, 50, 200]), M = N * ri(1, 19) / 20; return M % 1 || !M ? null : {N, M}; },
  view: (p, k) => steps([`(비율) = (비교하는 양) ÷ (기준량)`, `= ${p.M} ÷ ${p.N} = ${S1(0, k, decStr(F(p.M, p.N)))}`, `(백분율) = ${S1(0, k, decStr(F(p.M, p.N)))} × 100 = ${S1(1, k, p.M * 100 / p.N)}%`]) + `<div class="wk-cap">전체 ${p.N} 중 ${p.M}이 차지하는 비율</div>`,
  parts: p => [{k: 0, v: decStr(F(p.M, p.N)), w: [String(Math.round(p.N * 100 / p.M) / 100), String(p.M), decStr(F(p.M, p.N * 10))]}, {k: 1, v: p.M * 100 / p.N, w: nz([p.M, 100 - p.M * 100 / p.N, p.M * 10 / p.N])}],
  tip: () => '기준량(전체)으로 나눠요. 백분율은 비율에 100을 곱해요.'};
G.ratio = p => [{k: 0, v: decStr(F(p.M, p.N)), hint: `비교하는 양 ${p.M}을 기준량 ${p.N}으로 나눠요.`}, {k: 1, v: p.M * 100 / p.N, hint: `100을 곱해 %로: ?`}];
T.propor = {make: () => { if(Math.random() < .55){ const a = ri(2, 9), k = ri(2, 6), b = ri(2, 9); return a === b ? null : {t: 'eq', a, b, c: a * k}; } const m = ri(1, 5), n = ri(1, 5); return m === n || gcd(m, n) > 1 ? null : {t: 'share', T: (m + n) * ri(3, 12), m, n}; },
  view: (p, k) => p.t === 'eq' ? steps([`${p.a} : ${p.b} = ${p.c} : □`, `외항의 곱 = 내항의 곱: ${p.a} × □ = ${p.b} × ${p.c} = ${S1(0, k, p.b * p.c)}`, `□ = ${S1(0, k, p.b * p.c)} ÷ ${p.a} = ${S1(1, k, p.b * p.c / p.a)}`])
    : steps([`${p.T}를 ${p.m} : ${p.n}로 나누기`, `전체를 ${p.m} + ${p.n} = ${S1(0, k, p.m + p.n)}으로 나눠요`, `${p.T} × ${fr(p.m, S1(0, k, p.m + p.n))} = ${S1(1, k, p.T / (p.m + p.n) * p.m)}`]) + '<div class="wk-cap">비례배분: 전체 × (내 몫의 비) / (비의 합)</div>',
  parts: p => p.t === 'eq' ? [{k: 0, v: p.b * p.c, w: nz([p.a * p.c, p.a * p.b, p.b + p.c])}, {k: 1, v: p.b * p.c / p.a, w: nz([p.b + p.c - p.a, p.b * p.c, p.c])}] : [{k: 0, v: p.m + p.n, w: nz([p.m * p.n, p.n, p.m])}, {k: 1, v: p.T / (p.m + p.n) * p.m, w: nz([p.T / (p.m + p.n) * p.n, p.T / (p.m + p.n), p.T * p.m])}],
  tip: p => p.t === 'eq' ? '바깥쪽 두 수의 곱과 안쪽 두 수의 곱은 같아요.' : '비의 합으로 전체를 나눈 다음, 내 비만큼 곱해요.'};
G.propor = p => { const [x, y] = T.propor.parts(p); return p.t === 'eq' ? [{k: 0, v: x.v, hint: `안쪽 두 수(내항)를 곱해요: ${p.b} × ${p.c} = ?`}, {k: 1, v: y.v, hint: `${p.a} × □ = ${x.v}이니까 □ = ${x.v} ÷ ${p.a} = ?`}] : [{k: 0, v: x.v, hint: `비의 합: ${p.m} + ${p.n} = ?`}, {k: 1, v: y.v, hint: `${p.T} ÷ ${x.v} × ${p.m} = ?`}]; };
T.prism = {make: () => ({n: ri(3, 8), kind: Math.random() < .5 ? '각기둥' : '각뿔', what: pk(['면', '모서리', '꼭짓점'])}),
  view: (p, k) => { const pr = p.kind === '각기둥', f = {면: pr ? [`옆면 ${p.n}개 + 밑면 2개`, p.n + 2] : [`옆면 ${p.n}개 + 밑면 1개`, p.n + 1], 모서리: pr ? [`${p.n} × 3`, 3 * p.n] : [`${p.n} × 2`, 2 * p.n], 꼭짓점: pr ? [`${p.n} × 2`, 2 * p.n] : [`${p.n} + 1`, p.n + 1]}[p.what];
    return steps([`${p.n}각${pr ? '기둥' : '뿔'}의 ${p.what}`, `= ${f[0]} = ${S1(0, k, f[1])}`]) + `<div class="wk-cap">${pr ? '각기둥: 면 n+2, 모서리 n×3, 꼭짓점 n×2' : '각뿔: 면 n+1, 모서리 n×2, 꼭짓점 n+1'} (n: 밑면의 변의 수)</div>`; },
  parts: p => { const pr = p.kind === '각기둥', v = {면: pr ? p.n + 2 : p.n + 1, 모서리: pr ? 3 * p.n : 2 * p.n, 꼭짓점: pr ? 2 * p.n : p.n + 1}[p.what], o = {면: pr ? p.n + 1 : p.n + 2, 모서리: pr ? 2 * p.n : 3 * p.n, 꼭짓점: pr ? p.n + 1 : 2 * p.n}[p.what]; return [{k: 0, v, w: nz([o, p.n, v + 1])}]; },
  tip: () => '밑면의 변의 수 n을 먼저 세고, 공식에 넣어요.'};
G.prism = p => [{k: 0, v: T.prism.parts(p)[0].v, hint: `밑면이 ${p.n}각형이에요. 위의 식대로 계산해요.`}];
T.volume = {make: () => ({t: Math.random() < .6 ? 'v' : 's', a: ri(2, 12), b: ri(2, 12), c: ri(2, 10)}),
  view: (p, k) => p.t === 'v' ? steps([`(부피) = (가로) × (세로) × (높이)`, `밑넓이: ${p.a} × ${p.b} = ${S1(0, k, p.a * p.b)}`, `× 높이: ${S1(0, k, p.a * p.b)} × ${p.c} = ${S1(1, k, p.a * p.b * p.c)} (cm³)`])
    : steps([`세 면의 넓이: ${p.a} × ${p.b} = ${S1(0, k, p.a * p.b)}, ${p.b} × ${p.c} = ${S1(1, k, p.b * p.c)}, ${p.c} × ${p.a} = ${S1(2, k, p.c * p.a)}`, `합: ${S1(3, k, p.a * p.b + p.b * p.c + p.c * p.a)}`, `× 2 = ${S1(4, k, 2 * (p.a * p.b + p.b * p.c + p.c * p.a))} (cm²)`]),
  parts: p => p.t === 'v' ? [{k: 0, v: p.a * p.b, w: nz([p.a + p.b, 2 * (p.a + p.b)])}, {k: 1, v: p.a * p.b * p.c, w: nz([p.a * p.b + p.c, p.a * p.b * p.c * 2])}]
    : [{k: 3, v: p.a * p.b + p.b * p.c + p.c * p.a, w: nz([p.a * p.b * p.c, p.a + p.b + p.c])}, {k: 4, v: 2 * (p.a * p.b + p.b * p.c + p.c * p.a), w: nz([p.a * p.b + p.b * p.c + p.c * p.a, p.a * p.b * p.c, 6 * p.a * p.b])}],
  tip: p => p.t === 'v' ? '부피는 세 모서리를 곱해요 (단위 cm³).' : '겉넓이는 마주 보는 면이 2개씩이라 세 면의 합 × 2 (단위 cm²).'};
G.volume = p => p.t === 'v' ? [{k: 0, v: p.a * p.b, hint: `밑면의 넓이: ${p.a} × ${p.b} = ?`}, {k: 1, v: p.a * p.b * p.c, hint: `높이를 곱해요: ${p.a * p.b} × ${p.c} = ?`}]
  : [{k: 0, v: p.a * p.b, hint: `${p.a} × ${p.b} = ?`}, {k: 1, v: p.b * p.c, hint: `${p.b} × ${p.c} = ?`}, {k: 2, v: p.c * p.a, hint: `${p.c} × ${p.a} = ?`}, {k: 3, v: p.a * p.b + p.b * p.c + p.c * p.a, hint: `세 넓이를 더해요.`}, {k: 4, v: 2 * (p.a * p.b + p.b * p.c + p.c * p.a), hint: `마주 보는 면이 2개씩이니 × 2`}];
T.circarea = {make: () => ({t: Math.random() < .5 ? 'a' : 'c', r: ri(2, 10)}),
  view: (p, k) => { const pi = x => decStr(F(x * 314, 100)); return p.t === 'a' ? steps([`(원의 넓이) = (반지름) × (반지름) × (원주율)`, `${p.r} × ${p.r} = ${S1(0, k, p.r * p.r)}`, `${S1(0, k, p.r * p.r)} × 3.14 = ${S1(1, k, pi(p.r * p.r))} (cm²)`])
    : steps([`(원주) = (지름) × (원주율)`, `지름: ${p.r} × 2 = ${S1(0, k, 2 * p.r)}`, `${S1(0, k, 2 * p.r)} × 3.14 = ${S1(1, k, pi(2 * p.r))} (cm)`]) + ''; },
  parts: p => { const pi = x => decStr(F(x * 314, 100)); return p.t === 'a' ? [{k: 0, v: p.r * p.r, w: nz([2 * p.r, 4 * p.r * p.r])}, {k: 1, v: pi(p.r * p.r), w: [pi(2 * p.r), pi(4 * p.r * p.r), String(p.r * p.r * 3)]}] : [{k: 0, v: 2 * p.r, w: nz([p.r, p.r * p.r])}, {k: 1, v: pi(2 * p.r), w: [pi(p.r), pi(p.r * p.r), String(2 * p.r * 3)]}]; },
  tip: p => p.t === 'a' ? '넓이는 반지름 × 반지름 × 3.14 (지름이 아니에요!).' : '원주는 지름 × 3.14.'};
G.circarea = p => { const [x, y] = T.circarea.parts(p); return [{k: 0, v: x.v, hint: p.t === 'a' ? `반지름끼리 곱해요: ${p.r} × ${p.r} = ?` : `지름 = 반지름 × 2: ${p.r} × 2 = ?`}, {k: 1, v: y.v, hint: `원주율 3.14를 곱해요: ${x.v} × 3.14 = ?`}]; };


// =====================================================================
//  개념 주제도 빈칸 채우기 (교과서·수학익힘 □ 채우기 꼴)
// =====================================================================
const one = (p, k, lines, cap) => steps(lines) + (cap ? `<div class="wk-cap">${cap}</div>` : '');
// 두 자리 수 덧셈·뺄셈 (2학년 복습): 세 자리와 같은 세로셈
T.add2 = Object.assign({}, T.add3, {make: () => { const add = Math.random() < .5;
  if(add){ const a = ri(15, 79), b = ri(12, 89); return a + b <= 99 && a % 10 + b % 10 >= 10 ? {a, b, add} : null; }
  const a = ri(31, 95), b = ri(12, a - 10); return a % 10 < b % 10 ? {a, b, add} : null; }});
G.add2 = G.add3;
// 분수 알기: 전체를 똑같이 □로 나눈 것 중 □
T.fracpic = {make: () => { const d = ri(3, 8); return {d, k: ri(1, d - 1)}; },
  view: (p, k) => `<div class="wk-row">${MATH.bar(p.d, p.k)}</div>` + one(p, k, [`전체를 똑같이 ${S1(0, k, p.d)}로 나눈 것 중 ${S1(1, k, p.k)}`, `= ${fr(S1(1, k, p.k), S1(0, k, p.d))}`]),
  parts: p => [{k: 0, v: p.d, w: nz([p.k, p.d - p.k, p.d + 1])}, {k: 1, v: p.k, w: nz([p.d, p.d - p.k, p.k + 1])}],
  tip: () => '분모는 똑같이 나눈 전체 칸 수, 분자는 색칠한 칸 수예요.'};
G.fracpic = p => [{k: 0, v: p.d, hint: '전체는 모두 몇 칸으로 똑같이 나누어져 있나요?'}, {k: 1, v: p.k, hint: '색칠한 칸은 몇 칸인가요?'}];
// 대분수 ↔ 가분수
T.mixconv = {make: () => { const d = pk([3, 4, 5, 6, 8]), w = ri(1, 5), r = ri(1, d - 1); return {d, w, r, toMix: Math.random() < .5}; },
  view: (p, k) => { const n = p.w * p.d + p.r; return p.toMix ? one(p, k, [`${fr(n, p.d)}`, `${n} ÷ ${p.d} = ${S1(0, k, p.w)} ··· ${S1(1, k, p.r)}`, `= ${mxs(S1(0, k, p.w), S1(1, k, p.r), p.d)}`], '몫은 자연수 부분, 나머지는 분자가 돼요.')
    : one(p, k, [`${mxs(p.w, p.r, p.d)}`, `자연수 ${p.w} = ${fr(S1(0, k, p.w * p.d), p.d)}`, `${fr(S1(0, k, p.w * p.d), p.d)} + ${fr(p.r, p.d)} = ${fr(S1(1, k, n), p.d)}`], `자연수 1은 ${fr(p.d, p.d)}이에요.`); },
  parts: p => { const n = p.w * p.d + p.r; return p.toMix ? [{k: 0, v: p.w, w: nz([p.r, p.w + 1, n - p.d])}, {k: 1, v: p.r, w: nz([p.w, p.d - p.r, p.r + 1])}] : [{k: 0, v: p.w * p.d, w: nz([p.w + p.d, p.w, p.w * p.d + p.r])}, {k: 1, v: n, w: nz([p.w + p.r, p.w * p.d, n + 1])}]; },
  tip: p => p.toMix ? '분자 ÷ 분모 → 몫이 자연수, 나머지가 분자' : '자연수 × 분모 + 분자 = 가분수의 분자'};
G.mixconv = p => { const n = p.w * p.d + p.r; return p.toMix ? [{k: 0, v: p.w, hint: `${n} 안에 ${p.d}가 몇 번 들어가나요? ${n} ÷ ${p.d}의 몫`}, {k: 1, v: p.r, hint: `남는 수(나머지)가 분자예요.`}] : [{k: 0, v: p.w * p.d, hint: `자연수 ${p.w}를 분모 ${p.d}인 분수로: ${p.w} × ${p.d} = ?`}, {k: 1, v: n, hint: `분자끼리 더해요: ${p.w * p.d} + ${p.r} = ?`}]; };
// 소수 알기 (0.1이 □개)
T.dec3 = {make: () => { const n = ri(2, 39); return n % 10 ? {n, cm: Math.random() < .5} : null; },
  view: (p, k) => p.cm ? one(p, k, [`${Math.floor(p.n / 10)} cm ${p.n % 10} mm`, `1 mm = ${S1(0, k, '0.1')} cm`, `= ${Math.floor(p.n / 10)} cm + ${S1(0, k, '0.1')} × ${p.n % 10} cm = ${S1(1, k, decStr(D(p.n, 1)))} cm`])
    : one(p, k, [`0.1이 ${p.n}개`, `0.1이 10개면 ${S1(0, k, 1)}`, `0.1이 ${p.n}개면 ${S1(1, k, decStr(D(p.n, 1)))}`]),
  parts: p => p.cm ? [{k: 0, v: '0.1', w: ['0.01', '1', '10']}, {k: 1, v: decStr(D(p.n, 1)), w: [String(p.n), decStr(D(p.n, 2)), decStr(D(p.n * 10, 1))]}] : [{k: 0, v: 1, w: nz([10, 100])}, {k: 1, v: decStr(D(p.n, 1)), w: [String(p.n), decStr(D(p.n, 2)), String(p.n * 10)]}],
  tip: () => '0.1이 10개면 1이에요. 1 mm는 0.1 cm.'};
G.dec3 = p => T.dec3.parts(p).map((x, i) => ({k: x.k, v: x.v, hint: i === 0 ? (p.cm ? '1 cm = 10 mm이니까 1 mm는 몇 cm?' : '0.1이 10개 모이면?') : (p.cm ? `${Math.floor(p.n / 10)}에 0.${p.n % 10}을 더해요.` : `${p.n}개면 0.1 × ${p.n} = ?`)}));
// 자릿값 (큰 수·소수): 표에 자리마다 숫자를 나눠 쓰고 □ 채우기
const PLACE_N = ['일', '십', '백', '천', '만', '십만', '백만', '천만', '억', '십억'], PLACE_D = ['일', '소수 첫째', '소수 둘째', '소수 셋째'];
function placeTable(heads, digs, hi){ return `<table class="vc"><tbody><tr>${heads.map(h => `<td class="vc-n" style="text-align:center;padding:0 4px">${h}</td>`).join('')}</tr><tr>${digs.map((d, i) => `<td style="width:2.2em;text-align:center${i === hi ? ';background:#fef3c7' : ''}"${i === hi ? ' class="vc-q"' : ''}>${d}</td>`).join('')}</tr></tbody></table>`; }
T.place = {make: () => { const len = ri(5, 9), p = ri(1, len - 2), d = ri(2, 9), ds = []; for(let i = 0; i < len; i++) ds.push(i === len - 1 ? ri(1, 9) : ri(0, 9)); ds[p] = d; return {ds, p, d}; },
  view: (q, k) => { const L = q.ds.length, heads = PLACE_N.slice(0, L).reverse(), digs = q.ds.slice().reverse();
    return `<div class="wk-row">${placeTable(heads, digs, L - 1 - q.p)}</div>` + one(q, k, [`숫자 ${q.d}는 ${PLACE_N[q.p]}의 자리 숫자`, `${q.d} × ${S1(0, k, N(10 ** q.p))} = ${S1(1, k, N(q.d * 10 ** q.p))}`]); },
  parts: q => [{k: 0, v: 10 ** q.p, w: nz([10 ** (q.p + 1), 10 ** (q.p - 1) || 100, q.p])}, {k: 1, v: q.d * 10 ** q.p, w: nz([q.d * 10 ** (q.p + 1), q.d * 10 ** (q.p - 1) || q.d * 100, q.d])}],
  tip: () => '자리마다 10배씩 커져요. 만은 0이 4개, 억은 0이 8개!'};
G.place = q => [{k: 0, v: 10 ** q.p, hint: `${PLACE_N[q.p]}의 자리 1은 얼마인가요? (1 뒤에 0이 ${q.p}개)`}, {k: 1, v: q.d * 10 ** q.p, hint: `${q.d} × ${N(10 ** q.p)} = ?`}];
T.decbase = {make: () => { const ds = [ri(1, 9), ri(0, 9), ri(0, 9), ri(1, 9)], p = ri(1, 3); return {ds, p, d: ds[p]}; },
  view: (q, k) => `<div class="wk-row">${placeTable(PLACE_D.map((h, i) => i ? h : '일'), q.ds.map((d, i) => i === 0 ? d + '.' : d), q.p)}</div>` + one(q, k, [`숫자 ${q.d}는 ${PLACE_D[q.p]} 자리 숫자`, `${q.d} × ${S1(0, k, decStr(D(1, q.p)))} = ${S1(1, k, decStr(D(q.d, q.p)))}`]),
  parts: q => [{k: 0, v: decStr(D(1, q.p)), w: [decStr(D(1, q.p === 1 ? 2 : 1)), '1', decStr(D(1, q.p === 3 ? 2 : 3))]}, {k: 1, v: decStr(D(q.d, q.p)), w: [decStr(D(q.d, q.p === 1 ? 2 : 1)), String(q.d), decStr(D(q.d, q.p === 3 ? 2 : 3))]}],
  tip: () => '소수 첫째 자리는 0.1, 둘째 자리는 0.01, 셋째 자리는 0.001짜리예요.'};
G.decbase = q => [{k: 0, v: decStr(D(1, q.p)), hint: `${PLACE_D[q.p]} 자리의 1은 얼마인가요?`}, {k: 1, v: decStr(D(q.d, q.p)), hint: `${q.d}개 있으니 곱해요.`}];
// 약수와 배수: 곱이 n이 되는 두 수 짝 찾기
T.factor = {make: () => { const n = pk([12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 48]); return {n}; },
  vals: q => { const r = []; for(let i = 1; i * i <= q.n; i++) if(q.n % i === 0) r.push([i, q.n / i]); return r; },
  view: (q, k) => { const P = T.factor.vals(q); return one(q, k, P.map(([a, b], i) => `${q.n} = ${a} × ${S1(i, k, b)}`).concat([`약수는 모두 ${S1(P.length, k, P.reduce((c, [a, b]) => c + (a === b ? 1 : 2), 0))}개`]), `곱해서 ${q.n}이 되는 두 수를 짝 지어 찾으면 빠뜨리지 않아요.`); },
  parts: q => { const P = T.factor.vals(q), c = P.reduce((s, [a, b]) => s + (a === b ? 1 : 2), 0); return P.map(([a, b], i) => ({k: i, v: b, w: nz([b + 1, b - 1, q.n - a])})).concat([{k: P.length, v: c, w: nz([P.length, c - 1, c + 1])}]); },
  tip: () => '1과 자기 자신도 약수예요. 짝을 지으면 빠뜨리지 않아요.'};
G.factor = q => T.factor.parts(q).map((x, i, arr) => ({k: x.k, v: x.v, hint: i < arr.length - 1 ? `${q.n} ÷ ${T.factor.vals(q)[i][0]} = ?` : '찾은 수를 모두 세어요 (같은 수는 한 번만).'}));
// 분수 → 소수: 분모를 10, 100으로
T.fracdec = {make: () => { const [n, d] = pk([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 20], [3, 20], [7, 20], [1, 25], [4, 25], [6, 25], [3, 50]]); return {n, d}; },
  view: (q, k) => { const T10 = 10 % q.d === 0 ? 10 : 100, m = T10 / q.d; return one(q, k, [`${fr(q.n, q.d)} = ${fr(`${q.n} × ${S1(0, k, m)}`, `${q.d} × ${S1(0, k, m)}`)} = ${fr(S1(1, k, q.n * m), T10)}`, `= ${S1(2, k, decStr(F(q.n, q.d)))}`], '분모가 10, 100이 되도록 분자와 분모에 같은 수를 곱해요.'); },
  parts: q => { const T10 = 10 % q.d === 0 ? 10 : 100, m = T10 / q.d; return [{k: 0, v: m, w: nz([T10 - q.d, q.d, m + 1])}, {k: 1, v: q.n * m, w: nz([q.n + m, q.n, q.n * m + 1])}, {k: 2, v: decStr(F(q.n, q.d)), w: [`${q.n}.${q.d}`, decStr(F(q.n * 10, q.d)), '0.' + q.n]}]; },
  tip: () => '분모를 10이나 100으로 만들면 소수로 바로 쓸 수 있어요.'};
G.fracdec = q => { const T10 = 10 % q.d === 0 ? 10 : 100; return T.fracdec.parts(q).map((x, i) => ({k: x.k, v: x.v, hint: [`${q.d} × ? = ${T10}`, `분자에도 같은 수를 곱해요: ${q.n} × ${T10 / q.d} = ?`, `${T10}분의 몇은 소수로?`][i]})); };
// 이등변삼각형 각 · 평행사변형 이웃한 각 · 다각형 대각선
T.trikind = {make: () => Math.random() < .5 ? {t: 'top', x: 5 * ri(5, 16)} : {t: 'base', y: 10 * ri(3, 14)},
  view: (q, k) => q.t === 'top' ? one(q, k, [`두 밑각의 합: ${q.x}° + ${q.x}° = ${S1(0, k, 2 * q.x)}°`, `꼭지각: 180° − ${S1(0, k, 2 * q.x)}° = ${S1(1, k, 180 - 2 * q.x)}°`], `이등변삼각형의 한 밑각이 ${q.x}°`)
    : one(q, k, [`두 밑각의 합: 180° − ${q.y}° = ${S1(0, k, 180 - q.y)}°`, `한 밑각: ${S1(0, k, 180 - q.y)}° ÷ 2 = ${S1(1, k, (180 - q.y) / 2)}°`], `이등변삼각형의 꼭지각이 ${q.y}°`),
  parts: q => q.t === 'top' ? [{k: 0, v: 2 * q.x, w: nz([q.x, 180 - q.x])}, {k: 1, v: 180 - 2 * q.x, w: nz([180 - q.x, 2 * q.x, 90 - q.x])}] : [{k: 0, v: 180 - q.y, w: nz([360 - q.y, q.y * 2])}, {k: 1, v: (180 - q.y) / 2, w: nz([180 - q.y, q.y / 2, (360 - q.y) / 2])}],
  tip: () => '이등변삼각형은 두 밑각의 크기가 같아요. 세 각의 합은 180°.'};
G.trikind = q => T.trikind.parts(q).map((x, i) => ({k: x.k, v: x.v, hint: q.t === 'top' ? [`두 밑각은 크기가 같아요: ${q.x} + ${q.x} = ?`, `180에서 빼요: 180 − ${2 * q.x} = ?`][i] : [`180에서 꼭지각을 빼요: 180 − ${q.y} = ?`, `두 밑각이 같으니 반으로: ${180 - q.y} ÷ 2 = ?`][i]}));
T.quadkind = {make: () => Math.random() < .6 ? {t: 'adj', a: 5 * ri(8, 32)} : {t: 'rh', s: ri(4, 16)},
  view: (q, k) => q.t === 'adj' ? one(q, k, [`이웃한 두 각의 합은 ${S1(0, k, 180)}°`, `180° − ${q.a}° = ${S1(1, k, 180 - q.a)}°`], `평행사변형(마름모)에서 한 각이 ${q.a}°일 때 이웃한 각`)
    : one(q, k, [`마름모는 네 변의 길이가 ${S1(0, k, '모두 같아요')}`, `${q.s} × 4 = ${S1(1, k, 4 * q.s)} (cm)`], `한 변이 ${q.s} cm인 마름모의 둘레`),
  parts: q => q.t === 'adj' ? [{k: 0, v: 180, w: [360, 90, 270]}, {k: 1, v: 180 - q.a, w: nz([360 - q.a, q.a, 90 + q.a])}] : [{k: 1, v: 4 * q.s, w: nz([2 * q.s, q.s * q.s, 3 * q.s])}],
  tip: q => q.t === 'adj' ? '평행사변형에서 이웃한 두 각의 합은 180°, 마주 보는 각은 같아요.' : '마름모는 네 변의 길이가 모두 같아요.'};
G.quadkind = q => q.t === 'adj' ? [{k: 0, v: 180, hint: '평행사변형에서 이웃한 두 각의 합은?'}, {k: 1, v: 180 - q.a, hint: `180 − ${q.a} = ?`}] : [{k: 1, v: 4 * q.s, hint: `네 변이 같으니 ${q.s} × 4 = ?`}];
T.polygon = {make: () => ({n: ri(4, 9)}),
  view: (q, k) => one(q, k, [`한 꼭짓점에서 그을 수 있는 대각선: ${q.n} − 3 = ${S1(0, k, q.n - 3)}개`, `꼭짓점 ${q.n}개: ${S1(0, k, q.n - 3)} × ${q.n} = ${S1(1, k, q.n * (q.n - 3))}`, `같은 대각선을 두 번 셌으니 ÷ 2 = ${S1(2, k, q.n * (q.n - 3) / 2)}개`], `${q.n}각형의 대각선 수`),
  parts: q => [{k: 0, v: q.n - 3, w: nz([q.n - 1, q.n - 2, q.n])}, {k: 1, v: q.n * (q.n - 3), w: nz([q.n * (q.n - 1), q.n + q.n - 3])}, {k: 2, v: q.n * (q.n - 3) / 2, w: nz([q.n * (q.n - 3), q.n, q.n - 3])}],
  tip: () => '자기 자신과 이웃한 두 꼭짓점에는 대각선을 그을 수 없어서 n − 3개예요.'};
G.polygon = q => T.polygon.parts(q).map((x, i) => ({k: x.k, v: x.v, hint: [`자기 자신과 양옆 꼭짓점 3개를 빼요: ${q.n} − 3 = ?`, `꼭짓점마다 그으면: ${q.n - 3} × ${q.n} = ?`, `한 대각선을 양 끝에서 두 번 셌어요: ÷ 2`][i]}));
// 규칙 찾기 · 규칙과 대응
T.pattern = {make: () => { const t = pk(['add', 'sub', 'mul']); if(t === 'mul'){ const a = ri(2, 5), r = pk([2, 3]); return {t, s: [0, 1, 2, 3].map(i => a * r ** i), d: r}; } const d = ri(3, 15), a = t === 'add' ? ri(5, 60) : d * 5 + ri(20, 80); return {t, s: [0, 1, 2, 3].map(i => t === 'add' ? a + d * i : a - d * i), d}; },
  view: (q, k) => { const nx = q.t === 'add' ? q.s[3] + q.d : q.t === 'sub' ? q.s[3] - q.d : q.s[3] * q.d; return one(q, k, [`${q.s.join(', ')}, □`, `규칙: ${q.t === 'mul' ? '×' : q.t === 'add' ? '+' : '−'} ${S1(0, k, q.d)}`, `□ = ${q.s[3]} ${q.t === 'mul' ? '×' : q.t === 'add' ? '+' : '−'} ${S1(0, k, q.d)} = ${S1(1, k, nx)}`], '이웃한 두 수를 비교해 몇씩 변하는지 찾아요.'); },
  parts: q => { const nx = q.t === 'add' ? q.s[3] + q.d : q.t === 'sub' ? q.s[3] - q.d : q.s[3] * q.d; return [{k: 0, v: q.d, w: nz([q.d + 1, q.s[1], q.d * 2])}, {k: 1, v: nx, w: nz([nx + 1, q.s[3] + q.d * 2, q.t === 'mul' ? q.s[3] + q.d : q.s[3] * 2])}]; },
  tip: () => '두 수의 차(또는 몇 배인지)를 여러 곳에서 확인해요.'};
G.pattern = q => T.pattern.parts(q).map((x, i) => ({k: x.k, v: x.v, hint: i ? '마지막 수에 규칙을 한 번 더 적용해요.' : `${q.s[0]}에서 ${q.s[1]}로 어떻게 변했나요?`}));
T.corr = {make: () => ({k: ri(2, 9), xs: [1, 2, 3], X: ri(6, 15)}),
  view: (q, k) => `<table class="qtab"><tr><th>□</th>${q.xs.map(x => `<td>${x}</td>`).join('')}<td>${q.X}</td></tr><tr><th>△</th>${q.xs.map(x => `<td>${x * q.k}</td>`).join('')}<td>?</td></tr></table>` + one(q, k, [`△ = □ × ${S1(0, k, q.k)}`, `□가 ${q.X}일 때: ${q.X} × ${S1(0, k, q.k)} = ${S1(1, k, q.X * q.k)}`], '위와 아래가 어떤 관계인지 식으로 나타내요.'),
  parts: q => [{k: 0, v: q.k, w: nz([q.k + 1, q.k - 1, q.k * 2])}, {k: 1, v: q.X * q.k, w: nz([q.X + q.k, (q.X - 1) * q.k, q.X * (q.k + 1)])}],
  tip: () => '□가 1 커질 때 △가 얼마나 커지는지, 또는 △가 □의 몇 배인지 봐요.'};
G.corr = q => [{k: 0, v: q.k, hint: `□ = 1일 때 △ = ${q.k}, □ = 2일 때 △ = ${2 * q.k}. △는 □의 몇 배?`}, {k: 1, v: q.X * q.k, hint: `${q.X} × ${q.k} = ?`}];
// 넓이의 단위 · 직육면체 모서리
T.areaunit = {make: () => ({a: ri(2, 30)}),
  view: (q, k) => one(q, k, [`1 m² = 100 cm × 100 cm = ${S1(0, k, N(10000))} cm²`, `${q.a} m² = ${q.a} × ${S1(0, k, N(10000))} = ${S1(1, k, N(q.a * 10000))} cm²`]),
  parts: q => [{k: 0, v: 10000, w: [100, 1000, 100000]}, {k: 1, v: q.a * 10000, w: nz([q.a * 100, q.a * 1000, q.a * 100000])}],
  tip: () => '1 m²는 한 변이 100 cm인 정사각형이라 100 × 100 = 10000 cm²예요 (100이 아니에요!).'};
G.areaunit = q => [{k: 0, v: 10000, hint: '100 × 100 = ?'}, {k: 1, v: q.a * 10000, hint: `${q.a} × 10000 = ?`}];
T.cuboid = {make: () => ({a: ri(3, 12), b: ri(3, 12), c: ri(3, 12)}),
  view: (q, k) => one(q, k, [`길이가 같은 모서리가 ${S1(0, k, 4)}개씩`, `(${q.a} + ${q.b} + ${q.c}) × ${S1(0, k, 4)} = ${S1(1, k, q.a + q.b + q.c)} × ${S1(0, k, 4)} = ${S1(2, k, 4 * (q.a + q.b + q.c))} (cm)`], `가로 ${q.a} cm, 세로 ${q.b} cm, 높이 ${q.c} cm인 직육면체의 모든 모서리 길이의 합`),
  parts: q => [{k: 0, v: 4, w: [2, 3, 6]}, {k: 1, v: q.a + q.b + q.c, w: nz([q.a * q.b * q.c, q.a + q.b])}, {k: 2, v: 4 * (q.a + q.b + q.c), w: nz([2 * (q.a + q.b + q.c), q.a + q.b + q.c, 3 * (q.a + q.b + q.c)])}],
  tip: () => '직육면체의 모서리 12개는 가로·세로·높이가 4개씩이에요.'};
G.cuboid = q => T.cuboid.parts(q).map((x, i) => ({k: x.k, v: x.v, hint: ['직육면체의 모서리 12개 중 가로와 길이가 같은 모서리는 몇 개?', `${q.a} + ${q.b} + ${q.c} = ?`, `${q.a + q.b + q.c} × 4 = ?`][i]}));
// 그림그래프 · 표 · 띠그래프 · 쌓기나무
T.picgraph = {make: () => ({b: ri(1, 4), s: ri(1, 9)}),
  view: (q, k) => `<div class="seq" style="font-size:22px">${'🔵'.repeat(q.b)}${'🔹'.repeat(q.s)}</div><div class="seq">🔵 10그루 · 🔹 1그루</div>` + one(q, k, [`큰 그림: 10 × ${q.b} = ${S1(0, k, 10 * q.b)}`, `작은 그림: 1 × ${q.s} = ${q.s}`, `합: ${S1(0, k, 10 * q.b)} + ${q.s} = ${S1(1, k, 10 * q.b + q.s)}그루`]),
  parts: q => [{k: 0, v: 10 * q.b, w: nz([q.b, q.b + 10, 10 * q.b + 10])}, {k: 1, v: 10 * q.b + q.s, w: nz([q.b + q.s, 10 * q.s + q.b, 10 * q.b + q.s + 1])}],
  tip: () => '큰 그림과 작은 그림이 나타내는 수가 달라요. 따로 세어 더해요.'};
G.picgraph = q => [{k: 0, v: 10 * q.b, hint: `큰 그림 ${q.b}개는 10이 ${q.b}개`}, {k: 1, v: 10 * q.b + q.s, hint: '작은 그림 수를 더해요.'}];
T.table3 = {make: () => { const v = [0, 1, 2, 3].map(() => ri(3, 12)); return {v, h: ri(0, 3)}; },
  view: (q, k) => { const tot = q.v.reduce((a, b) => a + b, 0), rest = tot - q.v[q.h]; return `<table class="qtab"><tr>${q.v.map((x, i) => `<td>${i === q.h ? '□' : x}</td>`).join('')}<td><b>합계 ${tot}</b></td></tr></table>` + one(q, k, [`나머지 세 칸의 합: ${q.v.filter((_, i) => i !== q.h).join(' + ')} = ${S1(0, k, rest)}`, `□ = ${tot} − ${S1(0, k, rest)} = ${S1(1, k, q.v[q.h])}`]); },
  parts: q => { const tot = q.v.reduce((a, b) => a + b, 0), rest = tot - q.v[q.h]; return [{k: 0, v: rest, w: nz([tot, rest + 1, rest - 1])}, {k: 1, v: q.v[q.h], w: nz([tot, rest, q.v[q.h] + 1])}]; },
  tip: () => '합계에서 아는 수를 모두 빼면 □가 나와요.'};
G.table3 = q => T.table3.parts(q).map((x, i) => ({k: x.k, v: x.v, hint: i ? '합계에서 빼요.' : '아는 수를 모두 더해요.'}));
T.graph6 = {make: () => { const N0 = pk([20, 40, 60, 200]), p = pk([10, 15, 20, 25, 30, 35, 40, 45]); return N0 * p % 100 ? null : {N0, p}; },
  view: (q, k) => one(q, k, [`${q.p}% = ${fr(S1(0, k, q.p), 100)}`, `${q.N0} × ${fr(q.p, 100)} = ${S1(1, k, q.N0 * q.p / 100)}명`], `전체 ${q.N0}명 중 ${q.p}%`),
  parts: q => [{k: 0, v: q.p, w: nz([100 - q.p, q.p * 10, 100])}, {k: 1, v: q.N0 * q.p / 100, w: nz([q.p, q.N0 - q.N0 * q.p / 100, q.N0 * q.p / 10])}],
  tip: () => '백분율은 100분의 몇이에요. 전체에 곱해요.'};
G.graph6 = q => [{k: 0, v: q.p, hint: `${q.p}%는 100분의 몇?`}, {k: 1, v: q.N0 * q.p / 100, hint: `${q.N0} × ${q.p} ÷ 100 = ?`}];

// 새 유형의 그림은 같은 칸이 여러 번 나와도 ?는 처음 한 곳에만 (나머지는 빈칸)
['fmul','reduce','common','time','add3','add2','divbase','fracof','unitlen','unitvw','circle','angle','fdiv1','fdiv2','ddiv1','ddiv2','ratio','propor','prism','volume','circarea','fracpic','mixconv','dec3','place','decbase','factor','fracdec','trikind','quadkind','polygon','pattern','corr','areaunit','cuboid','picgraph','table3','graph6'].forEach(id => {
  const t = T[id]; if(!t || t._once) return; const v0 = t.view; t._once = true;
  t.view = function(p, k){ S1 = once(k); try { return v0.call(this, p, k); } finally { S1 = slot; } }; });
function guide(id){
  const t = T[id]; if(!t || !G[id]) return null;
  for(let n = 0; n < 30; n++){ const p = t.make(); if(!p) continue;
    const st = G[id](p); if(!st || !st.length) continue;
    return {steps: st.map(x => ({html: `<div class="wk wk-q">${t.view(p, x.k)}</div>`, v: String(x.v).replace(/,/g, ''), hint: x.hint})),
      done: `<div class="wk">${t.view(p, null)}<div class="wk-tip">💡 ${t.tip(p)}</div></div>`}; }
  return null;
}

// ---------- 밖에서 쓰는 함수 ----------
const has = id => !!T[id];
// 풀이 보기: wk = [유형, 숫자들]
function show(wk){ if(!wk || !T[wk[0]]) return ''; const t = T[wk[0]];
  try { return `<div class="wk"><div class="wk-h">📝 이렇게 풀어요</div>${t.view(wk[1], null)}<div class="wk-tip">💡 ${t.tip(wk[1])}</div></div>`; } catch(e){ console.warn(e); return ''; } }
// 단계 문제: 같은 유형, 새 숫자, 한 칸을 ?로 (바로 앞과 같은 칸은 피해요)
const lastK = {};
function scaffold(id){
  const t = T[id]; if(!t) return null;
  for(let n = 0; n < 30; n++){
    const p = t.make(); if(!p) continue;
    const ps = t.parts(p), fresh = ps.filter(x => JSON.stringify(x.k) !== lastK[id]);
    const part = pk(fresh.length ? fresh : ps), right = String(part.v), o = [right], seen = new Set(o);
    for(const w of shuffle(part.w.map(String))){ if(o.length >= 4) break; if(!w || w === 'NaN' || w.startsWith('-') || seen.has(w)) continue; seen.add(w); o.push(w); }
    if(o.length < 4 && !/^[\d,.]+$/.test(right)) continue; // 직접 써넣는 문제는 보기가 모자라도 괜찮아요
    lastK[id] = JSON.stringify(part.k);
    return {q: `<div class="wk-ask">${part.ask || '?에 알맞은 수는?'}</div><div class="wk wk-q">${t.view(p, part.k)}</div>`, o, a: 0,
      exp: `<div class="wk">${t.view(p, null)}<div class="wk-tip">💡 ${t.tip(p)}</div></div>`, wk: null, scaf: true,
      // 답이 수면 보기 대신 ? 칸에 직접 써넣어요 (식을 고르는 문제는 그대로 객관식)
      input: /^[\d,.]+$/.test(right), ans: right.replace(/,/g, '')};
  }
  return null;
}
return {has, show, scaffold, guide, T, G, grid};
})();
