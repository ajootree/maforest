// =====================================================================
//  모여봐요 수학의숲 — 세로셈·단계별 풀이 (수학익힘 스타일)
//  1) 풀이 보기: 틀렸을 때 그 문제의 숫자로 세로셈/계산 과정을 네모 칸에 그려 보여 줘요.
//  2) 단계 문제(비계): 같은 과정에서 한 칸만 '?'로 비워 "□ 안에 알맞은 수는?"을 물어요.
//     틀리면 이전 학년 개념으로 바로 내려가지 않고, 먼저 이 단계 문제로 과정을 짚어요.
//  유형마다 make(숫자 만들기), view(그리기, 숨길 칸), parts(물어볼 칸), tip(한 줄 요령)이 있어요.
// =====================================================================
const WORK = (() => {
const {F, fr, H, decStr} = MATH;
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
        : (k.strict ? (i > k.r || (i === k.r && j > k.c)) : i > (k.c === 0 ? k.r + 1 : k.r)) ? BE : v; // 나눈 수를 물을 땐 바로 아래 몫 줄까지 보여 줘요(같이 풀기에선 안 보여요)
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
  make: () => { const ds = [2, 3, 4, 5, 6, 8, 9, 10, 12], b = pk(ds), d = pk(ds); if(b === d || lcm(b, d) > 36) return null;
    const a = ri(1, b - 1), c = ri(1, d - 1); if(gcd(a, b) > 1 || gcd(c, d) > 1) return null;
    const L = lcm(b, d), A = a * L / b, C = c * L / d; if(!add && A === C) return null;
    return A >= C || add ? {a, b, c, d, add} : {a: c, b: d, c: a, d: b, add}; },
  vals,
  view: (p, k) => { const [L, A, C, S] = vals(p), op = p.add ? '+' : '−', s = i => slot(i, k, [L, A, C, S][i]);
    const res = F(S, L), fin = (res.d !== L || S > L) && !(k !== null && k !== undefined) ? ` = ${H(res)}` : '';
    return steps([`${fr(p.a, p.b)} ${op} ${fr(p.c, p.d)}`, `= ${fr(s(1), s(0))} ${op} ${fr(s(2), s(0))}`, `= ${fr(s(3), s(0))}${fin}`]) +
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
  make: () => { const f = ri(1, 3), b = ri(3, 9), a = ri(1, b - 1); if(gcd(a, b) > 1) return null;
    if(f === 1) return {f, n: ri(2, 9), a, b};
    const d = ri(2, 9), c = ri(1, d - 1); if(gcd(c, d) > 1) return null;
    return f === 2 ? {f, a, b, c, d} : {f, w: ri(1, 3), a, b, c, d}; },
  vals: p => p.f === 1 ? [p.n * p.a] : p.f === 2 ? [p.a * p.c, p.b * p.d] : [p.w * p.b + p.a, (p.w * p.b + p.a) * p.c, p.b * p.d],
  view: (p, k) => { const V = T.fmul.vals(p), s = i => slot(i, k, V[i]), done = k === null || k === undefined;
    if(p.f === 1){ const r = F(V[0], p.b); return steps([`${p.n} × ${fr(p.a, p.b)}`, `= ${fr(`${p.n} × ${p.a}`, p.b)}`, `= ${fr(s(0), p.b)}${done && (r.d !== p.b || V[0] > p.b) ? ` = ${H(r)}` : ''}`]) + `<div class="wk-cap">자연수는 분자에만 곱해요.</div>`; }
    if(p.f === 2){ const r = F(V[0], V[1]); return steps([`${fr(p.a, p.b)} × ${fr(p.c, p.d)}`, `= ${fr(`${p.a} × ${p.c}`, `${p.b} × ${p.d}`)}`, `= ${fr(s(0), s(1))}${done && r.d !== V[1] ? ` = ${H(r)}` : ''}`]) + `<div class="wk-cap">분자는 분자끼리, 분모는 분모끼리 곱해요.</div>`; }
    const r = F(V[1], V[2]);
    return steps([`<span class="mx">${p.w}${fr(p.a, p.b)}</span> × ${fr(p.c, p.d)}`, `= ${fr(s(0), p.b)} × ${fr(p.c, p.d)}`, `= ${fr(s(1), s(2))}${done ? ` = ${H(r)}` : ''}`]) +
      `<div class="wk-cap">대분수는 먼저 가분수로 바꿔요: ${p.w} × ${p.b} + ${p.a} = ${slot(0, k, V[0])}</div>`; },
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
    make: () => { const ds = [2, 3, 4, 5, 6, 8, 9, 10, 12]; let b = pk(ds), d = same ? b : pk(ds);
      if(same){ b = d = ri(4, 12); } else if(b === d || lcm(b, d) > 30) return null;
      const a = ri(1, b - 1), c = ri(1, d - 1); if(!same && (gcd(a, b) > 1 || gcd(c, d) > 1)) return null;
      const w1 = add ? ri(1, 5) : ri(3, 7), w2 = add ? ri(1, 4) : ri(1, w1 - 2), L = lcm(b, d), A = a * L / b, C = c * L / d;
      if(A + C === L && add) return null; if(!add && A === C) return null;
      return {mx: 1, w1, a, b, w2, c, d, add}; },
    vals,
    view: (p, k) => { const V = vals(p), s = i => slot(i, k, V[i]), op = add ? '+' : '−', L = V[0], done = k === null || k === undefined;
      const lines = [`${mxs(p.w1, p.a, p.b)} ${op} ${mxs(p.w2, p.c, p.d)}`];
      if(p.b !== p.d) lines.push(`= ${mxs(p.w1, s(1), s(0))} ${op} ${mxs(p.w2, s(2), s(0))}`);
      let cap = p.b !== p.d ? `분모 ${p.b}, ${p.d}를 통분한 뒤 ` : '';
      if(add){ lines.push(`= ${mxs(s(3), s(4), L)}`); cap += '자연수끼리, 분수끼리 더해요.';
        if(V.length > 5){ lines.push(`= ${mxs(s(5), s(6), L)}`); cap += ` 분수 부분이 ${fr(L, L)} = 1을 넘으면 자연수로 1 받아올려요.`; } }
      else if(V.length > 5){ lines.push(`= ${mxs(s(3), s(4), L)} − ${mxs(p.w2, V[2], L)}`, `= ${mxs(s(5), s(6), L)}`); cap += `분수끼리 뺄 수 없으면 자연수 1을 ${fr(L, L)}로 바꿔 받아내려요.`; }
      else { lines.push(`= ${mxs(s(3), s(4), L)}`); cap += '자연수끼리, 분수끼리 빼요.'; }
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
  make: () => { const q = ri(3, 12), p = ri(1, q - 1); if(gcd(p, q) > 1) return null; const g = pk([4, 6, 8, 9, 10, 12]); return {n: p * g, d: q * g, g, p, q}; },
  vals: x => [x.g, x.p, x.q],
  view: (x, k) => { const s = i => slot(i, k, [x.g, x.p, x.q][i]);
    return steps([`${fr(x.n, x.d)} = ${fr(`${x.n} ÷ ${s(0)}`, `${x.d} ÷ ${s(0)}`)} = ${fr(s(1), s(2))}`]) +
      `<div class="wk-cap">${x.n}와 ${x.d}의 최대공약수 ${slot(0, k, x.g)}(으)로 분자와 분모를 함께 나누면 기약분수가 돼요.</div>`; },
  parts: x => { const cd = divisors2(x.g).filter(v => v > 1 && v < x.g);
    return [{k: 0, v: x.g, w: nz([cd[0], cd[cd.length - 1], x.d - x.n, x.g * 2]), ask: '최대공약수 ?는?'},
      {k: 1, v: x.p, w: nz([x.n - x.g, x.p + 1, x.n / (cd[0] || 2)])}, {k: 2, v: x.q, w: nz([x.d - x.g, x.q + 1, x.d / (cd[0] || 2)])}]; },
  tip: () => '분자와 분모를 같은 수로 나눠야 해요(빼면 안 돼요). 최대공약수로 나누면 한 번에 기약분수가 돼요.'
};
function divisors2(n){ const r = []; for(let i = 1; i <= n; i++) if(n % i === 0) r.push(i); return r; }
G.reduce = x => [{k: 0, v: x.g, hint: `${x.n}와 ${x.d}를 함께 나눌 수 있는 가장 큰 수를 찾아요.`}, {k: 1, v: x.p, hint: `분자를 나눠요: ${x.n} ÷ ${x.g} = ?`}, {k: 2, v: x.q, hint: `분모도 똑같이 나눠요: ${x.d} ÷ ${x.g} = ?`}];

// ---- 통분: 최소공배수를 공통분모로, 분모에 곱한 수를 분자에도 ----
T.common = {
  make: () => { const [b, d] = pk([[4, 6], [6, 8], [6, 9], [8, 12], [4, 10], [6, 10], [9, 12], [10, 15], [12, 18], [8, 10], [3, 4], [2, 5], [3, 5], [4, 5]]), [B, D] = Math.random() < .5 ? [b, d] : [d, b];
    const a = ri(1, B - 1), c = ri(1, D - 1); if(gcd(a, B) > 1 || gcd(c, D) > 1) return null; return {a, b: B, c, d: D}; },
  vals: p => { const L = lcm(p.b, p.d); return [L, L / p.b, p.a * L / p.b, L / p.d, p.c * L / p.d]; },
  view: (p, k) => { const V = T.common.vals(p), s = i => slot(i, k, V[i]);
    return steps([`(${fr(p.a, p.b)}, ${fr(p.c, p.d)})`, `= (${fr(`${p.a} × ${s(1)}`, `${p.b} × ${s(1)}`)}, ${fr(`${p.c} × ${s(3)}`, `${p.d} × ${s(3)}`)})`, `= (${fr(s(2), s(0))}, ${fr(s(4), s(0))})`]) +
      `<div class="wk-cap">공통분모는 ${p.b}와 ${p.d}의 최소공배수 ${slot(0, k, V[0])}. 분모에 곱한 수를 분자에도 똑같이 곱해요.</div>`; },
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
  view: (p, k) => { const V = T.time.vals(p), s = i => slot(i, k, V[i]);
    if(p.t === 'add') return tgrid([['', p.h1, p.m1], ['+', p.h2, p.m2, 1], ['', p.h1 + p.h2, s(0)], ['', s(2), s(1)]]) +
      `<div class="wk-cap">분끼리 더해 ${slot(0, k, V[0])}분. 60분은 1시간으로 받아올려요 → 분은 ${slot(1, k, V[1])}분, 시간은 1 커져요.</div>`;
    if(p.t === 'sub') return tgrid([['', `<s>${p.h1}</s> ${p.h1 - 1}`, `<s>${p.m1}</s> ${s(0)}`], ['−', p.h2, p.m2, 1], ['', s(2), s(1)]]) +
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
