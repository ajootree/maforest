// =====================================================================
//  모여봐요 수학의숲 — 문제 자동 만들기
//  구역 퀴즈(객관식), 별똥별 돌발 퀴즈(OX), 혹한 챌린지(문장제)를
//  숫자를 바꿔 가며 그때그때 새로 만들어요. 주제별 비중은 data.js의 TOPICS·WORD_TOPICS에서 정해요.
// =====================================================================
const MATH = (() => {
// ---------- 기본 도구 ----------
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pk = arr => arr[Math.floor(Math.random() * arr.length)];
const shuffle = arr => { const a = arr.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ [a, b] = [b, a % b]; } return a; };
const lcm = (a, b) => a / gcd(a, b) * b;
const range = (a, b) => { const r = []; for(let i = a; i <= b; i++) r.push(i); return r; };
const divisors = n => range(1, n).filter(i => n % i === 0);
const N = n => Number(n).toLocaleString('ko-KR');
const NAMES = ['지우','민호','서연','하준','예린','도윤','수아','시우','하린','건우','유나','준서','다은','현우','소윤'];

// ---------- 조사 (숫자를 읽었을 때 받침) ----------
// 0: 받침 없음, 1: 받침 있음, 2: ㄹ받침 (일·칠·팔)
function batchim(n){
  n = Math.abs(Math.round(n));
  if(n === 0) return 1;
  const d = n % 10;
  if(d) return [0, 2, 0, 1, 0, 0, 1, 2, 2, 0][d];
  return 1; // 십·백·천·만·억은 모두 받침이 있어요
}
const J = (n, withB, noB) => n + (batchim(n) ? withB : noB);   // J(5,'은','는') → '5는'
const JR = n => n + (batchim(n) === 1 ? '으로' : '로');         // JR(3) → '3으로', JR(7) → '7로'
const JY = n => n + (batchim(n) ? '이에요' : '예요');            // JY(4) → '4예요'
const JW = name => name + (/[가-힣]$/.test(name) && (name.charCodeAt(name.length - 1) - 0xAC00) % 28 ? '이는' : '는'); // 지우는, 민호는

// ---------- 분수 ----------
const F = (n, d = 1) => { if(d < 0){ n = -n; d = -d; } const g = gcd(n, d) || 1; return {n: n / g, d: d / g}; };
const fadd = (a, b) => F(a.n * b.d + b.n * a.d, a.d * b.d);
const fsub = (a, b) => F(a.n * b.d - b.n * a.d, a.d * b.d);
const fmul = (a, b) => F(a.n * b.n, a.d * b.d);
const feq = (a, b) => a.n * b.d === b.n * a.d;
const fr = (n, d) => `<span class="fr"><i>${n}</i><i>${d}</i></span>`;
const mixH = (w, n, d) => `<span class="mx">${w}${fr(n, d)}</span>`;
function H(f){ // 보기 좋게: 자연수 / 진분수 / 대분수 (기약분수로)
  f = F(f.n, f.d);
  if(f.d === 1) return String(f.n);
  if(f.n < f.d) return fr(f.n, f.d);
  return mixH(Math.floor(f.n / f.d), f.n % f.d, f.d);
}
const Hi = f => { f = F(f.n, f.d); return f.d === 1 ? String(f.n) : fr(f.n, f.d); }; // 가분수 그대로
const D = (int, places) => F(int, 10 ** places);                                    // 소수: D(125, 2) = 1.25
function decStr(f){
  f = F(f.n, f.d); let p = 1, k = 0;
  while(p % f.d && k < 8){ p *= 10; k++; }
  const v = f.n * (p / f.d); if(k === 0) return String(v);
  const s = String(Math.abs(v)).padStart(k + 1, '0');
  return (v < 0 ? '-' : '') + (s.slice(0, -k) + '.' + s.slice(-k)).replace(/0+$/, '').replace(/\.$/, '');
}
const isDec = f => { f = F(f.n, f.d); let d = f.d; while(d % 2 === 0) d /= 2; while(d % 5 === 0) d /= 5; return d === 1; };

// 풀이 그림(work.js)에 넘길 숫자를 문제에 붙여요: wk = [유형, 숫자들]
const wkx = (r, type, data) => r && Object.assign(r, {wk: [type, data]});

// ---------- 보기 만들기 ----------
// 정답을 맨 앞에 두고, 오답은 겹치지 않게 골라요. 보기가 모자라면 null → 다른 숫자로 다시 만들어요.
function mc(q, right, wrongs, exp, min = 4){
  const o = [String(right)], seen = new Set(o);
  for(const w of wrongs){
    if(o.length >= 4) break;
    if(w === null || w === undefined || w === '') continue;
    const s = String(w); if(seen.has(s)) continue; seen.add(s); o.push(s);
  }
  if(o.length < min) return null;
  return {q, o, a: 0, exp};
}
function mcN(q, right, wrongs, exp, unit = ''){
  return mc(q, N(right) + unit, wrongs.filter(w => Number.isFinite(w) && w >= 0 && w !== right && Number.isInteger(w)).map(w => N(w) + unit), exp);
}
// 분수 값으로 보기 만들기: 정답과 크기가 같은 오답은 빼요
function mcF(q, right, wrongs, exp, show = H){
  const uniq = [];
  wrongs.forEach(w => { if(!w || w.n < 0 || !Number.isFinite(w.n) || !w.d) return; if(feq(w, right)) return; if(uniq.some(u => feq(u, w))) return; uniq.push(w); });
  return mc(q, show(right), uniq.map(show), exp);
}
const mcD = (q, right, wrongs, exp, unit = '') => mcF(q, right, wrongs, exp, f => decStr(f) + unit);

// ---------- 그림 (SVG) ----------
const INK = '#35507a', FILL = '#9dd0f7', SOFT = '#eef5fd';
const svgOpen = (w, h, vb) => `<svg class="qfig" viewBox="${vb || `0 0 ${w} ${h}`}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg" font-family="inherit">`;
const lbl = (x, y, t, size = 15, col = INK, anchor = 'middle') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" font-size="${size}" font-weight="800" fill="${col}" text-anchor="${anchor}" dominant-baseline="central">${t}</text>`;
function svgBar(d, k){
  const W = 320, Hh = 48, w = W / d; let s = svgOpen(W + 4, Hh + 4, `-2 -2 ${W + 4} ${Hh + 4}`);
  for(let i = 0; i < d; i++) s += `<rect x="${i * w}" y="0" width="${w}" height="${Hh}" fill="${i < k ? FILL : '#fff'}" stroke="${INK}" stroke-width="2.5"/>`;
  return s + '</svg>';
}
function svgPie(d, k){
  const r = 62, c = 66; let s = svgOpen(132, 132);
  for(let i = 0; i < d; i++){
    const a0 = -Math.PI / 2 + i * 2 * Math.PI / d, a1 = a0 + 2 * Math.PI / d;
    s += `<path d="M${c} ${c} L${(c + r * Math.cos(a0)).toFixed(2)} ${(c + r * Math.sin(a0)).toFixed(2)} A${r} ${r} 0 0 1 ${(c + r * Math.cos(a1)).toFixed(2)} ${(c + r * Math.sin(a1)).toFixed(2)} Z" fill="${i < k ? FILL : '#fff'}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
  }
  return s + '</svg>';
}
// 도형 그리기: pts는 단위 길이 좌표, labels는 [x, y, 글자], dash는 점선 [[x1,y1],[x2,y2]]
function svgShape(pts, labels, dashes = [], fill = SOFT){
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
  const k = Math.min(250 / w, 130 / h), ox = -Math.min(...xs) * k + 54, oy = -Math.min(...ys) * k + 30;
  const T = p => [p[0] * k + ox, p[1] * k + oy];
  const W = w * k + 108, Hh = h * k + 60;
  let s = svgOpen(W, Hh);
  s += `<polygon points="${pts.map(p => T(p).map(v => v.toFixed(1)).join(',')).join(' ')}" fill="${fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
  dashes.forEach(([a, b]) => { const A = T(a), B = T(b); s += `<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="#e0563b" stroke-width="2" stroke-dasharray="6 5"/>`; });
  labels.forEach(([x, y, t, col, dx = 0, dy = 0]) => { const P = T([x, y]); s += lbl(P[0] + dx, P[1] + dy, t, 14, col || INK); });
  return s + '</svg>';
}
// 두 밑각이 a°, b°인 삼각형 (꼭대기 각은 □)
function svgTri(a, b){
  const L = 10, ra = a * Math.PI / 180, rb = b * Math.PI / 180;
  const ac = L * Math.sin(rb) / Math.sin(ra + rb), C = [ac * Math.cos(ra), -ac * Math.sin(ra)];
  const A = [0, 0], B = [L, 0], g = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
  const toward = (P, t) => { const dx = g[0] - P[0], dy = g[1] - P[1], m = Math.hypot(dx, dy); return [P[0] + dx / m * t, P[1] + dy / m * t]; };
  const la = toward(A, 1.6), lb = toward(B, 1.6), lc = toward(C, 1.4);
  return svgShape([A, B, C], [[la[0], la[1], `${a}°`], [lb[0], lb[1], `${b}°`], [lc[0], lc[1], '□', '#e0563b']]);
}
function svgBarGraph(cats, vals, step, unit, title){
  const W = 360, Hh = 230, L = 46, B = 196, top = 28, max = Math.ceil(Math.max(...vals) / step) * step + step;
  const y = v => B - (v / max) * (B - top), bw = (W - L - 16) / cats.length;
  let s = svgOpen(W, Hh) + lbl(W / 2, 12, title, 14);
  for(let v = 0; v <= max; v += step){ s += `<line x1="${L}" y1="${y(v)}" x2="${W - 8}" y2="${y(v)}" stroke="#c9d8ec" stroke-width="1"/>`; if((v / step) % (max / step > 10 ? 2 : 1) === 0) s += lbl(L - 8, y(v), v, 11, '#55678f', 'end'); }
  cats.forEach((c, i) => { const x = L + i * bw + bw * .2; s += `<rect x="${x}" y="${y(vals[i])}" width="${bw * .6}" height="${B - y(vals[i])}" fill="${FILL}" stroke="${INK}" stroke-width="1.5"/>`; s += lbl(x + bw * .3, B + 14, c, 12); });
  s += `<line x1="${L}" y1="${top - 6}" x2="${L}" y2="${B}" stroke="${INK}" stroke-width="2"/><line x1="${L}" y1="${B}" x2="${W - 8}" y2="${B}" stroke="${INK}" stroke-width="2"/>`;
  s += lbl(L - 8, top - 14, `(${unit})`, 11, '#55678f', 'end');
  return s + '</svg>';
}
function svgLineGraph(xs, vals, step, unit, title, lo = 0){
  const W = 380, Hh = 230, L = 50, B = 196, top = 28, max = Math.ceil(Math.max(...vals) / step) * step + step;
  const y = v => B - ((v - lo) / (max - lo)) * (B - top), dx = (W - L - 30) / (xs.length - 1);
  let s = svgOpen(W, Hh) + lbl(W / 2, 12, title, 14);
  for(let v = lo; v <= max; v += step){ s += `<line x1="${L}" y1="${y(v)}" x2="${W - 8}" y2="${y(v)}" stroke="#c9d8ec" stroke-width="1"/>`; s += lbl(L - 8, y(v), v, 11, '#55678f', 'end'); }
  const P = vals.map((v, i) => [L + 14 + i * dx, y(v)]);
  s += `<polyline points="${P.map(p => p.join(',')).join(' ')}" fill="none" stroke="#e0563b" stroke-width="3" stroke-linejoin="round"/>`;
  P.forEach((p, i) => { s += `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#fff" stroke="#e0563b" stroke-width="3"/>`; s += lbl(p[0], B + 14, xs[i], 12); });
  s += `<line x1="${L}" y1="${top - 6}" x2="${L}" y2="${B}" stroke="${INK}" stroke-width="2"/><line x1="${L}" y1="${B}" x2="${W - 8}" y2="${B}" stroke="${INK}" stroke-width="2"/>`;
  if(lo > 0) s += `<path d="M${L - 6} ${B - 10} l12 -4 m-12 10 l12 -4" stroke="${INK}" stroke-width="2"/>`;
  s += lbl(L - 8, top - 14, `(${unit})`, 11, '#55678f', 'end');
  return s + '</svg>';
}
const table = (h1, xs, h2, ys) => `<table class="ctab"><tr><th>${h1}</th>${xs.map(x => `<td>${x}</td>`).join('')}</tr><tr><th>${h2}</th>${ys.map(x => `<td>${x}</td>`).join('')}</tr></table>`;

// =====================================================================
//  구역 퀴즈 (객관식)
// =====================================================================
const G = {};
const PLACE = ['일', '십', '백', '천', '만', '십만', '백만', '천만', '억', '십억', '백억', '천억'];

// ----- 1구역: 자연수 -----
G.place = () => {
  const len = ri(6, 11), p = ri(1, len - 1), d = ri(2, 9), digs = [];
  for(let i = 0; i < len; i++){ let x; do { x = ri(0, 9); } while(x === d || (i === len - 1 && x === 0)); digs.push(x); }
  digs[p] = d;
  let n = 0; for(let i = len - 1; i >= 0; i--) n = n * 10 + digs[i];
  const v = d * 10 ** p;
  return mcN(`${N(n)}에서 숫자 ${J(d, '이', '가')} 나타내는 값은?`, v,
    shuffle([d * 10 ** (p + 1), p >= 1 ? d * 10 ** (p - 1) : d * 10 ** (p + 2), p >= 2 ? d * 10 ** (p - 2) : d * 10 ** (p + 3)]),
    `숫자 ${J(d, '은', '는')} ${PLACE[p]}의 자리 숫자라서 ${J(N(v).replace(/,/g, '') * 1, '을', '를').replace(/^\d+/, N(v))} 나타내요.`);
};
G.mul = () => {
  const a = ri(112, 899), b = ri(12, 89); if(b % 10 === 0) return null;
  const c = a * b, t = Math.floor(b / 10), o = b % 10;
  return wkx(mcN(`${a} × ${b} = ?`, c, [a * o + a * t, a * o + a * t * 100, a * t * 10, ...shuffle([c + 100, c - 100, c + 1000])],
    `${a} × ${o} = ${N(a * o)}, ${a} × ${t * 10} = ${N(a * t * 10)}. 두 수를 더하면 ${N(c)}! ${t * 10}${J(t * 10, '을', '를').slice(String(t * 10).length)} 곱할 때는 자리를 한 칸 옮겨 써요.`), 'mul', {a, b});
};
G.div = () => {
  const b = ri(12, 45), q = ri(4, 25), r = ri(1, b - 1), a = b * q + r;
  if(a < 100 || a > 999) return null;
  const o = (x, y) => `몫 ${x}, 나머지 ${y}`;
  return wkx(mc(`${a} ÷ ${b}의 몫과 나머지는?`, o(q, r), [o(q - 1, r + b), ...shuffle([o(q + 1, r), o(q, b - r), o(q, r + 1 < b ? r + 1 : r - 1)])],
    `${b} × ${q} = ${b * q}, ${a} − ${b * q} = ${r}. 몫은 ${q}, 나머지는 ${JY(r)} 나머지는 언제나 나누는 수(${b})보다 작아야 해요.`), 'div', {a, b});
};
G.mixed = () => {
  const t = ri(1, 7); let e, v, w, st;
  if(t === 1){ const a = ri(10, 60), b = ri(2, 9), c = ri(3, 12); e = `${a} + ${b} × ${c}`; v = a + b * c; w = (a + b) * c; st = `곱셈 ${b} × ${c} = ${b * c}${J(b * c, '을', '를').slice(String(b * c).length)} 먼저 하고, ${a} + ${b * c} = ${v}`; }
  if(t === 2){ const a = ri(5, 30), b = ri(2, 20), c = ri(3, 9); e = `(${a} + ${b}) × ${c}`; v = (a + b) * c; w = a + b * c; st = `괄호 안 ${a} + ${b} = ${a + b}${J(a + b, '을', '를').slice(String(a + b).length)} 먼저 하고, ${a + b} × ${c} = ${v}`; }
  if(t === 3){ const c = ri(2, 9), k = ri(2, 9), m = ri(2, 9), b = c * k, a = b + c * m; e = `${a} − ${b} ÷ ${c}`; v = a - k; w = m; st = `나눗셈 ${b} ÷ ${c} = ${k}${J(k, '을', '를').slice(String(k).length)} 먼저 하고, ${a} − ${k} = ${v}`; }
  if(t === 4){ const c = ri(2, 9), k = ri(2, 9), m = ri(2, 9), d = ri(3, 20), b = c * k, a = c * (k + m); e = `(${a} − ${b}) ÷ ${c} + ${d}`; v = m + d; w = a - k + d; st = `괄호 안 ${a} − ${b} = ${a - b}, ${a - b} ÷ ${c} = ${m}, ${m} + ${d} = ${v}`; }
  if(t === 5){ const a = ri(10, 40), b = ri(2, 9), c = ri(2, 9), d = ri(3, Math.min(15, a - 3)); e = `${a} + ${b} × ${c} − ${d}`; v = a + b * c - d; w = (a + b) * c - d; st = `곱셈 ${b} × ${c} = ${b * c} 먼저, 그다음 앞에서부터 ${a} + ${b * c} − ${d} = ${v}`; }
  if(t === 6){ const a = ri(2, 9), b = ri(3, 12), c = ri(2, 9), d = ri(2, Math.min(20, a * b - 1)); e = `${a} × (${b} + ${c}) − ${d}`; v = a * (b + c) - d; w = a * b + c - d; st = `괄호 안 ${b} + ${c} = ${b + c}, ${a} × ${b + c} = ${a * (b + c)}, ${a * (b + c)} − ${d} = ${v}`; }
  if(t === 7){ const d = ri(2, 6), k = ri(2, 6), c = ri(2, 6), b = d * k, e2 = ri(2, 15), a = k * c + ri(5, 30); e = `${a} − ${b} × ${c} ÷ ${d} + ${e2}`; v = a - k * c + e2; w = (a - b) * c; st = `곱셈과 나눗셈을 앞에서부터: ${b} × ${c} = ${b * c}, ${b * c} ÷ ${d} = ${k * c}. 그다음 ${a} − ${k * c} + ${e2} = ${v}`; }
  return mcN(`${e} = ?`, v, [w, ...shuffle([v + 2, v - 2, v + 10, v - 10, v + 1])],
    `혼합 계산은 ( ) 안 → 곱셈·나눗셈 → 덧셈·뺄셈 순서예요. ${st}`);
};
G.factor = () => {
  const t = ri(1, 3);
  if(t === 1){
    const n = pk([12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 50, 54, 56, 60, 63, 64, 72, 75, 80, 84, 90, 96, 100]), ds = divisors(n), c = ds.length;
    return mcN(`${n}의 약수는 모두 몇 개일까요?`, c, shuffle([c - 1, c + 1, c + 2, c - 2]), `${n}의 약수: ${ds.join(', ')} → 모두 ${c}개`, '개');
  }
  if(t === 2){
    const n = pk([24, 30, 36, 40, 42, 48, 54, 60, 72, 84, 90]), ds = divisors(n).filter(x => x > 1 && x < n);
    const non = shuffle(range(4, Math.floor(n / 2)).filter(x => n % x)); if(!non.length) return null;
    return mc(`다음 중 ${n}의 약수가 <u>아닌</u> 것은?`, non[0], shuffle(ds).slice(0, 3),
      `${n}의 약수는 ${ds.join(', ')}과 1, ${n}이에요. ${n} ÷ ${non[0]}${['은', '는'][batchim(non[0]) ? 0 : 1]} 나누어떨어지지 않아요.`);
  }
  const k = ri(3, 9), m = ri(4, 12), v = k * m;
  const wr = shuffle([v + 1, v - 1, v + 2, v - 2, k * (m + 1) + 1, k * (m - 1) - 1]).filter(x => x % k);
  return mcN(`다음 중 ${k}의 배수는?`, v, wr, `${v} = ${k} × ${m}이라서 ${k}의 배수예요. ${k}의 배수는 ${k}${J(k, '을', '를').slice(String(k).length)} 1배, 2배, 3배… 한 수예요.`);
};
G.gcdlcm = () => {
  const g = ri(2, 9), x = ri(2, 7), y = ri(2, 7); if(x === y || gcd(x, y) !== 1) return null;
  const a = g * x, b = g * y, L = g * x * y;
  const da = divisors(a), db = divisors(b), cd = da.filter(v => b % v === 0);
  if(Math.random() < .5){
    return wkx(mcN(`${J(a, '과', '와')} ${b}의 최대공약수는?`, g, shuffle([L, cd.length > 2 ? cd[cd.length - 2] : 1, a * b, g * 2]),
      `${a}의 약수: ${da.join(', ')}<br>${b}의 약수: ${db.join(', ')}<br>공약수 ${cd.join(', ')} 중 가장 큰 수 ${JY(g)}`), 'gcdlcm', {a, b});
  }
  const ma = range(1, L / a).map(i => a * i), mb = range(1, L / b).map(i => b * i);
  return wkx(mcN(`${J(a, '과', '와')} ${b}의 최소공배수는?`, L, shuffle([a * b, g, L * 2, L + g]),
    `${a}의 배수: ${ma.join(', ')}…<br>${b}의 배수: ${mb.join(', ')}…<br>처음으로 같아지는 ${L}이 최소공배수예요.`), 'gcdlcm', {a, b});
};
G.range = () => {
  const a = ri(15, 70), b = a + ri(4, 9);
  const [k1, k2] = pk([['이상', '이하'], ['이상', '미만'], ['초과', '이하'], ['초과', '미만']]);
  const inR = x => (k1 === '이상' ? x >= a : x > a) && (k2 === '이하' ? x <= b : x < b);
  const edge = Math.random() < .5;
  const right = edge && k1 === '이상' ? a : edge && k2 === '이하' ? b : ri(a + 1, b - 1);
  const ex = [a, b].filter(x => !inR(x)), rest = shuffle([a - 1, b + 1, a - 2, b + 2]);
  const say = {이상: `${J(a, '과', '와')} 같거나 큰 수`, 초과: `${a}보다 큰 수(${J(a, '은', '는')} 들어가지 않아요)`, 이하: `${J(b, '과', '와')} 같거나 작은 수`, 미만: `${b}보다 작은 수(${J(b, '은', '는')} 들어가지 않아요)`};
  return mcN(`${a} ${k1} ${b} ${k2}인 수는?`, right, [...ex, ...rest], `${a} ${k1}: ${say[k1]}<br>${b} ${k2}: ${say[k2]}`);
};
G.round = () => {
  const p = pk([10, 100, 1000]), n = ri(p * 3 + 1, Math.min(99999, p * 100)); if(n % p === 0) return null;
  const up = Math.ceil(n / p) * p, dn = Math.floor(n / p) * p, low = Math.floor((n % p) / (p / 10)), rd = low >= 5 ? up : dn;
  const kind = pk(['올림', '버림', '반올림']), v = {올림: up, 버림: dn, 반올림: rd}[kind], pn = {10: '십', 100: '백', 1000: '천'}[p];
  const why = {올림: `${pn}의 자리 아래 수를 올려서 ${N(up)}`, 버림: `${pn}의 자리 아래 수를 버려서 ${N(dn)}`, 반올림: `바로 아래 자리 숫자가 ${low}${low >= 5 ? '(5 이상)이라 올려서' : '(5 미만)라 버려서'} ${N(rd)}`}[kind];
  const wr = [up, dn, Math.ceil(n / (p * 10)) * p * 10, Math.floor(n / (p * 10)) * p * 10, p > 10 ? Math.round(n / (p / 10)) * (p / 10) : up + p, up + p, dn - p];
  return wkx(mcN(`${N(n)}${['을', '를'][batchim(n) ? 0 : 1]} ${kind}하여 ${pn}의 자리까지 나타내면?`, v, wr, `${kind}: ${why}`), 'round', {n, p, kind});
};

// ----- 2구역: 분수와 소수 -----
G.fracpic = () => {
  const d = ri(3, 10), k = ri(1, d - 1);
  const fig = d <= 8 && Math.random() < .5 ? svgPie(d, k) : svgBar(d, k);
  return mc(`색칠한 부분은 전체의 얼마일까요?${fig}`, fr(k, d), shuffle([fr(d - k, d), fr(k, d - k), fr(d, k), fr(k, d + 1)]),
    `전체를 똑같이 ${JR(d)} 나눈 것 중 ${k}만큼 색칠했으니 ${fr(k, d)}예요.`);
};
G.mixconv = () => {
  const d = pk([3, 4, 5, 6, 8, 10]), w = ri(1, 5), r = ri(1, d - 1), n = w * d + r;
  if(Math.random() < .5){
    const wr = [mixH(w + 1, r, d), w > 1 ? mixH(w - 1, r, d) : null, d - r !== r ? mixH(w, d - r, d) : null, w < d && w !== r ? mixH(r, w, d) : null, mixH(w, r, d + 1)];
    return mc(`가분수 ${fr(n, d)}${['을', '를'][batchim(n) ? 0 : 1]} 대분수로 나타내면?`, mixH(w, r, d), wr,
      `${n} ÷ ${d} = ${w} ··· ${r}이므로 ${fr(n, d)} = ${mixH(w, r, d)}예요.`);
  }
  return mc(`대분수 ${mixH(w, r, d)}${['을', '를'][batchim(r) ? 0 : 1]} 가분수로 나타내면?`, fr(n, d), shuffle([fr(w + r, d), fr(w * d, d), fr(n + 1, d), fr(n - 1, d)]),
    `자연수 ${J(w, '은', '는')} ${fr(w * d, d)}이므로 ${fr(w * d, d)} + ${fr(r, d)} = ${fr(n, d)}예요.`);
};
G.fsame = () => {
  const d = pk([4, 5, 6, 8, 10, 12]), a = ri(1, d - 1), b = ri(1, d - 1), mixed = Math.random() < .5, w1 = mixed ? ri(1, 5) : 0, w2 = mixed ? ri(1, 3) : 0;
  const x = F(w1 * d + a, d), y = F(w2 * d + b, d), L = (u, v) => mixed ? mixH(u, v, d) : fr(v, d), wk = add => ({mx: 1, w1, a, b: d, w2, c: b, d, add});
  if(Math.random() < .5){ const s = fadd(x, y);
    // 자주 하는 실수: 분모끼리도 더하기, 받아올림 잊기, 자연수끼리 곱하기
    const r = mcF(`${L(w1, a)} + ${L(w2, b)} = ?`, s, [fadd(F(w1 + w2), F(a + b, 2 * d)), a + b > d ? fsub(s, F(1)) : null, mixed ? fadd(F(w1 * w2), F(a + b, d)) : null, fadd(s, F(1, d)), a + b >= d ? null : fadd(s, F(1))],
      `분모가 같으면 분모는 그대로, 분자끼리 더해요.${mixed ? ` 자연수끼리 ${w1} + ${w2}, 분수끼리 ${a} + ${b}.` : ''} ${a + b >= d ? `분자가 분모보다 크면 자연수로 받아올림해요.` : ''} → ${H(s)}<br>분모끼리 더하면 안 돼요!`);
    return mixed && a + b !== d ? wkx(r, 'fsame', wk(true)) : r; }
  if(feq(x, y) || x.n * y.d < y.n * x.d) return null;
  const s = fsub(x, y), borrow = mixed && a < b;
  // 자주 하는 실수: 큰 분자에서 작은 분자 거꾸로 빼기, 1을 10으로 받아내리기, 받아내림 뒤 자연수 안 줄이기
  const r = mcF(`${L(w1, a)} − ${L(w2, b)} = ?`, s, [borrow ? fadd(F(w1 - w2), F(b - a, d)) : F(Math.abs(a - b) || 1, 2 * d), borrow && a + 10 - b > 0 ? fadd(F(w1 - 1 - w2), F(a + 10 - b, d)) : null, borrow ? fadd(s, F(1)) : null, fadd(s, F(1, d)), s.n > s.d ? fsub(s, F(1, d)) : fadd(s, F(2, d))],
    `분모가 같으면 분자끼리 빼요.${borrow ? ` ${fr(a, d)}에서 ${fr(b, d)}를 뺄 수 없으니 자연수 1을 ${fr(d, d)}로 바꿔 받아내림해요(10이 아니에요!).` : ''} → ${H(s)}`);
  return mixed && a !== b && (borrow ? w1 - 1 - w2 >= 1 : w1 - w2 >= 1) ? wkx(r, 'fsame', wk(false)) : r;
};
G.reduce = () => {
  const q0 = pk([3, 4, 5, 6, 8, 10, 12]), p0 = ri(1, q0 - 1); if(gcd(p0, q0) !== 1) return null;
  const m = pk([4, 6, 8, 9, 10, 12]), n = p0 * m, d = q0 * m;
  const parts = shuffle(divisors(m).filter(x => x > 1 && x < m)).map(f => fr(n / f, d / f));
  // 자주 하는 실수: 덜 약분하기, 분자·분모에서 같은 수 빼기, 분자만 나누기
  return wkx(mc(`${fr(n, d)}${['을', '를'][batchim(n) ? 0 : 1]} 기약분수로 나타내면?`, fr(p0, q0), [parts[0], n > m ? fr(n - m, d - m) : null, fr(p0, d), parts[1], fr(p0 + 1, q0)],
    `분자와 분모를 최대공약수 ${JR(m)} 나누면 ${fr(p0, q0)}. ${parts[0] ? `${parts[0]}처럼 아직 더 약분할 수 있으면 기약분수가 아니에요.` : ''} 분자와 분모에서 같은 수를 빼면 크기가 달라져요.`), 'reduce', {n, d, g: m, p: p0, q: q0});
};
G.common = () => {
  if(Math.random() < .5){
    const [b, d] = denPick();
    const a = cop(b), c = cop(d); if(gcd(a, b) > 1 || gcd(c, d) > 1) return null;
    const L = lcm(b, d), P = (x, y) => `(${x}, ${y})`;
    return wkx(mc(`${fr(a, b)}${J(a, '과', '와').slice(String(a).length)} ${fr(c, d)}${['을', '를'][batchim(c) ? 0 : 1]} 가장 작은 공통분모로 통분하면?`,
      P(fr(a * L / b, L), fr(c * L / d, L)), [b * d !== L ? P(fr(a * d, b * d), fr(c * b, b * d)) : null, P(fr(a, L), fr(c, L)), P(fr(a + L - b, L), fr(c + L - d, L)), P(fr(a * L / b, L), fr(c, L))],
      `${J(b, '과', '와')} ${d}의 최소공배수 ${J(L, '을', '를')} 공통분모로 해요: ${fr(a, b)} = ${fr(a * L / b, L)}, ${fr(c, d)} = ${fr(c * L / d, L)}<br>분모에 곱한 수를 분자에도 곱해야 해요(더하면 안 돼요).`), 'common', {a, b, c, d});
  }
  const fs = []; let guard = 0;
  while(fs.length < 4 && guard++ < 60){ const d = pk([2, 3, 4, 6, 8, 12]), n = ri(1, d - 1); const f = F(n, d); if(f.d !== d) continue; if(!fs.some(g => feq(g, f))) fs.push(f); }
  if(fs.length < 4) return null;
  const big = Math.random() < .5, sorted = fs.slice().sort((x, y) => x.n * y.d - y.n * x.d), right = big ? sorted[3] : sorted[0];
  return mc(`다음 중 가장 ${big ? '큰' : '작은'} 분수는?`, fr(right.n, right.d), fs.filter(f => f !== right).map(f => fr(f.n, f.d)),
    `분모를 24로 통분해서 비교해요: ${sorted.map(f => `${fr(f.n, f.d)} = ${fr(f.n * 24 / f.d, 24)}`).join(', ')}`);
};
const denPair = denPick; // data.js의 분모 짝 중에서
G.fadd = () => {
  const [b, d] = denPair(), a = cop(b), c = cop(d); if(gcd(a, b) > 1 || gcd(c, d) > 1) return null;
  const mixed = Math.random() < .45, w1 = mixed ? ri(1, 4) : 0, w2 = mixed ? ri(1, 3) : 0;
  const x = F(w1 * b + a, b), y = F(w2 * d + c, d), s = fadd(x, y), L = lcm(b, d), A = a * L / b, C = c * L / d;
  const wrong1 = F((w1 + w2) * (b + d) + a + c, b + d), over = A + C >= L;
  const rA = mcF(`${H(x)} + ${H(y)} = ?`, s, [wrong1, over ? fsub(s, F(1)) : fadd(s, F(1)), fadd(s, F(1, L)), A + C > 1 ? fsub(s, F(1, L)) : null],
    `${mixed ? `자연수끼리 ${w1} + ${w2} = ${w1 + w2}, ` : ''}분수끼리는 ${JR(L)} 통분해서 ${fr(A, L)} + ${fr(C, L)} = ${fr(A + C, L)} → ${H(s)}<br>분모끼리 더하면 안 돼요!`);
  return mixed ? (A + C === L ? rA : wkx(rA, 'fadd', {mx: 1, w1, a, b, w2, c, d, add: true})) : wkx(rA, 'fadd', {a, b, c, d, add: true});
};
G.fsub = () => {
  const [b, d] = denPair(), a = cop(b), c = cop(d); if(gcd(a, b) > 1 || gcd(c, d) > 1) return null;
  const mixed = Math.random() < .55, w1 = mixed ? ri(2, 6) : 0, w2 = mixed ? ri(1, w1 - 1) : 0;
  const x = F(w1 * b + a, b), y = F(w2 * d + c, d), s = fsub(x, y); if(s.n <= 0) return null;
  const L = lcm(b, d), A = a * L / b, C = c * L / d, borrow = A < C;
  const noBorrow = fadd(F(w1 - w2), F(Math.abs(A - C), L));
  const rS = mcF(`${H(x)} − ${H(y)} = ?`, s, [mixed && borrow ? noBorrow : F(Math.abs(a - c) || 1, Math.abs(b - d) || 1), fadd(s, F(1)), fadd(s, F(1, L)), s.n * L > s.d ? fsub(s, F(1, L)) : null, mixed ? null : F(a + c, L)],
    `${JR(L)} 통분: ${H(x)} − ${H(y)} → ${mixed ? `${w1}${fr(A, L)} − ${w2}${fr(C, L)}` : `${fr(A, L)} − ${fr(C, L)}`}${borrow && mixed ? `<br>${fr(A, L)}에서 ${fr(C, L)}${['을', '를'][batchim(C) ? 0 : 1]} 뺄 수 없어서 자연수 1을 ${fr(L, L)}(으)로 바꿔 받아내림해요.` : ''}<br>답: ${H(s)}`);
  return mixed ? (A === C || (borrow && w1 - 1 - w2 < 1) ? rS : wkx(rS, 'fsub', {mx: 1, w1, a, b, w2, c, d, add: false})) : wkx(rS, 'fsub', {a, b, c, d, add: false});
};
G.fmul = () => {
  const t = ri(1, 4), b = pk([3, 4, 5, 6, 8, 10, 12]), a = ri(1, b - 1); if(gcd(a, b) > 1) return null;
  if(t === 1){ const n = ri(2, 12), s = F(n * a, b);
    return wkx(mcF(`${n} × ${fr(a, b)} = ?`, s, [F(a, b), F(a, n * b), F(n + a, b), fadd(s, F(1, b))], `${n} × ${fr(a, b)} = ${fr(`${n} × ${a}`, b)} = ${Hi(F(n * a, b))}${s.d === 1 || s.n > s.d ? ` = ${H(s)}` : ''}<br>자연수는 분자에만 곱해요.`), 'fmul', {f: 1, n, a, b}); }
  if(t === 2){ const d = pk([2, 3, 4, 5, 6, 8]), c = ri(1, d - 1); if(gcd(c, d) > 1) return null; const s = F(a * c, b * d);
    return wkx(mcF(`${fr(a, b)} × ${fr(c, d)} = ?`, s, [F(a * d, b * c), F(a + c, b + d), F(a * c, b + d), F(a + c, b * d)], `분자끼리, 분모끼리 곱해요: ${fr(`${a} × ${c}`, `${b} × ${d}`)} = ${H(s)}`), 'fmul', {f: 2, a, b, c, d}); }
  if(t === 3){ const w = ri(1, 3), n = ri(2, 6), x = F(w * b + a, b), s = fmul(x, F(n));
    return mcF(`${mixH(w, a, b)} × ${n} = ?`, s, [fadd(F(w * n), F(a, b)), fadd(F(w * n), F(a * n, b * n)), fadd(s, F(1, b)), fadd(s, F(1))], `대분수를 가분수로 바꿔요: ${fr(w * b + a, b)} × ${n} = ${fr((w * b + a) * n, b)} = ${H(s)}<br>자연수 부분만 곱하면 안 돼요.`); }
  const w = ri(1, 3), d = pk([2, 3, 4, 5, 6, 8]), c = ri(1, d - 1); if(gcd(c, d) > 1) return null;
  const x = F(w * b + a, b), s = fmul(x, F(c, d));
  return wkx(mcF(`${mixH(w, a, b)} × ${fr(c, d)} = ?`, s, [fadd(F(w), F(a * c, b * d)), F((w * b + a) * d, b * c), fadd(s, F(1, b * d)), fadd(s, F(1))], `대분수를 가분수로 바꿔요: ${fr(w * b + a, b)} × ${fr(c, d)} = ${fr((w * b + a) * c, b * d)} = ${H(s)}`), 'fmul', {f: 3, w, a, b, c, d});
};
G.decbase = () => {
  const t = ri(1, 3);
  if(t === 1){
    const p = ri(1, 3), d = ri(2, 9), digs = [ri(1, 9)]; for(let i = 1; i <= 3; i++){ let x; do { x = ri(0, 9); } while(x === d); digs.push(i === 3 && x === 0 ? 1 : x); }
    if(digs[0] === d) return null; digs[p] = d; if(digs[3] === 0) digs[3] = d === 1 ? 2 : 1;
    const s = `${digs[0]}.${digs[1]}${digs[2]}${digs[3]}`;
    return mcD(`${s}에서 숫자 ${J(d, '이', '가')} 나타내는 수는?`, D(d, p), shuffle([D(d, p === 1 ? 2 : 1), D(d, p === 3 ? 2 : 3), F(d)]),
      `${J(d, '은', '는')} 소수 ${['', '첫째', '둘째', '셋째'][p]} 자리 숫자라서 ${decStr(D(d, p))}${J(1, '을', '를').slice(1)} 나타내요.`);
  }
  if(t === 2){ const k = ri(101, 999); if(k % 10 === 0) return null;
    return mcD(`0.01이 ${k}개인 수는?`, D(k, 2), shuffle([D(k, 1), D(k, 3), F(k)]), `0.01이 100개면 1이에요. 0.01이 ${k}개면 ${decStr(D(k, 2))}예요.`); }
  const k = ri(3, 9), A = D(k, 1), B = D((k - 1) * 10 + ri(1, 9), 2), C = D((k - 1) * 100 + ri(11, 99), 3), E = D(ri(1, 9), 2);
  if(feq(B, C)) return null;
  return mcD('다음 중 가장 큰 수는?', A, [C, B, E], `일의 자리, 소수 첫째 자리 순서로 비교해요. 소수 첫째 자리가 ${k}인 ${decStr(A)}가 가장 커요. 자리 수가 많다고 큰 수가 아니에요!`);
};
G.decadd = () => {
  let A = ri(11, 99), B = ri(101, 999); if(A % 10 === 0 || B % 10 === 0) return null;
  if(Math.random() < .5){ const s = A * 10 + B;
    return wkx(mcD(`${decStr(D(A, 1))} + ${decStr(D(B, 2))} = ?`, D(s, 2), [D(A + B, 2), D(A + B, 1), ...shuffle([D(s + 10, 2), D(s - 10, 2), D(s + 100, 2)])], `끝자리가 아니라 소수점끼리 맞춰 써요: ${decStr(D(A, 1))}0 + ${decStr(D(B, 2))} = ${decStr(D(s, 2))}`), 'decadd', {A, pa: 1, B, pb: 2, add: true}); }
  const big = A * 10 > B ? D(A, 1) : D(B, 2), small = A * 10 > B ? D(B, 2) : D(A, 1), s = fsub(big, small);
  return wkx(mcD(`${decStr(big)} − ${decStr(small)} = ?`, s, [D(Math.abs(A - B), 2), D(Math.abs(A - B), 1), ...shuffle([fadd(s, D(1, 1)), fsub(s, D(1, 2)).n > 0 ? fsub(s, D(1, 2)) : fadd(s, D(1, 2)), fadd(s, F(1))])], `소수점끼리 맞춰 쓰고 같은 자리끼리 빼요: ${decStr(big)} − ${decStr(small)} = ${decStr(s)}`), 'decadd', {A, pa: 1, B, pb: 2, add: false});
};
G.decmul = () => {
  const t = ri(1, 3); let a, p1, b, p2;
  if(t === 1){ a = ri(12, 99); p1 = ri(1, 2); b = ri(2, 9); p2 = 0; }
  else if(t === 2){ a = ri(2, 39); p1 = 1; b = ri(2, 9); p2 = 1; }
  else { a = ri(11, 99); p1 = pk([1, 2]); b = ri(11, 49); p2 = 1; }
  if(a % 10 === 0) return null;
  const P = a * b, pl = p1 + p2, s = D(P, pl), x = D(a, p1), y = D(b, p2);
  return wkx(mcD(`${decStr(x)} × ${decStr(y)} = ?`, s, [D(P, pl - 1), D(P, pl + 1), D(P + 1, pl), D(P, Math.max(0, pl - 2))],
    `소수점 없이 ${a} × ${b} = ${P}${J(P, '을', '를').slice(String(P).length)} 구하고, 소수점 아래 자리 수가 모두 ${pl}개이니 ${decStr(s)}`), 'decmul', {a, p1, b, p2});
};
G.fracdec = () => {
  const [n, d] = pk([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [3, 10], [7, 10], [9, 10], [1, 20], [3, 20], [7, 20], [1, 25], [4, 25], [6, 25]]);
  if(Math.random() < .5){
    const v = F(n, d), str = decStr(v);
    return mc(`${fr(n, d)}${['을', '를'][batchim(n) ? 0 : 1]} 소수로 나타내면?`, str, [`${n}.${d}`, decStr(fmul(v, F(10))), decStr(fmul(v, F(1, 10))), `0.${n}`].filter(s => s !== str),
      `분모를 10, 100으로 만들어요: ${fr(n, d)} = ${fr(n * (d <= 10 ? 10 / d : 100 / d), d <= 10 ? 10 : 100)} = ${str}`);
  }
  const v = F(n, d), str = decStr(v), raw = Math.round(n / d * (str.length > 3 ? 100 : 10)), den = str.length > 3 ? 100 : 10;
  return mc(`${str}${['을', '를'][1]} 기약분수로 나타내면?`, fr(n, d), [raw !== n || den !== d ? fr(raw, den) : null, fr(d, n), fr(n, d * 10), fr(raw, den * 10)],
    `${str} = ${fr(raw, den)}이고, 약분하면 기약분수 ${fr(n, d)}예요.`);
};

// ----- 3구역: 도형과 측정 -----
G.angle = () => {
  const t = ri(1, 3);
  if(t === 1){ const a = 5 * ri(6, 22), b = 5 * ri(6, 22), c = 180 - a - b; if(c < 25) return null;
    return mcN(`삼각형에서 □ 안에 알맞은 각도는?${svgTri(a, b)}`, c, shuffle([360 - a - b, a + b, 180 - a, 180 - b]), `삼각형의 세 각의 크기의 합은 180°예요. 180° − ${a}° − ${b}° = ${c}°`, '°'); }
  if(t === 2){ const a = 5 * ri(14, 28), b = 5 * ri(14, 28), c = 5 * ri(14, 28), d = 360 - a - b - c; if(d < 50 || d > 170) return null;
    return mcN(`사각형의 세 각이 ${a}°, ${b}°, ${c}°일 때 나머지 한 각은?`, d, shuffle([d + 180 <= 300 ? d + 180 : d + 20, 540 - a - b - c, d + 10, d - 10]), `사각형의 네 각의 크기의 합은 360°예요. 360° − ${a}° − ${b}° − ${c}° = ${d}°`, '°'); }
  const x = pk([ri(3, 17) * 5, 90, ri(19, 35) * 5]), ans = x < 90 ? '예각' : x === 90 ? '직각' : '둔각';
  return mc(`${x}°인 각은 어떤 각일까요?`, ans, ['예각', '직각', '둔각'].filter(s => s !== ans),
    `0°보다 크고 직각보다 작은 각은 예각, 직각보다 크고 180°보다 작은 각은 둔각이에요.`, 3);
};
G.trikind = () => {
  const t = ri(1, 3);
  if(t === 1){
    let A; const k = ri(1, 3);
    if(k === 1){ const a = 5 * ri(11, 16), b = 5 * ri(11, 16); A = [a, b, 180 - a - b]; if(A[2] >= 90 || A[2] <= 0) return null; }
    else if(k === 2){ const a = 5 * ri(5, 13); A = [90, a, 90 - a]; }
    else { const o = 5 * ri(20, 28), a = 5 * ri(3, Math.floor((180 - o) / 5) - 3); A = [o, a, 180 - o - a]; if(A[2] <= 0) return null; }
    A = shuffle(A);
    const ans = ['예각삼각형', '직각삼각형', '둔각삼각형'][k - 1];
    return mc(`세 각이 ${A.join('°, ')}°인 삼각형의 이름은?`, ans, ['예각삼각형', '직각삼각형', '둔각삼각형'].filter(s => s !== ans),
      '세 각이 모두 예각이면 예각삼각형, 한 각이 직각이면 직각삼각형, 한 각이 둔각이면 둔각삼각형이에요.', 3);
  }
  if(t === 2){
    if(Math.random() < .5){ const x = 5 * ri(5, 16), top = 180 - 2 * x;
      return mcN(`이등변삼각형의 한 밑각이 ${x}°일 때 꼭지각은?`, top, shuffle([180 - x, 2 * x, 90 - x > 0 ? 90 - x : x + 5, top + 10]), `이등변삼각형은 두 밑각의 크기가 같아요. 180° − ${x}° − ${x}° = ${top}°`, '°'); }
    const y = 10 * ri(3, 14), base = (180 - y) / 2;
    return mcN(`이등변삼각형의 꼭지각이 ${y}°일 때 한 밑각은?`, base, shuffle([180 - y, y / 2, base + 10, 2 * base]), `두 밑각의 크기가 같으니 (180° − ${y}°) ÷ 2 = ${base}°`, '°');
  }
  const a = ri(5, 15), b = ri(3, 12); if(a === b || 2 * a <= b) return null;
  return mcN(`길이가 같은 두 변이 ${a} cm, 나머지 한 변이 ${b} cm인 이등변삼각형의 둘레는?`, 2 * a + b, shuffle([a + 2 * b, a + b, 3 * a, 2 * (a + b)]), `${a} + ${a} + ${b} = ${2 * a + b} (cm)`, ' cm');
};
G.quadkind = () => {
  const NAMES4 = ['사다리꼴', '평행사변형', '마름모', '직사각형', '정사각형'];
  const facts = [['평행한 변이 한 쌍이라도 있는 사각형', '사다리꼴'], ['마주 보는 두 쌍의 변이 서로 평행한 사각형', '평행사변형'], ['네 변의 길이가 모두 같은 사각형', '마름모'], ['네 각이 모두 직각인 사각형', '직사각형'], ['네 각이 모두 직각이고 네 변의 길이가 모두 같은 사각형', '정사각형']];
  const t = ri(1, 3);
  if(t === 1){ const [d, ans] = pk(facts);
    return mc(`"${d}"의 이름은?`, ans, shuffle(NAMES4.filter(s => s !== ans)), facts.map(([x, y]) => `${y}: ${x}`).join('<br>')); }
  if(t === 2){ const a = 5 * ri(8, 32), shape = pk(['평행사변형', '마름모']);
    return mcN(`${shape}에서 한 각이 ${a}°일 때, 이웃한 각은?`, 180 - a, shuffle([a, 360 - a, 90 - a > 0 ? 90 - a : a - 90, 180 - a + 10]), `${shape}에서 이웃한 두 각의 크기의 합은 180°예요. 180° − ${a}° = ${180 - a}°`, '°'); }
  const s = ri(4, 16);
  return mcN(`한 변이 ${s} cm인 마름모의 둘레는?`, 4 * s, shuffle([2 * s, s * s, 3 * s, 4 * s + 4]), `마름모는 네 변의 길이가 모두 같아요. ${s} × 4 = ${4 * s} (cm)`, ' cm');
};
G.polygon = () => {
  const NM = {4: '사각형', 5: '오각형', 6: '육각형', 7: '칠각형', 8: '팔각형', 9: '구각형'}, n = ri(4, 9), dg = n * (n - 3) / 2;
  if(Math.random() < .6) return mcN(`${NM[n]}의 대각선은 모두 몇 개일까요?`, dg, shuffle([n * (n - 3), n, n - 3, dg + 1, dg - 1]),
    `한 꼭짓점에서 그을 수 있는 대각선은 ${n} − 3 = ${n - 3}개. ${n}개 꼭짓점에서 그으면 같은 대각선을 두 번 세니까 ${n} × ${n - 3} ÷ 2 = ${dg}개`, '개');
  return mc(`꼭짓점이 ${n}개인 다각형의 이름은?`, NM[n], [NM[n + 1], NM[n - 1], ...shuffle(Object.values(NM).filter(s => s !== NM[n]))], `변과 꼭짓점이 ${n}개인 다각형은 ${NM[n]}이에요.`);
};
G.perim = () => {
  const t = ri(1, 3), NM = {3: '정삼각형', 4: '정사각형', 5: '정오각형', 6: '정육각형', 8: '정팔각형'};
  // 자주 하는 실수: 넓이와 혼동(가로 × 세로), 가로 + 세로만, 한 쌍만 두 배, 모든 다각형을 4로 곱하기
  if(t === 1){ const w = ri(5, 25), h = ri(3, 18); if(w === h) return null;
    return wkx(mcN(`가로 ${w} cm, 세로 ${h} cm인 직사각형의 둘레는?`, 2 * (w + h), [w * h, w + h, 2 * w + h, w + 2 * h, 4 * w], `(가로 + 세로) × 2 = (${w} + ${h}) × 2 = ${2 * (w + h)} (cm)<br>가로 × 세로는 넓이예요!`, ' cm'), 'perim', {t: 'rect', w, h}); }
  if(t === 2){ const n = pk([3, 5, 6, 8]), s = ri(3, 15);
    return wkx(mcN(`한 변이 ${s} cm인 ${NM[n]}의 둘레는?`, n * s, [4 * s, (n - 1) * s, n + s, s * s, n * s + n], `${NM[n]}은 ${n}개의 변의 길이가 모두 같아요. ${s} × ${n} = ${n * s} (cm)`, ' cm'), 'perim', {t: 'reg', n, s}); }
  const n = pk([3, 4, 5, 6, 8]), s = ri(3, 15), P = n * s;
  return mcN(`둘레가 ${P} cm인 ${NM[n]}의 한 변은?`, s, [P - n, P % 4 === 0 && n !== 4 ? P / 4 : null, P * n, s + 1, s * 2], `둘레 ÷ 변의 수 = ${P} ÷ ${n} = ${s} (cm)`, ' cm');
};
const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]];
G.area = () => {
  const t = pk(['rect', 'para', 'para', 'tri', 'tri', 'rhom', 'trap', 'trap']);
  if(t === 'rect'){ const w = ri(4, 18), h = ri(3, 12); if(w === h) return null;
    return wkx(mcN(`직사각형의 넓이는?${svgShape([[0, 0], [w, 0], [w, h], [0, h]], [[w / 2, h, `${w} cm`, null, 0, 15], [w, h / 2, `${h} cm`, null, 30, 0]])}`, w * h, shuffle([2 * (w + h), w + h, w * h / 2 | 0, w * h + w]),
      `(가로) × (세로) = ${w} × ${h} = ${w * h} (cm²)`, ' cm²'), 'area', {t, w, h}); }
  if(t === 'para'){ const [o, h, s] = pk(TRIPLES), b = ri(Math.max(o + 2, 6), o + 12);
    const fig = svgShape([[o, 0], [o + b, 0], [b, h], [0, h]], [[(o + b) / 2, h, `${b} cm`, null, 0, 15], [o / 2, h / 2, `${s} cm`, null, -34, 0], [o, h / 2, `${h} cm`, '#e0563b', 28, 0]], [[[o, 0], [o, h]]]);
    return wkx(mcN(`평행사변형의 넓이는?${fig}`, b * h, shuffle([b * s, b * h / 2 | 0, 2 * (b + s), b * h + b]), `(밑변) × (높이) = ${b} × ${h} = ${b * h} (cm²). 비스듬한 변 ${s} cm는 높이가 아니에요!`, ' cm²'), 'area', {t, b, h, s}); }
  if(t === 'tri'){ const [o, h, s] = pk(TRIPLES), b = ri(o + 2, o + 12); if((b * h) % 2) return null;
    const fig = svgShape([[o, 0], [b, h], [0, h]], [[b / 2, h, `${b} cm`, null, 0, 15], [o / 2, h / 2, `${s} cm`, null, -34, 0], [o, h / 2, `${h} cm`, '#e0563b', 28, 0]], [[[o, 0], [o, h]]]);
    return wkx(mcN(`삼각형의 넓이는?${fig}`, b * h / 2, shuffle([b * h, b * s / 2 % 1 ? b * s : b * s / 2, b + h + s, b * h / 2 + h]), `(밑변) × (높이) ÷ 2 = ${b} × ${h} ÷ 2 = ${b * h / 2} (cm²)`, ' cm²'), 'area', {t, b, h, s}); }
  if(t === 'rhom'){ const p = 2 * ri(3, 10), q = 2 * ri(2, 8); if(p === q) return null;
    const fig = svgShape([[p / 2, 0], [p, q / 2], [p / 2, q], [0, q / 2]], [[p * .78, q / 2, `${p} cm`, '#e0563b', 0, 13], [p / 2, q * .2, `${q} cm`, '#e0563b', 28, 0]], [[[0, q / 2], [p, q / 2]], [[p / 2, 0], [p / 2, q]]]);
    return wkx(mcN(`마름모의 넓이는?${fig}`, p * q / 2, shuffle([p * q, p + q, p * q / 4 % 1 ? p * q * 2 : p * q / 4, 2 * (p + q)]), `(한 대각선) × (다른 대각선) ÷ 2 = ${p} × ${q} ÷ 2 = ${p * q / 2} (cm²)`, ' cm²'), 'area', {t, p, q}); }
  const a = ri(3, 10), b = a + ri(2, 8), h = ri(3, 10); if(((a + b) * h) % 2) return null;
  const off = (b - a) / 2, fig = svgShape([[off, 0], [off + a, 0], [b, h], [0, h]], [[b / 2, 0, `${a} cm`, null, 0, -14], [b / 2, h, `${b} cm`, null, 0, 15], [off + a, h / 2, `${h} cm`, '#e0563b', 28, 0]], [[[off + a, 0], [off + a, h]]]);
  return wkx(mcN(`사다리꼴의 넓이는?${fig}`, (a + b) * h / 2, shuffle([(a + b) * h, b * h, a * b * h / 2 % 1 ? a * h : a * b * h / 2, (a + b) * h / 2 + h]), `(윗변 + 아랫변) × (높이) ÷ 2 = (${a} + ${b}) × ${h} ÷ 2 = ${(a + b) * h / 2} (cm²)`, ' cm²'), 'area', {t: 'trap', a, b, h});
};
G.areaunit = () => {
  const t = ri(1, 3), a = ri(2, 30);
  if(t === 1) return mcN(`${a} m²는 몇 cm²일까요?`, a * 10000, shuffle([a * 100, a * 1000, a * 100000]), `1 m² = 100 cm × 100 cm = 10000 cm²예요. 그래서 ${a} m² = ${N(a * 10000)} cm²`, ' cm²');
  if(t === 2) return mcN(`${a} km²는 몇 m²일까요?`, a * 1000000, shuffle([a * 1000, a * 10000, a * 100000]), `1 km² = 1000 m × 1000 m = 1000000 m²예요.`, ' m²');
  return mcN(`${N(a * 10000)} cm²는 몇 m²일까요?`, a, shuffle([a * 10, a * 100, a * 1000]), `10000 cm² = 1 m²이니까 ${N(a * 10000)} cm² = ${a} m²`, ' m²');
};
G.unit = () => {
  const t = pk([['km', 'm', 1000, '길이'], ['L', 'mL', 1000, '들이'], ['L', 'mL', 1000, '들이'], ['kg', 'g', 1000, '무게'], ['kg', 'g', 1000, '무게'], ['cm', 'mm', 10, '길이']]);
  const [U, u, k] = t, a = ri(1, 9), b = k === 10 ? ri(1, 9) : ri(5, 950), v = a * k + b;
  // 자주 하는 실수: 1 L = 100 mL로 착각, 숫자를 이어 쓰기(3 L 50 mL → 350), 자리 잘못 맞추기
  if(Math.random() < .4){
    const wr = [a * 100 + b, a * 10000 + b, a + b, v + k, v - k, v + 1, v * 10]
      .filter(n => n >= 0 && n !== v).map(n => `${Math.floor(n / k)} ${U} ${n % k} ${u}`);
    return wkx(mc(`${N(v)} ${u}는 몇 ${U} 몇 ${u}일까요?`, `${a} ${U} ${b} ${u}`, wr.filter(x => !x.startsWith('0 ')), `1 ${U} = ${N(k)} ${u}예요. ${N(v)} ${u} = ${N(a * k)} ${u} + ${b} ${u} = ${a} ${U} ${b} ${u}`), 'unit', {U, u, m: k, a, b, rev: true});
  }
  const wr = k === 10 ? [a * 100 + b, a + b, Number(`${a}${b}`) === v ? v + 10 : Number(`${a}${b}`), a * 10 + b * 10] : [a * 100 + b, Number(`${a}${b}`), a * 10000 + b, a * 1000 + b * 10, a * 10 + b];
  return wkx(mcN(`${a} ${U} ${b} ${u}는 몇 ${u}일까요?`, v, wr, `1 ${U} = ${N(k)} ${u}예요 (${k === 1000 ? '100이 아니에요!' : '1 cm = 10 mm'}). ${a} ${U} ${b} ${u} = ${N(a * k)} ${u} + ${b} ${u} = ${N(v)} ${u}`, ' ' + u), 'unit', {U, u, m: k, a, b, rev: false});
};
G.time = () => {
  const t = ri(1, 3), hm = (h, m) => `${h ? `${h}시간 ` : ''}${m}분`.trim(), fromMin = n => hm(Math.floor(n / 60), n % 60);
  // 자주 하는 실수: 60분을 받아올리지 않기, 100으로 받아올림·받아내림, 받아내림 뒤 시간 안 줄이기, 작은 분에서 큰 분 거꾸로 빼기
  if(t === 1){ const h1 = ri(1, 4), m1 = ri(15, 55), h2 = ri(1, 3), m2 = ri(20, 55); if(m1 + m2 <= 60) return null;
    const tot = (h1 + h2) * 60 + m1 + m2, H2 = Math.floor(tot / 60), M2 = tot % 60;
    return wkx(mc(`${hm(h1, m1)} + ${hm(h2, m2)} = ?`, hm(H2, M2), [tot - 60, tot - 40, tot + 60, tot + 1].filter(n => n >= 0).map(fromMin),
      `분끼리 ${m1} + ${m2} = ${m1 + m2}분 = 1시간 ${M2}분. 60분은 1시간으로 받아올려요 → ${hm(H2, M2)}`), 'time', {t: 'add', h1, m1, h2, m2}); }
  if(t === 2){ const h1 = ri(3, 6), m1 = ri(5, 40), h2 = ri(1, h1 - 1), m2 = ri(m1 + 5, 55);
    const tot = h1 * 60 + m1 - h2 * 60 - m2, H2 = Math.floor(tot / 60), M2 = tot % 60;
    return wkx(mc(`${hm(h1, m1)} − ${hm(h2, m2)} = ?`, hm(H2, M2), [tot + 40, tot + 60, tot + 1, tot + 120].map(fromMin),
      `${m1}분에서 ${m2}분을 뺄 수 없으니 1시간을 60분으로 받아내림해요(100분이 아니에요!). ${60 + m1} − ${m2} = ${M2}분 → ${hm(H2, M2)}`), 'time', {t: 'sub', h1, m1, h2, m2}); }
  const h = ri(1, 4), m = ri(5, 55), v = h * 60 + m;
  return wkx(mcN(`${hm(h, m)}은 모두 몇 분일까요?`, v, [h * 100 + m, h * 10 + m, h + m, v + 60], `1시간 = 60분이에요 (100분이 아니에요). ${h} × 60 + ${m} = ${v}분`, '분'), 'time', {t: 'min', h, m});
};
G.symm = () => {
  const SH = [['정삼각형', 3, false], ['정사각형', 4, true], ['정사각형이 아닌 직사각형', 2, true], ['정사각형이 아닌 마름모', 2, true], ['평행사변형', 0, true], ['정오각형', 5, false], ['정육각형', 6, true], ['정삼각형이 아닌 이등변삼각형', 1, false]];
  const t = ri(1, 3);
  if(t === 1){ const [n, ax] = pk(SH.filter(s => s[1] > 0));
    return mcN(`${n}의 대칭축은 모두 몇 개일까요?`, ax, shuffle([ax + 1, ax - 1 > 0 ? ax - 1 : ax + 2, ax * 2, 0]), `선대칭도형은 대칭축을 따라 접으면 완전히 겹쳐요. ${n}은 대칭축이 ${ax}개예요.`, '개'); }
  if(t === 2){ const no = pk(SH.filter(s => !s[2])), yes = shuffle(SH.filter(s => s[2])).slice(0, 3);
    return mc('다음 중 점대칭도형이 <u>아닌</u> 것은?', no[0], yes.map(s => s[0]), `점대칭도형은 한 점을 중심으로 180° 돌렸을 때 처음 도형과 완전히 겹쳐요. ${no[0]}은 180° 돌리면 겹치지 않아요.`); }
  const sides = shuffle([ri(4, 9), ri(10, 14), ri(15, 19)]);
  if(2 * Math.max(...sides) >= sides.reduce((a, b) => a + b, 0)) return null;
  return mcN(`삼각형 ㄱㄴㄷ과 삼각형 ㄹㅁㅂ은 서로 합동이에요. 변 ㄱㄴ이 ${sides[0]} cm, 변 ㄴㄷ이 ${sides[1]} cm, 변 ㄷㄱ이 ${sides[2]} cm일 때, 변 ㅁㅂ은?`, sides[1], [sides[0], sides[2], sides[0] + sides[1] - sides[2] > 0 ? sides[0] + sides[1] - sides[2] : sides[1] + 1],
    '합동인 두 도형에서 대응변의 길이는 서로 같아요. 변 ㅁㅂ의 대응변은 변 ㄴㄷ이에요.', ' cm');
};
G.cuboid = () => {
  const facts = [['직육면체의 면은 모두 몇 개일까요?', 6], ['직육면체의 모서리는 모두 몇 개일까요?', 12], ['직육면체의 꼭짓점은 모두 몇 개일까요?', 8], ['직육면체의 겨냥도에서 보이지 않는 모서리는 몇 개일까요?', 3], ['직육면체의 겨냥도에서 보이는 모서리는 몇 개일까요?', 9], ['직육면체에서 한 면과 수직인 면은 몇 개일까요?', 4], ['직육면체에서 서로 평행한 면은 모두 몇 쌍일까요?', 3]];
  if(Math.random() < .55){ const [q, v] = pk(facts);
    return mcN(q, v, shuffle([6, 8, 12, 3, 9, 4, 2].filter(x => x !== v)), '직육면체: 면 6개, 모서리 12개, 꼭짓점 8개. 겨냥도에서 보이는 모서리 9개, 보이지 않는 모서리 3개. 한 면과 수직인 면 4개, 평행한 면 3쌍', q.includes('쌍') ? '쌍' : '개'); }
  if(Math.random() < .5){ const a = ri(3, 15);
    return mcN(`한 모서리가 ${a} cm인 정육면체의 모든 모서리 길이의 합은?`, 12 * a, shuffle([6 * a, 8 * a, 4 * a, a * a * 6]), `정육면체는 모서리 12개의 길이가 모두 같아요. ${a} × 12 = ${12 * a} (cm)`, ' cm'); }
  const a = ri(3, 12), b = ri(3, 12), c = ri(3, 12); if(a === b || b === c || a === c) return null;
  return mcN(`가로 ${a} cm, 세로 ${b} cm, 높이 ${c} cm인 직육면체의 모든 모서리 길이의 합은?`, 4 * (a + b + c), shuffle([2 * (a + b + c), a + b + c, 3 * (a + b + c), 12 * a]), `길이가 같은 모서리가 4개씩 있어요. (${a} + ${b} + ${c}) × 4 = ${4 * (a + b + c)} (cm)`, ' cm');
};

// ----- 4구역: 규칙과 자료 -----
G.pattern = () => {
  const t = ri(1, 3); let s, rule, next;
  if(t === 1){ const a = ri(2, 60), d = ri(3, 15); s = [0, 1, 2, 3, 4].map(i => a + d * i); next = a + d * 5; rule = `${d}씩 커지는`; }
  else if(t === 2){ const d = ri(3, 12), a = d * 6 + ri(20, 80); s = [0, 1, 2, 3, 4].map(i => a - d * i); next = a - d * 5; rule = `${d}씩 작아지는`; }
  else { const k = pk([2, 3]), a = ri(1, k === 2 ? 6 : 3); s = [0, 1, 2, 3].map(i => a * k ** i); next = a * k ** 4; rule = `${k}배씩 커지는`; }
  const last = s[s.length - 1], d = s[1] - s[0];
  return mcN(`규칙을 찾아 □에 알맞은 수를 구하세요.<div class="seq">${s.join(', ')}, □</div>`, next, shuffle([last + d + 1, last + 2 * d, t === 3 ? last + (last - s[s.length - 2]) : last * 2, next - 1, next + 2]), `${rule} 규칙이에요. ${last} 다음은 ${N(next)}`);
};
const CORR = [['세발자전거', '바퀴', 3, '대', '개'], ['오리', '다리', 2, '마리', '개'], ['문어', '다리', 8, '마리', '개'], ['꼬치', '떡', 0, '개', '개'], ['탁자', '의자', 0, '개', '개'], ['상자', '초콜릿', 0, '개', '개'], ['사각형', '꼭짓점', 4, '개', '개'], ['거미', '다리', 8, '마리', '개']];
G.corr = () => {
  const [A, B, k0, ua, ub] = pk(CORR), k = k0 || ri(3, 9), x0 = ri(1, 3), xs = [0, 1, 2, 3].map(i => x0 + i), ys = xs.map(x => x * k);
  const tb = table(`${A}의 수(${ua})`, xs, `${B}의 수(${ub})`, ys);
  if(Math.random() < .5){
    const e = (l, op, r) => `${l} ${op} ${r}`;
    return mc(`${A}의 수를 □, ${B}의 수를 △라고 할 때, 두 양 사이의 대응 관계를 바르게 나타낸 식은?${tb}`, e('△', '=', `□ × ${k}`), shuffle([e('□', '=', `△ × ${k}`), e('△', '=', `□ + ${k}`), e('△', '=', `□ × ${k + 1}`), e('△', '=', `□ − ${k}`)]),
      `${A}가 1씩 늘 때 ${B}는 ${k}씩 늘어요. ${B}의 수는 ${A}의 수의 ${k}배 → △ = □ × ${k} (또는 □ = △ ÷ ${k})`);
  }
  const X = ri(10, 25);
  return mcN(`${A}가 ${X}${ua}일 때, ${B}는 몇 ${ub}일까요?${tb}`, X * k, shuffle([X + k, (X - 1) * k, X * (k + 1), ys[3] + k]), `${B}의 수 = ${A}의 수 × ${k}이니까 ${X} × ${k} = ${X * k}`);
};
G.avg = () => {
  const n = ri(4, 5), lo = pk([10, 20, 30, 50]), vals = range(1, n - 1).map(() => ri(lo, lo + 40));
  const m = ri(lo + 10, lo + 30), last = m * n - vals.reduce((a, b) => a + b, 0); if(last < lo || last > lo + 50) return null;
  vals.push(last); const ctx = pk([['줄넘기 기록', '번'], ['읽은 쪽수', '쪽'], ['훌라후프 기록', '번'], ['키운 콩나물 길이', 'mm']]);
  const sum = vals.reduce((a, b) => a + b, 0);
  if(Math.random() < .6) return wkx(mcN(`${ctx[0]}의 평균은?<div class="seq">${vals.join(', ')} (${ctx[1]})</div>`, m, shuffle([sum, m + 1, m - 1, m + 2, Math.round(sum / (n + 1))]), `평균 = (자료 값을 모두 더한 수) ÷ (자료의 수) = ${sum} ÷ ${n} = ${m}`, ctx[1]), 'avg', {v: vals.slice(), m});
  const hide = vals.pop();
  return mcN(`${n}명의 ${ctx[0]} 평균이 ${m}${ctx[1]}이에요. ${n - 1}명의 기록이 ${vals.join(', ')}일 때, 나머지 한 명의 기록은?`, hide, shuffle([m, m * n, hide + 1, hide - 2, sum - m]), `전체 합 = 평균 × 사람 수 = ${m} × ${n} = ${m * n}. ${m * n} − (${vals.join(' + ')}) = ${hide}`, ctx[1]);
};
const WORDS5 = ['불가능하다', '~아닐 것 같다', '반반이다', '~일 것 같다', '확실하다'];
G.chance = () => {
  const r = ri(0, 4), b = ri(0, 4); if(r + b === 0) return null;
  const sc = [['주사위를 한 번 굴릴 때 7이 나올 가능성', 0], ['동전을 한 번 던질 때 그림면이 나올 가능성', 2], ['1부터 6까지 있는 주사위를 굴려 6 이하의 수가 나올 가능성', 4], ['주사위를 굴려 짝수가 나올 가능성', 2], ['주사위를 굴려 1이 나올 가능성', 1], ['주사위를 굴려 2 이상의 수가 나올 가능성', 3], ['12월 다음에 1월이 올 가능성', 4], ['내일 해가 서쪽에서 뜰 가능성', 0],
    [`빨간 공 ${r}개, 파란 공 ${b}개가 든 주머니에서 공 1개를 꺼낼 때 빨간 공일 가능성`, r === 0 ? 0 : b === 0 ? 4 : r === b ? 2 : r > b ? 3 : 1]];
  const [q, k] = Math.random() < .4 ? sc[sc.length - 1] : pk(sc);
  if(Math.random() < .35 && (k === 0 || k === 2 || k === 4)){ const v = ['0', '', fr(1, 2), '', '1'][k];
    return mc(`${q}을 수로 나타내면?`, v, ['0', fr(1, 2), '1'].filter(x => x !== v), '불가능하다 → 0, 반반이다 → 1/2, 확실하다 → 1로 나타내요.', 3); }
  return mc(`${q}을 말로 나타내면?`, WORDS5[k], shuffle(WORDS5.filter((_, i) => i !== k)), `일이 일어날 가능성은 '불가능하다 – ~아닐 것 같다 – 반반이다 – ~일 것 같다 – 확실하다'로 나타내요. 이 경우는 '${WORDS5[k]}'예요.`);
};
G.bar = () => {
  const sets = [['좋아하는 과일', ['사과', '귤', '포도', '딸기', '배']], ['좋아하는 계절', ['봄', '여름', '가을', '겨울']], ['반별 재활용품', ['1반', '2반', '3반', '4반', '5반']], ['좋아하는 운동', ['축구', '피구', '줄넘기', '수영']]];
  const [title, cats] = pk(sets), step = pk([1, 2, 5]), vals = cats.map(() => step * ri(2, 9)); if(new Set(vals).size !== vals.length) return null;
  const unit = title.includes('재활용') ? 'kg' : '명', fig = svgBarGraph(cats, vals, step, unit, title);
  const t = ri(1, 3), mx = Math.max(...vals), mn = Math.min(...vals);
  if(t === 1) return mc(`가장 많은 항목은?${fig}`, cats[vals.indexOf(mx)], cats.filter((_, i) => vals[i] !== mx), `막대가 가장 긴 것이 가장 많아요: ${cats[vals.indexOf(mx)]} ${mx}${unit}`);
  if(t === 2){ const i = ri(0, cats.length - 1);
    return mcN(`${cats[i]}${['은', '는'][/[가-힣]$/.test(cats[i]) && (cats[i].charCodeAt(cats[i].length - 1) - 0xAC00) % 28 ? 0 : 1]} 몇 ${unit}일까요? (세로 눈금 한 칸은 ${step}${unit})${fig}`, vals[i], shuffle([vals[i] / step, vals[i] + step, vals[i] - step, vals[i] * 2]).filter(x => x > 0), `눈금 한 칸이 ${step}${unit}이고 ${vals[i] / step}칸이니 ${vals[i]}${unit}`, unit); }
  return mcN(`가장 많은 것과 가장 적은 것의 차는 몇 ${unit}일까요?${fig}`, mx - mn, shuffle([mx + mn, mx, (mx - mn) / step, mx - mn + step]), `${mx} − ${mn} = ${mx - mn} (${unit})`, unit);
};
G.line = () => {
  const ctx = pk([['교실 온도', '°C', ['9시', '10시', '11시', '12시', '1시'], 1, 10], ['식물의 키', 'cm', ['1일', '5일', '9일', '13일', '17일'], 2, 0], ['운동장 기온', '°C', ['8시', '10시', '12시', '2시', '4시'], 2, 0]]);
  const [title, unit, xs, step, lo] = ctx; const vals = [lo + step * ri(1, 3)];
  for(let i = 1; i < 5; i++) vals.push(vals[i - 1] + step * ri(-1, 4));
  if(vals.some(v => v <= lo)) return null;
  const diffs = vals.slice(1).map((v, i) => v - vals[i]), mx = Math.max(...diffs); if(diffs.filter(d => d === mx).length > 1 || mx <= 0) return null;
  const fig = svgLineGraph(xs, vals, step, unit, title, lo), seg = i => `${xs[i]}~${xs[i + 1]}`, bi = diffs.indexOf(mx);
  if(Math.random() < .6) return mc(`${title}${['이', '가'][/[가-힣]$/.test(title) && (title.charCodeAt(title.length - 1) - 0xAC00) % 28 ? 0 : 1]} 가장 많이 오른 때는?${fig}`, seg(bi), shuffle([0, 1, 2, 3].filter(i => i !== bi).map(seg)), `선이 가장 가파르게 올라간 곳이 가장 많이 변한 때예요: ${seg(bi)} (${mx}${unit})`);
  const i = ri(0, 4);
  return mcN(`${xs[i]}의 ${title}는 몇 ${unit}일까요?${fig}`, vals[i], shuffle([vals[i] + step, vals[i] - step, vals[(i + 1) % 5] !== vals[i] ? vals[(i + 1) % 5] : vals[i] + 2 * step, vals[i] + 2 * step]), `${xs[i]}의 점을 가로로 따라가면 ${vals[i]}${unit}`, unit);
};

// =====================================================================
//  3·4·6학년 주제 (grades.js에서 학년별로 골라 써요)
//  오답 보기는 그 학년 학생들이 자주 하는 실수에서 골라요.
// =====================================================================
const digs = n => String(n).split('').map(Number);
// 받아올림 없이 자리끼리 더하기 / 자리끼리 큰 수에서 작은 수 빼기 / 받아내림하고 윗자리 안 줄이기
const addNoCarry = (a, b) => { const A = digs(a).reverse(), B = digs(b).reverse(); let r = 0; for(let i = 0; i < Math.max(A.length, B.length); i++) r += (((A[i] || 0) + (B[i] || 0)) % 10) * 10 ** i; return r; };
const subBigSmall = (a, b) => { const A = digs(a).reverse(), B = digs(b).reverse(); let r = 0; for(let i = 0; i < A.length; i++) r += Math.abs((A[i] || 0) - (B[i] || 0)) * 10 ** i; return r; };
const subNoDec = (a, b) => { const A = digs(a).reverse(), B = digs(b).reverse(); let r = 0; for(let i = 0; i < A.length; i++){ let d = (A[i] || 0) - (B[i] || 0); if(d < 0) d += 10; r += d * 10 ** i; } return r; };

// ----- 2학년 복습 -----
G.add2 = () => {
  if(Math.random() < .5){ const a = ri(15, 79), b = ri(12, 89 - a + 10); if(a % 10 + b % 10 < 10 || a + b > 99) return null;
    return mcN(`${a} + ${b} = ?`, a + b, [addNoCarry(a, b), a + b + 10, a + b - 1, a + b + 1], `일의 자리 ${a % 10} + ${b % 10} = ${a % 10 + b % 10}. 10은 십의 자리로 받아올려요 → ${a + b}`); }
  const a = ri(31, 95), b = ri(12, a - 10); if(a % 10 >= b % 10) return null;
  return mcN(`${a} − ${b} = ?`, a - b, [subBigSmall(a, b), subNoDec(a, b), a - b + 1, a - b - 1], `일의 자리 ${a % 10}에서 ${b % 10}를 뺄 수 없으니 십의 자리에서 10을 받아내려요 → ${a - b}`);
};
G.mulfact = () => { const a = ri(2, 9), b = ri(2, 9);
  return mcN(`${a} × ${b} = ?`, a * b, [a * (b + 1), a * (b - 1), a + b, (a + 1) * b], `${a}씩 ${b}묶음 → ${a} × ${b} = ${a * b}`); };

// ----- 3학년 1학기 -----
G.add3 = () => {
  if(Math.random() < .5){ const a = ri(125, 689), b = ri(117, 899 - a + 99); if(a + b > 999) return null;
    const c = a + b; if((a % 10) + (b % 10) < 10 && Math.floor(a / 10) % 10 + Math.floor(b / 10) % 10 < 10) return null;
    return wkx(mcN(`${a} + ${b} = ?`, c, [addNoCarry(a, b), c + 100, c - 10, c + 10], `일의 자리부터 더하고, 10이 되면 윗자리로 받아올려요 → ${c}<br>받아올린 1을 잊지 말아요!`), 'add3', {a, b, add: true}); }
  const a = ri(312, 951), b = ri(118, a - 100); const d = digs(a), e = digs(b).reverse().concat([0, 0]).slice(0, 3).reverse();
  if(d[2] >= e[2] && d[1] >= e[1]) return null;
  return wkx(mcN(`${a} − ${b} = ?`, a - b, [subBigSmall(a, b), subNoDec(a, b), a - b + 10, a - b - 10], `뺄 수 없으면 윗자리에서 받아내려요(10을 더하고, 윗자리는 1 작아져요) → ${a - b}`), 'add3', {a, b, add: false});
};
G.divbase = () => { const b = ri(2, 9), q = ri(2, 9), a = b * q;
  const t = Math.random() < .5;
  return wkx(mcN(t ? `${a} ÷ ${b} = ?` : `사탕 ${a}개를 ${b}명에게 똑같이 나누면 한 명에게 몇 개씩일까요?`, q, [a - b, q + 1, q - 1, b, a * b], `${b} × ${q} = ${a}이니까 ${a} ÷ ${b} = ${q}. 나눗셈은 곱셈구구로 몫을 찾아요.`, t ? '' : '개'), 'divbase', {a, b, q}); };
G.mul21 = () => { const a = ri(12, 49), b = ri(2, 9); if(a % 10 === 0 || (a % 10) * b < 10) return null;
  return wkx(mcN(`${a} × ${b} = ?`, a * b, [Math.floor(a / 10) * b * 10 + ((a % 10) * b) % 10, Math.floor(a / 10) * b + (a % 10) * b, a * b + 10, a * (b + 1)], `일의 자리 ${a % 10} × ${b} = ${(a % 10) * b}에서 ${Math.floor((a % 10) * b / 10)}을 십의 자리로 올려요 → ${a * b}`), 'mul21', {a, b}); };
G.plane3 = () => {
  const F3 = [
    ['두 점을 곧게 이은 선은?', '선분', ['직선', '반직선', '곡선']],
    ['선분을 양쪽으로 끝없이 늘인 곧은 선은?', '직선', ['선분', '반직선', '꺾은선']],
    ['한 점에서 시작하여 한쪽으로 끝없이 늘인 곧은 선은?', '반직선', ['선분', '직선', '곡선']],
    ['한 점에서 그은 두 반직선으로 이루어진 도형은?', '각', ['선분', '직각', '꼭짓점']],
    ['종이를 반듯하게 두 번 접었을 때 생기는 각은?', '직각', ['예각', '둔각', '평각']],
    ['한 각이 직각인 삼각형은?', '직각삼각형', ['정삼각형', '이등변삼각형', '직사각형']],
    ['네 각이 모두 직각인 사각형은?', '직사각형', ['직각삼각형', '사다리꼴', '마름모']],
    ['네 각이 모두 직각이고 네 변의 길이가 모두 같은 사각형은?', '정사각형', ['직사각형', '마름모', '직각삼각형']]];
  if(Math.random() < .7){ const [q, a, w] = pk(F3); return mc(q, a, shuffle(w), `${a}: ${q.replace('은?', '이에요.').replace('는?', '예요.')}`); }
  const [n, v] = pk([['직사각형', 4], ['정사각형', 4], ['직각삼각형', 1]]);
  return mcN(`${n}에는 직각이 몇 개 있을까요?`, v, [v === 4 ? 2 : 3, v === 4 ? 3 : 2, 0, v + 1], `${n}의 직각은 ${v}개예요.`, '개');
};
// 길이·들이·무게 계산 (받아올림·받아내림을 1000 또는 10으로)
function unitCalc(sets, word){
  const [U, u, m] = pk(sets), add = Math.random() < .5, big = m === 1000;
  const b1 = big ? 10 * ri(10, 90) : ri(1, 9), b2 = big ? 10 * ri(10, 90) : ri(1, 9);
  let a1 = ri(2, 8), a2 = ri(1, add ? 6 : a1 - 1);
  if(add && b1 + b2 < m) return null; if(!add && b1 >= b2) return null; if(!add && a1 - 1 - a2 < 1) return null;
  const tot = add ? (a1 + a2) * m + b1 + b2 : (a1 - a2) * m + b1 - b2, A = Math.floor(tot / m), B = tot % m, S = (x, y) => `${x} ${U} ${y} ${u}`;
  // 같은 양을 다른 단위로 쓴 보기가 오답으로 섞이지 않도록, 서로 다른 양을 정규화해요.
  const wr = (add ? [tot - m, tot + m, tot + (big ? m - 100 : 1), tot + 1, tot + 10]
    : [tot + m, tot + (big ? 100 : 1), tot - 1, tot + 1, tot + 10])
    .filter(n => n >= 0 && n !== tot).map(n => S(Math.floor(n / m), n % m));
  return wkx(mc(`${S(a1, b1)} ${add ? '+' : '−'} ${S(a2, b2)} = ?`, S(A, B), wr.filter(x => !/-|NaN/.test(x)),
    `1 ${U} = ${N(m)} ${u}예요. ${add ? `${u}끼리 더해 ${N(m)} ${u}가 넘으면 1 ${U}로 받아올려요` : `${u}끼리 뺄 수 없으면 1 ${U}를 ${N(m)} ${u}로 받아내려요`} → ${S(A, B)}`), word, {U, u, m, a1, b1, a2, b2, add});
}
const LEN_SETS = [['km', 'm', 1000], ['cm', 'mm', 10]], VW_SETS = [['L', 'mL', 1000], ['kg', 'g', 1000]];
G.unitlen = () => Math.random() < .5 ? unitCalc(LEN_SETS, 'unitlen') : (() => { const q = G.unit(); return q && /km|mm/.test(q.q) ? q : null; })();
G.unitvw = () => Math.random() < .55 ? unitCalc(VW_SETS, 'unitvw') : (() => { const q = G.unit(); return q && /mL|kg/.test(q.q) ? q : null; })();
G.dec3 = () => { const t = ri(1, 3);
  if(t === 1){ const n = ri(2, 29); if(n % 10 === 0) return null; return mcD(`0.1이 ${n}개인 수는?`, D(n, 1), [D(n, 2), F(n), D(n * 10, 1)], `0.1이 10개면 1이에요. 0.1이 ${n}개면 ${decStr(D(n, 1))}`); }
  if(t === 2){ const a = ri(1, 15), b = ri(1, 9); return mcD(`${a} cm ${b} mm는 몇 cm일까요?`, D(a * 10 + b, 1), [F(a * 10 + b), D(a * 100 + b, 2), D(a * 10 + b, 2)], `1 mm = 0.1 cm예요. ${a} cm ${b} mm = ${decStr(D(a * 10 + b, 1))} cm`, ' cm'); }
  const a = ri(11, 89), b = ri(11, 89); if(a === b) return null;
  const x = D(a, 1), y = D(b, 1), big = a > b ? x : y;
  return mc(`${decStr(x)}와 ${decStr(y)} 중 더 큰 수는?`, decStr(big), [decStr(a > b ? y : x)], `자연수 부분부터, 같으면 소수 첫째 자리를 비교해요.`, 2);
};
G.fracof = () => { const b = pk([2, 3, 4, 5, 6, 8]), a = ri(1, b - 1), k = ri(2, 6), n = b * k; if(gcd(a, b) > 1) return null;
  return wkx(mcN(`${n}의 ${fr(a, b)}는 얼마일까요?`, k * a, [k, n * a, n - a, k + a], `${n}을 똑같이 ${b}묶음으로 나누면 한 묶음은 ${k}. 그중 ${a}묶음이니 ${k} × ${a} = ${k * a}`), 'fracof', {n, a, b}); };
G.fcmp = () => {
  if(Math.random() < .5){ const ds = shuffle([2, 3, 4, 5, 6, 8, 10]).slice(0, 4), big = Math.random() < .5, s = ds.slice().sort((x, y) => x - y), r = big ? s[0] : s[3];
    return mc(`다음 중 가장 ${big ? '큰' : '작은'} 분수는?`, fr(1, r), ds.filter(x => x !== r).map(x => fr(1, x)), `분자가 1인 분수(단위분수)는 분모가 클수록 작아요. 똑같이 나눈 조각이 많을수록 한 조각은 작아지니까요.`); }
  const d = pk([5, 6, 7, 8, 9, 10, 12]), ns = shuffle(range(1, d - 1)).slice(0, 4), s = ns.slice().sort((x, y) => x - y), big = Math.random() < .5, r = big ? s[3] : s[0];
  return mc(`다음 중 가장 ${big ? '큰' : '작은'} 분수는?`, fr(r, d), ns.filter(x => x !== r).map(x => fr(x, d)), `분모가 같으면 분자가 클수록 커요.`);
};

// ----- 3학년 2학기 -----
const mulNoCarry = (a, b) => digs(a).reverse().reduce((r, d, i) => r + ((d * b) % 10) * 10 ** i, 0);
G.mul3 = () => {
  if(Math.random() < .5){ const a = ri(112, 489), b = ri(2, 9); if(a % 10 === 0) return null;
    return wkx(mcN(`${a} × ${b} = ?`, a * b, [mulNoCarry(a, b), a * b + 100, a * b - 10, a * (b + 1)], `일의 자리부터 곱하고, 올림한 수를 윗자리 곱에 더해요 → ${N(a * b)}`), 'mul3', {a, b}); }
  const a = ri(12, 49), b = ri(12, 39); if(a % 10 === 0 || b % 10 === 0) return null; const o = b % 10, t = Math.floor(b / 10);
  return wkx(mcN(`${a} × ${b} = ?`, a * b, [a * o + a * t, a * o + a * t * 100, a * t * 10, a * b + 10], `${a} × ${o} = ${a * o}, ${a} × ${t * 10} = ${a * t * 10}, 두 수를 더해 ${a * b}. 십의 자리를 곱할 땐 한 칸 옮겨 써요.`), 'mul3', {a, b});
};
G.div3 = () => { const b = ri(2, 9), big = Math.random() < .5, q = big ? ri(21, 99) : ri(11, 19), r = Math.random() < .6 ? ri(1, b - 1) : 0, a = b * q + r; if(a > 999 || a < 20) return null;
  const o = (x, y) => y ? `몫 ${x}, 나머지 ${y}` : `몫 ${x}`;
  return wkx(mc(`${a} ÷ ${b}${r ? '의 몫과 나머지는?' : ' = ?'}`, o(q, r), [r ? o(q - 1, r + b) : o(q + 1, 0), o(q + 10, r), o(q, r + 1 < b ? r + 1 : 0) , r ? o(q + 1, r) : o(q * 10, 0), o(Math.floor(q / 10), r)].filter((x, i, arr) => arr.indexOf(x) === i && x !== o(q, r)),
    `${b} × ${q} = ${b * q}${r ? `, ${a} − ${b * q} = ${r}. 나머지 ${r}는 나누는 수 ${b}보다 작아야 해요.` : ''}`), 'div3', {a, b});
};
G.circle = () => { const t = ri(1, 3);
  if(t === 1){ const r = ri(2, 15); return wkx(mcN(`반지름이 ${r} cm인 원의 지름은?`, 2 * r, [r, r + 2, r * 4, r / 2 % 1 ? r + 1 : r / 2], `지름은 반지름의 2배예요. ${r} × 2 = ${2 * r} (cm)`, ' cm'), 'circle', {t: 'd', r}); }
  if(t === 2){ const r = ri(2, 15); return wkx(mcN(`지름이 ${2 * r} cm인 원의 반지름은?`, r, [4 * r, 2 * r, r + 2, r - 1], `반지름은 지름의 반이에요. ${2 * r} ÷ 2 = ${r} (cm)`, ' cm'), 'circle', {t: 'r', r}); }
  const r = ri(2, 9), n = ri(2, 5);
  return wkx(mcN(`반지름이 ${r} cm인 원 ${n}개를 한 줄로 맞닿게 이어 그렸어요. 양 끝 사이의 길이는?`, 2 * r * n, [r * n, 2 * r * (n - 1), 2 * r + n, r * n + r], `원 하나의 지름 ${r} × 2 = ${2 * r} cm, ${n}개면 ${2 * r} × ${n} = ${2 * r * n} (cm)`, ' cm'), 'circle', {t: 'n', r, n});
};
const PIC_ROW = (v, big) => '<span style="letter-spacing:2px">' + '🔵'.repeat(Math.floor(v / big)) + '🔹'.repeat(v % big) + '</span>';
G.picgraph = () => { const big = pk([10, 10, 100]), unit = big === 10 ? '그루' : '개', names = shuffle(['가', '나', '다', '라']).map(x => x + ' 마을');
  const small = big === 10 ? 1 : 10, vals = names.map(() => big === 10 ? ri(11, 48) : 10 * ri(11, 48)), smallN = v => big === 10 ? v : v / 10;
  const tbl = `<table class="qtab"><tr><th>마을</th><th>${big === 10 ? '나무' : '사과'} 수</th></tr>${names.map((n, i) => `<tr><td>${n}</td><td>${'🔵'.repeat(Math.floor(vals[i] / big))}${'🔹'.repeat(Math.round((vals[i] % big) / small))}</td></tr>`).join('')}</table><div class="seq">🔵 ${big}${unit} · 🔹 ${small}${unit}</div>`;
  const t = ri(1, 3), i = ri(0, 3), j = (i + 1 + ri(0, 2)) % 4;
  if(t === 1) return mcN(`${names[i]}의 ${big === 10 ? '나무' : '사과'}는 몇 ${unit}일까요?${tbl}`, vals[i], [Math.floor(vals[i] / big) + Math.round((vals[i] % big) / small), Math.floor(vals[i] / big) * small + (vals[i] % big) / small * big, vals[i] + big, vals[i] - small], `큰 그림 ${Math.floor(vals[i] / big)}개 = ${Math.floor(vals[i] / big) * big}, 작은 그림 ${Math.round((vals[i] % big) / small)}개 = ${vals[i] % big} → ${vals[i]}${unit}`, unit);
  if(t === 2){ const tot = vals.reduce((a, b) => a + b, 0); return mcN(`네 마을의 ${big === 10 ? '나무' : '사과'}는 모두 몇 ${unit}일까요?${tbl}`, tot, [tot + big, tot - small, tot + small * 2, vals.reduce((a, v) => a + Math.floor(v / big) + Math.round((v % big) / small), 0)], `${vals.join(' + ')} = ${tot}`, unit); }
  if(vals[i] === vals[j]) return null;
  return mcN(`${names[i]}와 ${names[j]}의 ${big === 10 ? '나무' : '사과'} 수의 차는?${tbl}`, Math.abs(vals[i] - vals[j]), [vals[i] + vals[j], Math.abs(vals[i] - vals[j]) + big, Math.abs(vals[i] - vals[j]) + small, Math.max(vals[i], vals[j])], `${Math.max(vals[i], vals[j])} − ${Math.min(vals[i], vals[j])} = ${Math.abs(vals[i] - vals[j])}`, unit);
};
G.table3 = () => { const cats = shuffle(['봄', '여름', '가을', '겨울']), vals = cats.map(() => ri(3, 12)), tot = vals.reduce((a, b) => a + b, 0), hide = ri(0, 4);
  const cell = i => i === hide ? '□' : (i === 4 ? tot : vals[i]);
  const tbl = `<div class="seq">좋아하는 계절별 학생 수</div><table class="qtab"><tr><th>계절</th>${cats.map(c => `<th>${c}</th>`).join('')}<th>합계</th></tr><tr><td>학생 수(명)</td>${[0, 1, 2, 3, 4].map(i => `<td>${cell(i)}</td>`).join('')}</tr></table>`;
  const v = hide === 4 ? tot : vals[hide];
  return mcN(`□ 안에 알맞은 수는?${tbl}`, v, hide === 4 ? [tot - 1, tot + 1, Math.max(...vals) * 4] : [tot, tot - v + 1, v + 2, v - 1].filter(x => x !== v), hide === 4 ? `합계 = ${vals.join(' + ')} = ${tot}` : `${tot} − (나머지 세 계절의 합) = ${v}`, '명');
};

// ----- 4학년 -----
G.move = () => { const t = ri(1, 3);
  if(t === 1){ const pool = [0, 1, 6, 8, 9]; let n; do { n = [pk(pool.slice(1)), pk(pool), pk(pool.slice(1))]; } while(n[0] === n[2]);
    const s = n.join(''), rot = s.split('').reverse().map(d => ({6: 9, 9: 6}[d] ?? d)).join('');
    if(rot === s || rot.startsWith('0')) return null;
    return mc(`숫자 카드 ${s}를 180°만큼 돌리면 어떤 수가 될까요?`, rot, [s.split('').reverse().join(''), s.split('').map(d => ({6: 9, 9: 6}[d] ?? d)).join(''), s].filter(x => x !== rot), `180° 돌리면 순서가 거꾸로 되고, 6은 9로, 9는 6으로 보여요 → ${rot}`); }
  if(t === 2){ const [q, a, w] = pk([['세 변의 길이가 모두 다른 삼각형을 시계 방향으로 90°씩 돌릴 때, 처음 모양과 다시 겹치려면 적어도 몇 번 돌려야 할까요?', '4번', ['2번', '3번', '1번']],
      ['도형을 오른쪽으로 2번 뒤집으면 어떻게 될까요?', '처음 도형과 같아요', ['왼쪽으로 뒤집은 모양', '위쪽으로 뒤집은 모양', '180° 돌린 모양']],
      ['세 변의 길이가 모두 다른 삼각형을 시계 방향으로 180° 돌린 모양과 같은 것은?', '시계 반대 방향으로 180° 돌린 모양', ['시계 방향으로 90° 돌린 모양', '오른쪽으로 뒤집은 모양', '처음 모양']],
      ['도형을 밀면 무엇이 달라질까요?', '위치만 달라져요', ['모양이 달라져요', '크기가 달라져요', '방향이 뒤집혀요']],
      ['도형을 위쪽으로 뒤집으면 어떻게 될까요?', '위쪽과 아래쪽이 바뀌어요', ['왼쪽과 오른쪽이 바뀌어요', '처음 도형과 같아요', '모양이 커져요']]]);
    return mc(q, a, shuffle(w), `밀기는 위치만, 뒤집기는 방향(위↔아래, 왼쪽↔오른쪽)이, 돌리기는 각도만큼 방향이 바뀌어요.`); }
  const k = ri(1, 3), d = pk(['시계 방향', '시계 반대 방향']), a = 90 * k, n = 4 + k, tot = (a * n) % 360;
  return mcN(`도형을 ${d}으로 ${a}°씩 ${n}번 돌린 모양은 ${d}으로 몇 °만큼 돌린 모양과 같을까요? (0° 이상 360° 미만)`, tot, [a * n, a, (tot + 90) % 360, 360 - tot === tot ? 270 : 360 - tot], `${a}° × ${n} = ${a * n}°. 360°를 돌면 처음과 같으니 ${a * n} − ${Math.floor(a * n / 360) * 360} = ${tot}°`, '°');
};

// ----- 6학년 -----
G.fdiv1 = () => { const t = ri(1, 3);
  if(t === 1){ const b = pk([3, 4, 5, 6, 7, 8, 9]), a = ri(1, 2 * b); if(a === b || gcd(a, b) > 1 && a % b === 0) return null; const s = F(a, b);
    return wkx(mcF(`${a} ÷ ${b}의 몫을 분수로 나타내면?`, s, [F(b, a), F(a, b + a), F(a * b, 1), F(1, a * b)], `${a} ÷ ${b} = ${fr(a, b)}${s.d !== b || a > b ? ` = ${H(s)}` : ''}. 나누어지는 수가 분자, 나누는 수가 분모예요.`), 'fdiv1', {t: 'nn', a, b}); }
  const b = pk([2, 3, 4, 5, 6, 8]), n = ri(2, 6), a = t === 2 ? n * ri(1, 3) : ri(1, b * 2); if(gcd(a, b) > 1 && t === 3) return null; const s = F(a, b * n);
  return wkx(mcF(`${fr(a, b)} ÷ ${n} = ?`, s, [F(a * n, b), F(a, b + n), F(n, a * b) , F(a + n, b * n)], `${fr(a, b)} ÷ ${n} = ${fr(a, b)} × ${fr(1, n)} = ${fr(a, b * n)}${s.d !== b * n ? ` = ${H(s)}` : ''}. ÷ ${n}는 × ${fr(1, n)}과 같아요.`), 'fdiv1', {t: 'fn', a, b, n});
};
G.fdiv2 = () => { const [b, d] = denPick(); const a = cop(b), c = cop(d); if(feq(F(a, b), F(c, d))) return null;
  const s = F(a * d, b * c), same = Math.random() < .35;
  if(same){ const L = b, x = ri(2, 3 * L), y = ri(1, L - 1); if(x === y || gcd(y, L) > 1) return null; const r = F(x, y);
    return wkx(mcF(`${fr(x, L)} ÷ ${fr(y, L)} = ?`, r, [F(x, L * y), F(x * y, L * L), F(y, x), F(x - y, L)], `분모가 같으면 분자끼리 나눠요: ${x} ÷ ${y} = ${H(r)}`), 'fdiv2', {a: x, b: L, c: y, d: L}); }
  return wkx(mcF(`${fr(a, b)} ÷ ${fr(c, d)} = ?`, s, [F(a * c, b * d), F(b * c, a * d), F(a, b * c), F(a * d + 1, b * c)], `나누는 분수의 분자와 분모를 바꾸어 곱해요: ${fr(a, b)} × ${fr(d, c)} = ${fr(a * d, b * c)} = ${H(s)}`), 'fdiv2', {a, b, c, d});
};
// 소수 ÷ 자연수: 자연수처럼 나누고 소수점을 그대로 올려 찍어요
G.ddiv1 = () => { const n = ri(2, 9), q = ri(12, 99), pp = pk([1, 1, 2]), P = n * q; if(q % 10 === 0) return null;
  const x = D(P, pp), s = D(q, pp);
  return wkx(mcD(`${decStr(x)} ÷ ${n} = ?`, s, [fmul(s, F(10)), fmul(s, F(1, 10)), F(q), fadd(s, D(1, pp))], `소수점을 생각하지 않고 ${P} ÷ ${n} = ${q}로 나눈 뒤, 나누어지는 수의 소수점 바로 위에 몫의 소수점을 찍어요 → ${decStr(s)}`), 'ddiv1', {P, pp, n});
};
// 소수 ÷ 소수: 두 수에 똑같이 10, 100을 곱해 자연수의 나눗셈으로
G.ddiv2 = () => { const y = ri(2, 9), q = ri(2, 19), t = Math.random() < .5, Y = D(y, 1), X = t ? D(y * q, 1) : D(y * q, 2), s = t ? F(q) : D(q, 1);
  if(q % 10 === 0) return null;
  return wkx(mcD(`${decStr(X)} ÷ ${decStr(Y)} = ?`, s, [fmul(s, F(10)), fmul(s, F(1, 10)), fmul(s, F(1, 100)), fadd(s, F(1))], `나누는 수가 자연수가 되도록 두 수의 소수점을 똑같이 한 자리씩 옮겨요: ${decStr(fmul(X, F(10)))} ÷ ${y} = ${decStr(s)}`), 'ddiv2', {Xi: y * q, px: t ? 1 : 2, y});
};
G.ratio = () => { const t = ri(1, 3);
  if(t === 1){ const a = ri(2, 9), b = ri(2, 9); if(a === b) return null; const s = F(a, b);
    return mcF(`${a} : ${b}의 비율을 분수로 나타내면?`, s, [F(b, a), F(a, a + b), F(b, a + b)], `비율 = (비교하는 양) ÷ (기준량) = ${a} ÷ ${b} = ${H(s)}. 기호 : 의 오른쪽이 기준량이에요.`); }
  if(t === 2){ const N = pk([20, 25, 40, 50, 200, 500]), M = N * ri(1, 19) / 20; if(M % 1 || M <= 0 || M >= N) return null; const pct = M * 100 / N;
    return wkx(mcN(`전체 ${N}명 중 ${M}명이 안경을 썼어요. 안경을 쓴 학생은 전체의 몇 %일까요?`, pct, [M, 100 - pct, Math.round(N / M * 100) > 1000 ? pct + 5 : Math.round(N / M * 100), pct / 10 % 1 ? pct + 10 : pct / 10], `${M} ÷ ${N} = ${decStr(F(M, N))}, 백분율은 × 100 → ${pct}%`, '%'), 'ratio', {N, M}); }
  const a = ri(2, 9), b = ri(2, 9); if(a === b) return null;
  return mc(`"${b}에 대한 ${a}의 비"를 바르게 나타낸 것은?`, `${a} : ${b}`, [`${b} : ${a}`, `${a} : ${a + b}`, `${b} : ${a + b}`], `"~에 대한"의 ~가 기준량이라 : 의 오른쪽에 써요 → ${a} : ${b}`);
};
G.propor = () => {
  if(Math.random() < .55){ const a = ri(2, 9), k = ri(2, 6), b = ri(2, 9); if(a === b) return null; const c = a * k, x = b * k;
    return wkx(mcN(`비례식 ${a} : ${b} = ${c} : □에서 □에 알맞은 수는?`, x, [b + c - a, c, a * b, b * c], `외항의 곱 = 내항의 곱: ${a} × □ = ${b} × ${c} = ${b * c} → □ = ${b * c} ÷ ${a} = ${x}`), 'propor', {t: 'eq', a, b, c}); }
  const m = ri(1, 5), n = ri(1, 5); if(m === n || gcd(m, n) > 1) return null; const T = (m + n) * ri(3, 12), v = T / (m + n) * m;
  return wkx(mcN(`구슬 ${T}개를 가와 나에게 ${m} : ${n}로 나누어 주면 가는 몇 개를 가질까요?`, v, [T / m % 1 ? T / (m + n) * n : T / m, T / (m + n) * n, T * m / n % 1 ? v + m : T * m / n, T / (m + n)].filter(x => x !== v), `${T} × ${fr(m, m + n)} = ${v}. 전체를 ${m} + ${n} = ${m + n}으로 나눈 것 중 ${m}만큼이에요.`, '개'), 'propor', {t: 'share', T, m, n});
};
G.graph6 = () => { const it = shuffle(['축구', '피구', '줄넘기', '수영']); let p = [ri(3, 8) * 5, ri(2, 6) * 5, ri(2, 5) * 5]; p.push(100 - p[0] - p[1] - p[2]); if(p[3] <= 0) return null;
  const N = pk([20, 40, 60, 200]), i = ri(0, 3), cnt = N * p[i] / 100; if(cnt % 1) return null;
  const W0 = 300, band = `<svg class="qfig" width="${W0 + 4}" height="56" viewBox="-2 -2 ${W0 + 4} 56">${(() => { let x = 0; return p.map((v, k) => { const w = W0 * v / 100, s = `<rect x="${x}" y="0" width="${w}" height="34" fill="${['#9dd0f7', '#fde68a', '#bbf7d0', '#fbcfe8'][k]}" stroke="${INK}" stroke-width="2"/>` + lbl(x + w / 2, 17, `${it[k]}`, 11) + lbl(x + w / 2, 46, `${v}%`, 11); x += w; return s; }).join(''); })()}</svg>`;
  if(Math.random() < .5) return mcN(`좋아하는 운동을 조사한 띠그래프예요. 조사한 학생이 ${N}명이면 ${it[i]}를 좋아하는 학생은 몇 명일까요?${band}`, cnt, [p[i], N - cnt, cnt * 2, N / p[i] % 1 ? cnt + 1 : N / p[i]], `${N} × ${p[i]}/100 = ${cnt}명`, '명');
  const j = (i + 1) % 4; if(p[i] % p[j] || p[i] === p[j]) return null;
  return mcN(`${it[i]}를 좋아하는 학생 수는 ${it[j]}를 좋아하는 학생 수의 몇 배일까요?${band}`, p[i] / p[j], [p[i] - p[j], p[i] / p[j] + 1, p[j] / p[i] < 1 ? 2 * p[i] / p[j] : 1], `${p[i]}% ÷ ${p[j]}% = ${p[i] / p[j]}배`, '배');
};
G.prism = () => { const n = ri(3, 8), NM = {3: '삼', 4: '사', 5: '오', 6: '육', 7: '칠', 8: '팔'}[n], kind = Math.random() < .5 ? '각기둥' : '각뿔', what = pk(['면', '모서리', '꼭짓점']);
  const v = kind === '각기둥' ? {면: n + 2, 모서리: 3 * n, 꼭짓점: 2 * n}[what] : {면: n + 1, 모서리: 2 * n, 꼭짓점: n + 1}[what];
  const other = kind === '각기둥' ? {면: n + 1, 모서리: 2 * n, 꼭짓점: n + 1}[what] : {면: n + 2, 모서리: 3 * n, 꼭짓점: 2 * n}[what];
  return wkx(mcN(`${NM}${kind}의 ${what}은 모두 몇 개일까요?`, v, [other, n, v + 1, v - 1, 2 * n + 2], kind === '각기둥' ? `${n}각기둥: 면 ${n} + 2 = ${n + 2}, 모서리 ${n} × 3 = ${3 * n}, 꼭짓점 ${n} × 2 = ${2 * n}` : `${n}각뿔: 면 ${n} + 1 = ${n + 1}, 모서리 ${n} × 2 = ${2 * n}, 꼭짓점 ${n} + 1 = ${n + 1}`, '개'), 'prism', {n, kind, what});
};
G.volume = () => { const t = ri(1, 4), a = ri(2, 12), b = ri(2, 12), c = ri(2, 10);
  if(t === 1) return wkx(mcN(`가로 ${a} cm, 세로 ${b} cm, 높이 ${c} cm인 직육면체의 부피는?`, a * b * c, [2 * (a * b + b * c + c * a), a * b + b * c + c * a, a + b + c, a * b * c + a * b], `(가로) × (세로) × (높이) = ${a} × ${b} × ${c} = ${a * b * c} (cm³)`, ' cm³'), 'volume', {t: 'v', a, b, c});
  if(t === 2) return wkx(mcN(`가로 ${a} cm, 세로 ${b} cm, 높이 ${c} cm인 직육면체의 겉넓이는?`, 2 * (a * b + b * c + c * a), [a * b * c, a * b + b * c + c * a, 6 * a * b, 2 * (a * b + b * c + c * a) - a * b], `(세 면의 넓이의 합) × 2 = (${a * b} + ${b * c} + ${c * a}) × 2 = ${2 * (a * b + b * c + c * a)} (cm²)`, ' cm²'), 'volume', {t: 's', a, b, c});
  if(t === 3) return wkx(mcN(`한 모서리가 ${a} cm인 정육면체의 부피는?`, a ** 3, [a * a * 6, a * 3, a * a, a * 12], `${a} × ${a} × ${a} = ${a ** 3} (cm³)`, ' cm³'), 'volume', {t: 'v', a, b: a, c: a});
  const m = ri(2, 9); return mcN(`${m} m³는 몇 cm³일까요?`, m * 1000000, [m * 1000, m * 100, m * 10000], `1 m³ = 100 cm × 100 cm × 100 cm = 1000000 cm³`, ' cm³');
};
G.circarea = () => { const t = ri(1, 3), r = ri(2, 10), PI = D(314, 2);
  if(t === 1){ const s = fmul(F(2 * r), PI); return wkx(mcD(`반지름이 ${r} cm인 원의 원주는? (원주율 3.14)`, s, [fmul(F(r), PI), fmul(F(r * r), PI), fmul(F(4 * r), PI)], `원주 = 지름 × 원주율 = ${2 * r} × 3.14 = ${decStr(s)} (cm)`, ' cm'), 'circarea', {t: 'c', r}); }
  if(t === 2){ const s = fmul(F(r * r), PI); return wkx(mcD(`반지름이 ${r} cm인 원의 넓이는? (원주율 3.14)`, s, [fmul(F(2 * r), PI), fmul(F(4 * r * r), PI), fmul(F(r), PI)], `원의 넓이 = 반지름 × 반지름 × 원주율 = ${r} × ${r} × 3.14 = ${decStr(s)} (cm²)<br>지름을 곱하면 안 돼요!`, ' cm²'), 'circarea', {t: 'a', r}); }
  const d = 2 * r, c = fmul(F(d), PI);
  return mcD(`원주가 ${decStr(c)} cm인 원의 지름은? (원주율 3.14)`, F(d), [F(r), F(d * 2), fmul(c, F(1, 2))], `지름 = 원주 ÷ 원주율 = ${decStr(c)} ÷ 3.14 = ${d} (cm)`, ' cm');
};
G.space = () => { const cells = range(1, ri(4, 6)).map(() => ri(1, 3)), tot = cells.reduce((a, b) => a + b, 0);
  return mcN(`위에서 본 모양의 각 칸에 그 자리에 쌓은 쌓기나무 수를 썼어요. 쌓기나무는 모두 몇 개일까요?<div class="seq">${cells.map(v => `<b style="display:inline-block;width:30px;border:2px solid #35507a;text-align:center;margin:1px">${v}</b>`).join('')}</div>`, tot, [cells.length, Math.max(...cells) * cells.length, tot + 1, tot - 1], `각 칸의 수를 모두 더해요: ${cells.join(' + ')} = ${tot}개`, '개'); };
G.solid = () => {
  if(Math.random() < .35){ const r = ri(2, 8), s = fmul(F(2 * r), D(314, 2)); return mcD(`밑면의 반지름이 ${r} cm인 원기둥의 전개도에서 옆면(직사각형)의 가로는? (원주율 3.14)`, s, [fmul(F(r), D(314, 2)), F(2 * r), fmul(F(r * r), D(314, 2))], `옆면의 가로 = 밑면의 둘레 = ${2 * r} × 3.14 = ${decStr(s)} (cm)`, ' cm'); }
  const [q, a, w] = pk([['원뿔에서 꼭짓점은 몇 개일까요?', '1개', ['2개', '0개', '3개']], ['원기둥의 두 밑면은 어떤가요?', '서로 평행하고 합동인 원', ['서로 수직인 원', '크기가 다른 원', '합동인 다각형']],
    ['어느 방향에서 보아도 모양이 원인 입체도형은?', '구', ['원기둥', '원뿔', '정육면체']], ['원기둥의 전개도에서 옆면의 모양은?', '직사각형', ['원', '삼각형', '부채꼴']],
    ['원뿔의 밑면은 몇 개일까요?', '1개', ['2개', '0개', '3개']], ['직각삼각형에서 직각을 낀 한 변을 기준으로 한 바퀴 돌리면 생기는 입체도형은?', '원뿔', ['원기둥', '구', '각뿔']],
    ['직사각형의 한 변을 기준으로 한 바퀴 돌리면 생기는 입체도형은?', '원기둥', ['원뿔', '구', '각기둥']], ['반원의 지름을 기준으로 한 바퀴 돌리면 생기는 입체도형은?', '구', ['원뿔', '원기둥', '반구']]]);
  return mc(q, a, shuffle(w), `원기둥: 밑면 2개(평행·합동), 원뿔: 밑면 1개·꼭짓점 1개, 구: 어느 쪽에서 봐도 원`);
};
// 4학년 각도의 합·차
const angleSc = G.angle;
G.angle = () => { const q = angleSc(); if(!q) return null;
  const m = q.q.match(/^삼각형에서[\s\S]*?/) && q.exp.match(/180° − (\d+)° − (\d+)°/); if(m) return wkx(q, 'angle', {t: 'tri', a: +m[1], b: +m[2]});
  const m2 = q.exp.match(/360° − (\d+)° − (\d+)° − (\d+)°/); if(m2) return wkx(q, 'angle', {t: 'quad', a: +m2[1], b: +m2[2], c: +m2[3]});
  return q; };


// =====================================================================
//  별똥별 돌발 퀴즈 (OX)
// =====================================================================
const OX = {
 1: [
  () => { const a = ri(12, 49), b = ri(3, 9), c = a * b, t = Math.random() < .5; return [`${a} × ${b} = ${t ? c : c + pk([-10, 10, -b, b])}`, t, `${a} × ${b} = ${c}`]; },
  () => { const a = ri(5, 20), b = ri(2, 9), c = ri(2, 9), v = a + b * c, w = (a + b) * c, t = Math.random() < .5; return [`${a} + ${b} × ${c}의 값은 ${t ? v : w}예요.`, t, `곱셈을 먼저 해요: ${a} + ${b * c} = ${v}`]; },
  () => { const n = pk([24, 30, 36, 42, 48, 54, 60]), k = ri(4, 13), t = n % k === 0; return [`${k}${J(k, '은', '는').slice(String(k).length)} ${n}의 약수예요.`, t, t ? `${n} ÷ ${k} = ${n / k}, 나누어떨어져요.` : `${n} ÷ ${k}${J(k, '은', '는').slice(String(k).length)} 나누어떨어지지 않아요.`]; },
  () => { const g = ri(2, 6), x = ri(2, 5), y = x + 1, L = g * x * y, t = Math.random() < .5; return [`${J(g * x, '과', '와')} ${g * y}의 최소공배수는 ${t ? L : g * x * g * y}예요.`, t, `최소공배수는 ${L}이에요.`]; },
  () => { const a = ri(20, 60), b = a + 5, x = pk([a, b, a + 2]), t = x !== b; return [`${J(x, '은', '는')} ${a} 이상 ${b} 미만인 수예요.`, t, `${b} 미만에는 ${J(b, '이', '가')} 들어가지 않고, ${a} 이상에는 ${J(a, '이', '가')} 들어가요.`]; },
  () => { const n = ri(1201, 9899), up = Math.ceil(n / 100) * 100, dn = Math.floor(n / 100) * 100, t = Math.random() < .5; return [`${N(n)}${['을', '를'][batchim(n) ? 0 : 1]} 올림하여 백의 자리까지 나타내면 ${N(t ? up : dn)}예요.`, n % 100 === 0 ? true : t, `올림하면 ${N(up)}, 버림하면 ${N(dn)}`]; }
 ],
 2: [
  () => { const b = ri(2, 6), a = ri(1, b - 1), m = ri(2, 5), t = Math.random() < .5; return [`${fr(a, b)}${J(a, '과', '와').slice(String(a).length)} ${t ? fr(a * m, b * m) : fr(a * m, b * m + 1)}${J(1, '은', '는').slice(1)} 크기가 같아요.`, t, `분모와 분자에 같은 수를 곱해야 크기가 같아요.`]; },
  () => { const [n, d] = pk([[1, 4], [3, 4], [1, 2], [2, 5], [3, 5]]), t = Math.random() < .5, v = decStr(F(n, d)); return [`${fr(n, d)} = ${t ? v : `${n}.${d}`}`, t, `${fr(n, d)} = ${v}`]; },
  () => { const t = Math.random() < .5; return [`${fr(1, 2)} + ${fr(1, 3)} = ${t ? fr(5, 6) : fr(2, 5)}`, t, `6으로 통분: ${fr(3, 6)} + ${fr(2, 6)} = ${fr(5, 6)}. 분모끼리 더하면 안 돼요.`]; },
  () => { const t = Math.random() < .5; return ['0보다 큰 수에 0과 1 사이의 분수를 곱하면 처음 수보다 작아져요.', true, '예) 6 × 1/2 = 3. 1보다 작은 수를 곱하면 작아져요.'].map((x, i) => i === 1 ? true : x); },
  () => { const a = pk([.8, .7, .9]), b = pk([.75, .65, .85]), t = a > b; return [`${a}${['은', '는'][0]} ${b}보다 커요.`, t, `소수 첫째 자리부터 비교해요.`]; },
  () => { const b = ri(3, 9), a = ri(1, b - 1), m = ri(2, 4), t = gcd(a, b) === 1; return [`${fr(a * m, b * m)}${J(1, '은', '는').slice(1)} 기약분수예요.`, false, `분자와 분모를 ${JR(m)} 나눌 수 있으니 기약분수가 아니에요.`]; },
  () => { const a = ri(12, 49), b = ri(2, 9), t = Math.random() < .5, v = D(a * b, 1); return [`${decStr(D(a, 1))} × ${b} = ${decStr(t ? v : D(a * b, 2))}`, t, `${a} × ${b} = ${a * b} → ${decStr(v)}`]; }
 ],
 3: [
  ...[['삼각형의 세 각의 크기의 합은 180°예요.', true], ['사각형의 네 각의 크기의 합은 360°예요.', true], ['정사각형은 마름모라고 할 수 있어요.', true], ['마름모는 모두 정사각형이에요.', false], ['직사각형은 평행사변형이라고 할 수 있어요.', true], ['사다리꼴은 모두 평행사변형이에요.', false],
    ['직육면체의 모서리는 12개예요.', true], ['직육면체의 꼭짓점은 6개예요.', false], ['1 m²는 100 cm²예요.', false], ['1 km²는 1000000 m²예요.', true], ['평행사변형은 점대칭도형이에요.', true], ['정삼각형은 점대칭도형이에요.', false],
    ['둔각삼각형에는 둔각이 2개 있을 수 있어요.', false], ['1 L는 1000 mL예요.', true], ['합동인 두 도형은 대응각의 크기가 같아요.', true], ['정육면체는 직육면체라고 할 수 있어요.', true]]
   .map(([s, t]) => () => [s, t, t ? '맞아요!' : '틀린 말이에요. 개념을 다시 확인해 봐요.']),
  () => { const w = ri(3, 12), h = ri(3, 12), t = Math.random() < .5; return [`가로 ${w} cm, 세로 ${h} cm인 직사각형의 넓이는 ${t ? w * h : 2 * (w + h)} cm²예요.`, t || w * h === 2 * (w + h), `넓이는 ${w} × ${h} = ${w * h} cm²`]; }
 ],
 4: [
  () => { const a = ri(10, 30), b = a + 2, c = a + 4, t = Math.random() < .5; return [`${a}, ${b}, ${c}의 평균은 ${t ? b : c}예요.`, t, `(${a} + ${b} + ${c}) ÷ 3 = ${b}`]; },
  ...[['동전을 던져 그림면이 나올 가능성은 "반반이다"예요.', true], ['주사위를 굴려 0이 나올 가능성은 0이에요.', true], ['흰 공만 든 주머니에서 검은 공을 꺼낼 가능성은 "확실하다"예요.', false], ['꺾은선그래프는 시간에 따른 변화를 나타내기 좋아요.', true], ['확실한 일의 가능성을 수로 나타내면 1이에요.', true], ['평균은 언제나 가장 큰 값과 같아요.', false]]
   .map(([s, t]) => () => [s, t, t ? '맞아요!' : '틀린 말이에요.']),
  () => { const k = ri(3, 8), n = ri(4, 9), t = Math.random() < .5; return [`탁자 1개에 의자가 ${k}개씩이면, 탁자 ${n}개에는 의자가 ${t ? n * k : n + k}개예요.`, t, `${n} × ${k} = ${n * k}`]; },
  () => { const a = ri(2, 9), d = ri(3, 7), t = Math.random() < .5; return [`${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d} 다음에 올 수는 ${t ? a + 4 * d : a + 4 * d + 1}예요.`, t, `${d}씩 커지니까 ${a + 4 * d}`]; }
 ]
};

// =====================================================================
//  혹한 챌린지 (문장제) — 답은 직접 써요
// =====================================================================
// 돌려주는 것: {q, ans(분수 값), unit, kind('int'|'frac'|'dec'), exp}
const W = {};
const nm = () => pk(NAMES);
W.w_mixed = () => {
  const t = ri(1, 4), who = nm();
  if(t === 1){ const b = ri(3, 8), k = ri(4, 12), c = ri(2, 6), a = b * k;
    return {q: `구슬 ${a}개를 ${b}명에게 똑같이 나누어 주고, 한 명에게 ${c}개씩 더 주었어요. 한 명이 가진 구슬은 모두 몇 개일까요?`, ans: F(k + c), unit: '개', exp: `${a} ÷ ${b} + ${c} = ${k} + ${c} = ${k + c}`}; }
  if(t === 2){ const p = 50 * ri(8, 30), n = ri(2, 5), e = 100 * ri(3, 12), pay = pk([5000, 10000]); if(p * n + e >= pay) return null;
    return {q: `${JW(who)} ${pay}원을 내고 ${p}원짜리 공책 ${n}권과 ${e}원짜리 지우개 1개를 샀어요. 거스름돈은 얼마일까요?`, ans: F(pay - (p * n + e)), unit: '원', exp: `${pay} − (${p} × ${n} + ${e}) = ${pay} − ${p * n + e} = ${pay - p * n - e}`}; }
  if(t === 3){ const a = ri(6, 15), b = ri(3, 8), c = ri(2, 6); if((a * b) % c) return null;
    return {q: `한 봉지에 ${a}개씩 든 사탕 ${b}봉지를 ${c}명이 똑같이 나누어 먹으려고 해요. 한 명이 사탕을 몇 개씩 먹을 수 있을까요?`, ans: F(a * b / c), unit: '개', exp: `${a} × ${b} ÷ ${c} = ${a * b} ÷ ${c} = ${a * b / c}`}; }
  const b = ri(3, 9), c = ri(2, 5), a = b * c + ri(3, 25);
  return {q: `색종이가 ${a}장 있었어요. 친구 ${b}명에게 ${c}장씩 나누어 주었다면 남은 색종이는 몇 장일까요?`, ans: F(a - b * c), unit: '장', exp: `${a} − ${b} × ${c} = ${a} − ${b * c} = ${a - b * c}`};
};
W.w_gcd = () => {
  const g = ri(3, 12), x = ri(2, 6), y = ri(2, 6); if(x === y || gcd(x, y) > 1) return null;
  if(Math.random() < .5) return {q: `사탕 ${g * x}개와 초콜릿 ${g * y}개를 최대한 많은 친구에게 남김없이 똑같이 나누어 주려고 해요. 몇 명에게 나누어 줄 수 있을까요?`, ans: F(g), unit: '명', exp: `${J(g * x, '과', '와')} ${g * y}의 최대공약수 ${JY(g)}`};
  return {q: `가로 ${g * x} cm, 세로 ${g * y} cm인 종이를 남는 부분 없이 똑같은 크기의 가장 큰 정사각형으로 자르려고 해요. 정사각형의 한 변은 몇 cm일까요?`, ans: F(g), unit: 'cm', exp: `${J(g * x, '과', '와')} ${g * y}의 최대공약수 ${JY(g)}`};
};
W.w_lcm = () => {
  const a = pk([4, 6, 8, 9, 10, 12, 15]), b = pk([6, 8, 9, 10, 12, 15, 20]); if(a === b || gcd(a, b) === 1 && a * b > 120) return null;
  const L = lcm(a, b);
  if(Math.random() < .5) return {q: `가 버스는 ${a}분마다, 나 버스는 ${b}분마다 출발해요. 오전 9시에 두 버스가 동시에 출발했다면, 다음에 동시에 출발하는 것은 몇 분 뒤일까요?`, ans: F(L), unit: '분', exp: `${J(a, '과', '와')} ${b}의 최소공배수 ${JY(L)}`};
  return {q: `가로 ${a} cm, 세로 ${b} cm인 직사각형 카드를 같은 방향으로 겹치지 않게 늘어놓아 가장 작은 정사각형을 만들려고 해요. 정사각형의 한 변은 몇 cm일까요?`, ans: F(L), unit: 'cm', exp: `${J(a, '과', '와')} ${b}의 최소공배수 ${JY(L)}`};
};
W.w_round = () => {
  const c = pk([4, 5, 6, 8, 10, 12]), n = ri(c * 4 + 1, c * 15); if(n % c === 0) return null;
  const t = ri(1, 3);
  if(t === 1) return {q: `학생 ${n}명이 한 번에 ${c}명씩 탈 수 있는 케이블카를 모두 타려고 해요. 케이블카는 적어도 몇 번 운행해야 할까요?`, ans: F(Math.ceil(n / c)), unit: '번', exp: `${n} ÷ ${c} = ${Math.floor(n / c)} ··· ${n % c}. 남은 ${n % c}명도 타야 하니 올림해서 ${Math.ceil(n / c)}번`};
  if(t === 2) return {q: `사과 ${n}개를 한 상자에 ${c}개씩 담아 팔려고 해요. 팔 수 있는 상자는 최대 몇 개일까요?`, ans: F(Math.floor(n / c)), unit: '상자', exp: `${n} ÷ ${c} = ${Math.floor(n / c)} ··· ${n % c}. ${c}개가 안 되는 상자는 팔 수 없으니 버림해서 ${Math.floor(n / c)}상자`};
  const m = ri(12, 98) * 100 + ri(1, 99);
  return {q: `저금통에 모은 동전 ${N(m)}원을 1000원짜리 지폐로 바꾸려고 해요. 최대 몇 장까지 바꿀 수 있을까요?`, ans: F(Math.floor(m / 1000)), unit: '장', exp: `1000원이 안 되는 돈은 바꿀 수 없으니 버림: ${N(m)} → ${N(Math.floor(m / 1000) * 1000)}, ${Math.floor(m / 1000)}장`};
};
W.w_divrem = () => {
  const b = ri(8, 25), q = ri(5, 20), r = ri(1, b - 1), a = b * q + r;
  if(Math.random() < .5) return {q: `${a}쪽짜리 책을 하루에 ${b}쪽씩 읽으려고 해요. 책을 다 읽으려면 적어도 며칠이 걸릴까요?`, ans: F(q + 1), unit: '일', exp: `${a} ÷ ${b} = ${q} ··· ${r}. 남은 ${r}쪽을 읽는 데 하루가 더 필요해서 ${q + 1}일`};
  return {q: `색종이 ${a}장을 ${b}명에게 똑같이 나누어 주려고 해요. 한 명에게 최대한 많이 주면 남는 색종이는 몇 장일까요?`, ans: F(r), unit: '장', exp: `${a} ÷ ${b} = ${q} ··· ${r}. 남는 색종이는 ${r}장`};
};
W.w_fadd = () => {
  let [b, d] = denPick(); if(lcm(b, d) > 30) [b, d] = [3, 4];
  const a = cop(b), c = cop(d); if(gcd(a, b) > 1 || gcd(c, d) > 1) return null;
  const t = ri(1, 3), who = nm();
  if(t === 1){ const x = F(a, b), y = F(c, d), s = fadd(x, y);
    return {q: `${JW(who)} 리본 ${fr(a, b)} m와 ${fr(c, d)} m를 겹치지 않게 이어 붙였어요. 이어 붙인 리본은 모두 몇 m일까요?`, ans: s, unit: 'm', exp: `${fr(a, b)} + ${fr(c, d)} = ${H(s)}`}; }
  if(t === 2){ const w1 = ri(2, 4), w2 = ri(1, w1 - 1), x = F(w1 * b + a, b), y = F(w2 * d + c, d), s = fsub(x, y); if(s.n <= 0) return null;
    return {q: `물통에 물이 ${H(x)} L 있었어요. 그중 ${H(y)} L를 마셨다면 남은 물은 몇 L일까요?`, ans: s, unit: 'L', exp: `${H(x)} − ${H(y)} = ${H(s)}`}; }
  const w1 = ri(1, 2), x = F(w1 * b + a, b), y = F(c, d), s = fadd(x, y);
  return {q: `${JW(who)} 어제 ${H(x)}시간, 오늘 ${H(y)}시간 동안 책을 읽었어요. 이틀 동안 책을 읽은 시간은 모두 몇 시간일까요?`, ans: s, unit: '시간', exp: `${H(x)} + ${H(y)} = ${H(s)}`};
};
W.w_fmul = () => {
  const t = ri(1, 4);
  if(t === 1){ const b = pk([3, 4, 5, 6, 8]), a = ri(1, b - 1), n = b * ri(4, 8); if(gcd(a, b) > 1) return null;
    return {q: `우리 반 학생 ${n}명 중 ${fr(a, b)}가 안경을 썼어요. 안경을 쓴 학생은 몇 명일까요?`, ans: F(n * a, b), unit: '명', exp: `${n} × ${fr(a, b)} = ${n * a / b}`}; }
  if(t === 2){ const b = ri(2, 6), a = ri(1, b - 1), d = ri(2, 5), c = ri(1, d - 1); if(gcd(a, b) > 1 || gcd(c, d) > 1) return null;
    const s = F(a * c, b * d); return {q: `밭 전체의 ${fr(a, b)}에 채소를 심고, 채소를 심은 밭의 ${fr(c, d)}에 배추를 심었어요. 배추를 심은 밭은 전체의 몇 분의 몇일까요?`, ans: s, unit: '', exp: `${fr(a, b)} × ${fr(c, d)} = ${H(s)}`}; }
  if(t === 3){ const b = pk([2, 3, 4, 5]), a = ri(1, b - 1), w = ri(1, 2), n = ri(2, 6); if(gcd(a, b) > 1) return null;
    const x = F(w * b + a, b), s = fmul(x, F(n)); return {q: `자전거로 1분에 ${H(x)} km를 가요. 같은 빠르기로 ${n}분 동안 가면 몇 km를 갈까요?`, ans: s, unit: 'km', exp: `${H(x)} × ${n} = ${fr(w * b + a, b)} × ${n} = ${H(s)}`}; }
  const b = pk([3, 4, 5, 8]), a = ri(1, b - 1), n = ri(3, 9); if(gcd(a, b) > 1) return null;
  const s = F(a * n, b); return {q: `주스가 한 병에 ${fr(a, b)} L씩 들어 있어요. ${n}병에 든 주스는 모두 몇 L일까요?`, ans: s, unit: 'L', exp: `${fr(a, b)} × ${n} = ${H(s)}`};
};
W.w_dmul = () => {
  const t = ri(1, 4);
  if(t === 1){ const a = ri(12, 49), n = ri(3, 9); if(a % 10 === 0) return null; const s = D(a * n, 1);
    return {q: `1 m의 무게가 ${decStr(D(a, 1))} kg인 철근이 있어요. 이 철근 ${n} m의 무게는 몇 kg일까요?`, ans: s, unit: 'kg', exp: `${decStr(D(a, 1))} × ${n} = ${decStr(s)}`, kind: 'dec', wk: ['decmul', {a, p1: 1, b: n, p2: 0}]}; }
  if(t === 2){ const a = ri(11, 39), b = ri(2, 9); if(a % 10 === 0) return null; const s = D(a * b, 2);
    return {q: `가로 ${decStr(D(a, 1))} m, 세로 ${decStr(D(b, 1))} m인 직사각형 모양 꽃밭의 넓이는 몇 m²일까요?`, ans: s, unit: 'm²', exp: `${decStr(D(a, 1))} × ${decStr(D(b, 1))} = ${decStr(s)}`, kind: 'dec', wk: ['decmul', {a, p1: 1, b, p2: 1}]}; }
  if(t === 3){ const a = ri(2, 9), n = ri(5, 14); const s = D(a * n, 1);
    return {q: `${JW(nm())} 매일 우유를 ${decStr(D(a, 1))} L씩 마셔요. ${n}일 동안 마신 우유는 모두 몇 L일까요?`, ans: s, unit: 'L', exp: `${decStr(D(a, 1))} × ${n} = ${decStr(s)}`, kind: 'dec', wk: n % 10 ? ['decmul', {a, p1: 1, b: n, p2: 0}] : null}; }
  const a = ri(12, 39), b = ri(11, 19); if(a % 10 === 0 || b % 10 === 0) return null; const s = D(a * b, 2);
  return {q: `1 L에 ${decStr(D(a, 1))} kg인 페인트가 있어요. 이 페인트 ${decStr(D(b, 1))} L의 무게는 몇 kg일까요?`, ans: s, unit: 'kg', exp: `${decStr(D(a, 1))} × ${decStr(D(b, 1))} = ${decStr(s)}`, kind: 'dec', wk: ['decmul', {a, p1: 1, b, p2: 1}]};
};
W.w_area = () => {
  const t = ri(1, 5);
  if(t === 1){ const P = 4 * ri(3, 12), s = P / 4; return {q: `둘레가 ${P} cm인 정사각형의 넓이는 몇 cm²일까요?`, ans: F(s * s), unit: 'cm²', exp: `한 변 ${P} ÷ 4 = ${s} cm, 넓이 ${s} × ${s} = ${s * s} cm²`}; }
  if(t === 2){ const w = ri(5, 20), h = ri(3, 15); return {q: `가로가 ${w} m, 세로가 ${h} m인 직사각형 모양 운동장의 둘레는 몇 m일까요?`, ans: F(2 * (w + h)), unit: 'm', exp: `(${w} + ${h}) × 2 = ${2 * (w + h)} m`}; }
  if(t === 3){ const b = ri(4, 20), h = ri(3, 16); if((b * h) % 2) return null; return {q: `밑변이 ${b} cm, 높이가 ${h} cm인 삼각형 모양 깃발의 넓이는 몇 cm²일까요?`, ans: F(b * h / 2), unit: 'cm²', exp: `${b} × ${h} ÷ 2 = ${b * h / 2} cm²`}; }
  if(t === 4){ const a = ri(3, 10), b = a + ri(2, 8), h = ri(3, 10); if(((a + b) * h) % 2) return null; return {q: `윗변이 ${a} m, 아랫변이 ${b} m, 높이가 ${h} m인 사다리꼴 모양 밭의 넓이는 몇 m²일까요?`, ans: F((a + b) * h / 2), unit: 'm²', exp: `(${a} + ${b}) × ${h} ÷ 2 = ${(a + b) * h / 2} m²`}; }
  const A = ri(4, 12) * ri(4, 12), h = pk(divisors(A).filter(x => x > 2 && x < A / 2)); if(!h) return null;
  return {q: `넓이가 ${A} cm²이고 높이가 ${h} cm인 평행사변형의 밑변은 몇 cm일까요?`, ans: F(A / h), unit: 'cm', exp: `밑변 × ${h} = ${A} → 밑변 = ${A} ÷ ${h} = ${A / h} cm`};
};
W.w_cuboid = () => {
  if(Math.random() < .5){ const a = ri(3, 15); return {q: `정육면체의 모든 모서리 길이의 합이 ${12 * a} cm예요. 한 모서리는 몇 cm일까요?`, ans: F(a), unit: 'cm', exp: `정육면체는 모서리가 12개이고 길이가 모두 같아요. ${12 * a} ÷ 12 = ${a}`}; }
  const a = ri(3, 12), b = ri(3, 12), c = ri(3, 12);
  return {q: `가로 ${a} cm, 세로 ${b} cm, 높이 ${c} cm인 직육면체 상자의 모든 모서리 길이의 합은 몇 cm일까요?`, ans: F(4 * (a + b + c)), unit: 'cm', exp: `(${a} + ${b} + ${c}) × 4 = ${4 * (a + b + c)}`};
};
W.w_avg = () => {
  const n = ri(4, 5), m = ri(70, 90), vals = range(1, n - 1).map(() => ri(m - 15, m + 10)), last = m * n - vals.reduce((x, y) => x + y, 0); if(last < 50 || last > 100) return null;
  const who = nm();
  if(Math.random() < .5){ const all = [...vals, last]; return {q: `${JW(who)} 수학 단원평가 점수가 ${all.join('점, ')}점이에요. 점수의 평균은 몇 점일까요?`, ans: F(m), unit: '점', exp: `(${all.join(' + ')}) ÷ ${n} = ${m * n} ÷ ${n} = ${m}`}; }
  return {q: `${JW(who)} ${n}번 본 시험 점수의 평균이 ${m}점이에요. ${n - 1}번의 점수가 ${vals.join('점, ')}점이라면 나머지 한 번의 점수는 몇 점일까요?`, ans: F(last), unit: '점', exp: `전체 합 ${m} × ${n} = ${m * n}, ${m * n} − (${vals.join(' + ')}) = ${last}`};
};
W.w_corr = () => {
  const t = ri(1, 3);
  if(t === 1){ const n = ri(6, 20); return {q: `성냥개비로 정삼각형을 옆으로 이어 붙여 만들고 있어요. 정삼각형 1개에 3개, 2개에 5개, 3개에 7개가 필요해요. 정삼각형 ${n}개를 만들려면 성냥개비가 몇 개 필요할까요?`, ans: F(2 * n + 1), unit: '개', exp: `삼각형이 1개 늘 때마다 2개씩 더 필요해요: (삼각형 수) × 2 + 1 = ${n} × 2 + 1 = ${2 * n + 1}`}; }
  if(t === 2){ const k = ri(4, 8), n = ri(7, 15); return {q: `긴 탁자 1개에 의자를 ${k}개씩 놓으려고 해요. 탁자가 ${n}개라면 의자는 몇 개 필요할까요?`, ans: F(k * n), unit: '개', exp: `(의자 수) = (탁자 수) × ${k} = ${n} × ${k} = ${k * n}`}; }
  const k = ri(2, 6), x = ri(12, 30), who = nm(); return {q: `${who}${['이', ''][(who.charCodeAt(who.length - 1) - 0xAC00) % 28 ? 0 : 1]}의 언니는 ${who}보다 ${k}살 많아요. ${who}${['이', ''][(who.charCodeAt(who.length - 1) - 0xAC00) % 28 ? 0 : 1]}가 ${x}살이 되면 언니는 몇 살일까요?`, ans: F(x + k), unit: '살', exp: `(언니 나이) = (${who} 나이) + ${k} = ${x} + ${k} = ${x + k}`};
};
W.w_unit = () => {
  if(Math.random() < .5){ const a = ri(1, 5), b = ri(100, 900), c = ri(100, 900); return {q: `물통에 물이 ${a} L ${b} mL 있었어요. 여기에 물 ${c} mL를 더 부었다면 물은 모두 몇 mL일까요?`, ans: F(a * 1000 + b + c), unit: 'mL', exp: `${a} L ${b} mL = ${a * 1000 + b} mL, ${a * 1000 + b} + ${c} = ${a * 1000 + b + c} mL`}; }
  const a = ri(2, 6), b = ri(100, 900), c = ri(100, 900); if(c >= a * 1000 + b) return null;
  return {q: `무게가 ${a} kg ${b} g인 가방에서 ${c} g인 책을 꺼냈어요. 가방의 무게는 몇 g일까요?`, ans: F(a * 1000 + b - c), unit: 'g', exp: `${a} kg ${b} g = ${a * 1000 + b} g, ${a * 1000 + b} − ${c} = ${a * 1000 + b - c} g`};
};

// ===================== 3·4·6학년 문장제 =====================
W.w_add3 = () => { const who = nm();
  if(Math.random() < .5){ const a = ri(125, 589), b = ri(118, 399); if(a + b > 999) return null; return {q: `${JW(who)} 줄넘기를 어제 ${a}번, 오늘 ${b}번 했어요. 이틀 동안 모두 몇 번 했을까요?`, ans: F(a + b), unit: '번', exp: `${a} + ${b} = ${a + b}`, wk: ['add3', {a, b, add: true}]}; }
  const a = ri(412, 950), b = ri(128, a - 100); return {q: `도서관에 책이 ${a}권 있었어요. 그중 ${b}권을 빌려 갔다면 남은 책은 몇 권일까요?`, ans: F(a - b), unit: '권', exp: `${a} − ${b} = ${a - b}`, wk: ['add3', {a, b, add: false}]}; };
W.w_mul3 = () => { const t = ri(1, 3);
  if(t === 1){ const a = ri(12, 49), b = ri(3, 9); return {q: `한 상자에 사과가 ${a}개씩 들어 있어요. ${b}상자에 든 사과는 모두 몇 개일까요?`, ans: F(a * b), unit: '개', exp: `${a} × ${b} = ${a * b}`, wk: ['mul21', {a, b}]}; }
  if(t === 2){ const a = ri(112, 350), b = ri(3, 8); return {q: `하루에 ${a}걸음씩 ${b}일 동안 걸었어요. 모두 몇 걸음을 걸었을까요?`, ans: F(a * b), unit: '걸음', exp: `${a} × ${b} = ${a * b}`, wk: ['mul3', {a, b}]}; }
  const a = ri(12, 39), b = ri(12, 29); if(a % 10 === 0 || b % 10 === 0) return null; return {q: `한 줄에 ${a}명씩 ${b}줄로 서 있어요. 모두 몇 명일까요?`, ans: F(a * b), unit: '명', exp: `${a} × ${b} = ${a * b}`, wk: ['mul3', {a, b}]}; };
W.w_div3 = () => { const b = ri(3, 9), q = ri(6, 25), r = ri(1, b - 1), a = b * q + r;
  if(Math.random() < .5) return {q: `연필 ${a}자루를 한 명에게 ${b}자루씩 나누어 주면 몇 명에게 줄 수 있을까요?`, ans: F(q), unit: '명', exp: `${a} ÷ ${b} = ${q} ··· ${r}. 남는 ${r}자루로는 한 명에게 줄 수 없어요.`, wk: ['div3', {a, b}]};
  return {q: `학생 ${a}명이 한 모둠에 ${b}명씩 앉으려고 해요. 모두 앉으려면 모둠 책상은 적어도 몇 개 필요할까요?`, ans: F(q + 1), unit: '개', exp: `${a} ÷ ${b} = ${q} ··· ${r}. 남은 ${r}명도 앉아야 하니 ${q} + 1 = ${q + 1}개`, wk: ['div3', {a, b}]}; };
W.w_fracof = () => { const b = pk([3, 4, 5, 6, 8]), a = ri(1, b - 1), k = ri(2, 6), n = b * k; if(gcd(a, b) > 1) return null;
  return {q: `귤 ${n}개 중 ${fr(a, b)}를 먹었어요. 먹은 귤은 몇 개일까요?`, ans: F(k * a), unit: '개', exp: `${n} ÷ ${b} = ${k}, ${k} × ${a} = ${k * a}`, wk: ['fracof', {n, a, b}]}; };
W.w_time3 = () => { const h1 = ri(1, 3), m1 = ri(20, 50), m2 = ri(15, 55); if(m1 + m2 < 60) return null; const tot = h1 * 60 + m1 + m2;
  return {q: `${JW(nm())} 공부를 ${h1}시간 ${m1}분 하고, 운동을 ${m2}분 했어요. 모두 몇 분 동안 했을까요?`, ans: F(tot), unit: '분', exp: `${h1}시간 ${m1}분 = ${h1 * 60 + m1}분, ${h1 * 60 + m1} + ${m2} = ${tot}분`}; };
W.w_len3 = () => { const a = ri(1, 4), b = 10 * ri(10, 90), c = ri(1, 3), d = 10 * ri(10, 90); const tot = (a + c) * 1000 + b + d;
  return {q: `집에서 공원까지 ${a} km ${b} m, 공원에서 학교까지 ${c} km ${d} m예요. 집에서 공원을 지나 학교까지는 몇 m일까요?`, ans: F(tot), unit: 'm', exp: `${a * 1000 + b} + ${c * 1000 + d} = ${tot} m (1 km = 1000 m)`}; };
W.w_big4 = () => { const t = ri(1, 2);
  if(t === 1){ const m = ri(12, 98) * 10000 + ri(1, 9999); return {q: `${N(m)}원을 10000원짜리 지폐로 최대 몇 장까지 바꿀 수 있을까요?`, ans: F(Math.floor(m / 10000)), unit: '장', exp: `${N(m)}에서 만의 자리까지 보면 ${Math.floor(m / 10000)}만 → ${Math.floor(m / 10000)}장`}; }
  const a = ri(2, 9) * 10000, k = ri(3, 6), st = pk([1000, 10000]); return {q: `${N(a)}에서 ${N(st)}씩 ${k}번 뛰어 센 수는?`, ans: F(a + st * k), unit: '', exp: `${N(a)} + ${N(st)} × ${k} = ${N(a + st * k)}`}; };
W.w_mul4 = () => { const a = ri(112, 450), b = ri(12, 45); if(b % 10 === 0) return null;
  return Math.random() < .5 ? {q: `한 개에 ${a}원인 지우개를 ${b}개 샀어요. 모두 얼마일까요?`, ans: F(a * b), unit: '원', exp: `${a} × ${b} = ${a * b}`, wk: ['mul', {a, b}]}
    : (() => { const q = ri(11, 29), r = ri(1, b - 1), A = b * q + r; return A > 999 || A < 100 ? null : {q: `구슬 ${A}개를 한 봉지에 ${b}개씩 담으면 몇 봉지가 되고 몇 개가 남을까요? (봉지 수만 쓰세요)`, ans: F(q), unit: '봉지', exp: `${A} ÷ ${b} = ${q} ··· ${r}`, wk: ['div', {a: A, b}]}; })(); };
W.w_fsame = () => { const d = pk([4, 5, 6, 8, 10, 12]), a = ri(1, d - 1), b = ri(1, d - 1), w1 = ri(1, 4), w2 = ri(1, 3), x = F(w1 * d + a, d), y = F(w2 * d + b, d);
  if(Math.random() < .5){ const s = fadd(x, y); return {q: `밀가루를 어제 ${H(x)} kg, 오늘 ${H(y)} kg 썼어요. 이틀 동안 쓴 밀가루는 모두 몇 kg일까요?`, ans: s, unit: 'kg', exp: `${H(x)} + ${H(y)} = ${H(s)}`}; }
  if(x.n * y.d <= y.n * x.d) return null; const s = fsub(x, y); return {q: `끈이 ${H(x)} m 있었어요. 그중 ${H(y)} m를 썼다면 남은 끈은 몇 m일까요?`, ans: s, unit: 'm', exp: `${H(x)} − ${H(y)} = ${H(s)}`}; };
W.w_dadd = () => { const a = ri(11, 99), b = ri(101, 499); if(a % 10 === 0 || b % 10 === 0) return null;
  if(Math.random() < .5){ const s = D(a * 10 + b, 2); return {q: `${JW(nm())} 우유를 ${decStr(D(a, 1))} L, 주스를 ${decStr(D(b, 2))} L 샀어요. 모두 몇 L일까요?`, ans: s, unit: 'L', kind: 'dec', exp: `${decStr(D(a, 1))} + ${decStr(D(b, 2))} = ${decStr(s)}`}; }
  const big = Math.max(a * 10, b), small = Math.min(a * 10, b); if(big === small) return null; const s = D(big - small, 2);
  return {q: `물이 ${decStr(D(big, 2))} L 있었어요. 그중 ${decStr(D(small, 2))} L를 마셨다면 남은 물은 몇 L일까요?`, ans: s, unit: 'L', kind: 'dec', exp: `${decStr(D(big, 2))} − ${decStr(D(small, 2))} = ${decStr(s)}`}; };
W.w_fdiv = () => { const t = ri(1, 3);
  if(t === 1){ const b = ri(3, 8), a = ri(2, 9); if(a % b === 0) return null; const s = F(a, b); return {q: `피자 ${a}판을 ${b}명이 똑같이 나누어 먹으면 한 명이 먹는 피자는 몇 판일까요?`, ans: s, unit: '판', exp: `${a} ÷ ${b} = ${H(s)}`}; }
  if(t === 2){ const b = pk([2, 3, 4, 5]), a = cop(b), n = ri(2, 5), s = F(a, b * n); return {q: `주스 ${fr(a, b)} L를 컵 ${n}개에 똑같이 나누어 담으면 한 컵에 몇 L씩일까요?`, ans: s, unit: 'L', exp: `${fr(a, b)} ÷ ${n} = ${fr(a, b)} × ${fr(1, n)} = ${H(s)}`}; }
  const [b, d] = denPick(), a = cop(b), c = cop(d), s = F(a * d, b * c); return {q: `${fr(c, d)} m의 무게가 ${fr(a, b)} kg인 철사가 있어요. 이 철사 1 m의 무게는 몇 kg일까요?`, ans: s, unit: 'kg', exp: `${fr(a, b)} ÷ ${fr(c, d)} = ${fr(a, b)} × ${fr(d, c)} = ${H(s)}`, wk: ['fdiv2', {a, b, c, d}]}; };
W.w_ddiv = () => { const n = ri(2, 9), q = ri(12, 89); if(q % 10 === 0) return null;
  if(Math.random() < .5){ const x = D(n * q, 1), s = D(q, 1); return {q: `리본 ${decStr(x)} m를 ${n}명이 똑같이 나누어 가지면 한 명이 몇 m씩 가질까요?`, ans: s, unit: 'm', kind: 'dec', exp: `${decStr(x)} ÷ ${n} = ${decStr(s)}`, wk: ['ddiv1', {P: n * q, pp: 1, n}]}; }
  const y = ri(2, 9), k = ri(3, 19); return {q: `물 ${decStr(D(y * k, 1))} L를 ${decStr(D(y, 1))} L씩 병에 나누어 담으면 몇 병이 될까요?`, ans: F(k), unit: '병', exp: `${decStr(D(y * k, 1))} ÷ ${decStr(D(y, 1))} = ${y * k} ÷ ${y} = ${k}`, wk: ['ddiv2', {Xi: y * k, px: 1, y}]}; };
W.w_ratio = () => { if(Math.random() < .5){ const N = pk([20, 25, 50]), M = N * ri(1, 19) / 20; if(M % 1) return null; return {q: `슛을 ${N}번 던져 ${M}번 넣었어요. 성공률은 몇 %일까요?`, ans: F(M * 100 / N), unit: '%', exp: `${M} ÷ ${N} × 100 = ${M * 100 / N}%`}; }
  const price = 1000 * ri(2, 20), pct = pk([10, 20, 25, 30, 40, 50]); return {q: `${N(price)}원짜리 물건을 ${pct}% 할인해서 사면 얼마를 내야 할까요?`, ans: F(price * (100 - pct) / 100), unit: '원', exp: `할인 금액 ${N(price)} × ${pct}/100 = ${N(price * pct / 100)}원, ${N(price)} − ${N(price * pct / 100)} = ${N(price * (100 - pct) / 100)}원`}; };
W.w_propor = () => { if(Math.random() < .5){ const a = ri(2, 5), b = ri(2, 9) * 100, k = ri(2, 6); return {q: `물 ${a} L에 설탕 ${b} g을 넣는 비율로, 물 ${a * k} L에는 설탕을 몇 g 넣어야 할까요?`, ans: F(b * k), unit: 'g', exp: `${a} : ${b} = ${a * k} : □ → ${a} × □ = ${b} × ${a * k} → □ = ${b * k}`, wk: ['propor', {t: 'eq', a, b, c: a * k}]}; }
  const m = ri(1, 4), n = ri(2, 5); if(m === n || gcd(m, n) > 1) return null; const T = (m + n) * 1000 * ri(1, 5);
  return {q: `용돈 ${N(T)}원을 형과 동생이 ${m} : ${n}로 나누어 가지면 동생은 얼마를 가질까요?`, ans: F(T / (m + n) * n), unit: '원', exp: `${N(T)} × ${fr(n, m + n)} = ${N(T / (m + n) * n)}원`, wk: ['propor', {t: 'share', T, m: n, n: m}]}; };
W.w_circle = () => { const r = ri(2, 10);
  if(Math.random() < .5) return {q: `반지름이 ${r} m인 원 모양 꽃밭의 넓이는 몇 m²일까요? (원주율 3.14)`, ans: fmul(F(r * r), D(314, 2)), unit: 'm²', kind: 'dec', exp: `${r} × ${r} × 3.14 = ${decStr(fmul(F(r * r), D(314, 2)))}`, wk: ['circarea', {t: 'a', r}]};
  return {q: `지름이 ${2 * r} cm인 바퀴가 한 바퀴 굴러간 거리는 몇 cm일까요? (원주율 3.14)`, ans: fmul(F(2 * r), D(314, 2)), unit: 'cm', kind: 'dec', exp: `원주 = ${2 * r} × 3.14 = ${decStr(fmul(F(2 * r), D(314, 2)))}`, wk: ['circarea', {t: 'c', r}]}; };
W.w_volume = () => { const a = ri(3, 12), b = ri(3, 12), c = ri(2, 10);
  if(Math.random() < .6) return {q: `가로 ${a} cm, 세로 ${b} cm, 높이 ${c} cm인 상자의 부피는 몇 cm³일까요?`, ans: F(a * b * c), unit: 'cm³', exp: `${a} × ${b} × ${c} = ${a * b * c}`, wk: ['volume', {t: 'v', a, b, c}]};
  return {q: `가로 ${a} cm, 세로 ${b} cm, 높이 ${c} cm인 상자의 겉면을 모두 포장지로 싸려면 포장지는 적어도 몇 cm² 필요할까요?`, ans: F(2 * (a * b + b * c + c * a)), unit: 'cm²', exp: `(${a * b} + ${b * c} + ${c * a}) × 2 = ${2 * (a * b + b * c + c * a)}`, wk: ['volume', {t: 's', a, b, c}]}; };

// ===================== 학년별 별똥별 OX =====================
const oxF = list => list.map(([s, t]) => () => [s, t, t ? '맞아요!' : '틀린 말이에요. 개념을 다시 확인해 봐요.']);
const OXG = {
 3: {1: [() => { const a = ri(125, 589), b = ri(118, 399), t = Math.random() < .5; return [`${a} + ${b} = ${t ? a + b : addNoCarry(a, b)}`, t || a + b === addNoCarry(a, b), `${a} + ${b} = ${a + b}`]; },
         () => { const a = ri(2, 9), b = ri(2, 9), t = Math.random() < .5; return [`${a * b} ÷ ${a} = ${t ? b : b + 1}`, t, `${a} × ${b} = ${a * b}이니까 ${a * b} ÷ ${a} = ${b}`]; },
         () => { const a = ri(12, 39), b = ri(3, 9), t = Math.random() < .5; return [`${a} × ${b} = ${t ? a * b : a * b + 10}`, t, `${a} × ${b} = ${a * b}`]; },
         ...oxF([['나눗셈의 나머지는 나누는 수보다 작아야 해요.', true], ['0을 0이 아닌 수로 나누면 몫은 0이에요.', true]])],
     2: [...oxF([[`${fr(1, 2)}은 ${fr(1, 3)}보다 커요.`, true], [`${fr(1, 5)}은 ${fr(1, 4)}보다 커요.`, false], ['0.1이 10개이면 1이에요.', true], ['5 mm는 0.5 cm예요.', true], [`${fr(7, 4)}은 진분수예요.`, false], [`${fr(3, 3)}은 가분수예요.`, true]]),
         () => { const b = pk([3, 4, 6]), k = ri(2, 5), t = Math.random() < .5; return [`${b * k}의 ${fr(1, b)}은 ${t ? k : k + 1}이에요.`, t, `${b * k} ÷ ${b} = ${k}`]; }],
     3: [...oxF([['선분은 양쪽으로 끝없이 늘인 곧은 선이에요.', false], ['직사각형은 네 각이 모두 직각이에요.', true], ['정사각형은 직사각형이라고 할 수 있어요.', true], ['원의 지름은 반지름의 2배예요.', true], ['한 원에서 반지름은 모두 길이가 같아요.', true], ['1 km는 100 m예요.', false], ['1 L는 1000 mL예요.', true], ['1 kg은 100 g이에요.', false], ['1분은 60초예요.', true]])],
     4: [...oxF([['그림그래프에서 큰 그림은 작은 그림보다 더 큰 수를 나타내요.', true], ['표의 합계는 각 항목의 수를 모두 더한 것이에요.', true]]),
         () => { const a = ri(3, 9), b = ri(3, 9), c = ri(3, 9), t = Math.random() < .5; return [`${a}명, ${b}명, ${c}명의 합계는 ${t ? a + b + c : a + b + c + 1}명이에요.`, t, `${a} + ${b} + ${c} = ${a + b + c}`]; }]},
 4: {1: [...oxF([['10000은 9999보다 1 큰 수예요.', true], ['1억은 1000만이 10개인 수예요.', true], ['10000이 10개이면 10만이에요.', true]]),
         () => { const a = ri(112, 399), b = ri(12, 39), t = Math.random() < .5; return [`${a} × ${b} = ${t ? a * b : a * (b % 10) + a * Math.floor(b / 10)}`, t, `${a} × ${b} = ${a * b}`]; },
         () => { const b = ri(12, 30), q = ri(11, 25), a = b * q, t = Math.random() < .5; return [`${a} ÷ ${b} = ${t ? q : q + 1}`, t, `${b} × ${q} = ${a}`]; }],
     2: [...oxF([['분모가 같은 분수의 덧셈은 분모끼리도 더해요.', false], ['0.25는 0.01이 25개인 수예요.', true], ['0.3과 0.30은 같은 수예요.', true], ['0.125는 0.13보다 커요.', false]]),
         () => { const d = pk([5, 7, 9]), a = ri(1, 3), b = ri(1, 3), t = Math.random() < .5; return [`${fr(a, d)} + ${fr(b, d)} = ${t ? fr(a + b, d) : fr(a + b, 2 * d)}`, t, `분모는 그대로, 분자끼리 더해요: ${fr(a + b, d)}`]; }],
     3: [...oxF([['삼각형의 세 각의 크기의 합은 180°예요.', true], ['사각형의 네 각의 크기의 합은 360°예요.', true], ['둔각은 90°보다 작은 각이에요.', false], ['정삼각형은 세 각의 크기가 모두 60°예요.', true], ['정사각형은 마름모예요.', true], ['평행사변형은 마주 보는 두 변의 길이가 같아요.', true], ['오각형의 대각선은 5개예요.', true], ['도형을 밀면 모양이 바뀌어요.', false], ['도형을 시계 방향으로 90°씩 4번 돌리면 처음 도형과 같아요.', true]])],
     4: [...oxF([['꺾은선그래프는 시간에 따라 변하는 모양을 알아보기 좋아요.', true], ['막대그래프에서 막대가 길수록 수량이 많아요.', true]]),
         () => { const a = ri(2, 9), d = ri(3, 7), t = Math.random() < .5; return [`${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d} 다음에 올 수는 ${t ? a + 4 * d : a + 4 * d + 1}예요.`, t, `${d}씩 커져요.`]; }]},
 6: {1: [() => { const n = ri(2, 9), q = ri(12, 49), t = Math.random() < .5; return [`${decStr(D(n * q, 1))} ÷ ${n} = ${decStr(t ? D(q, 1) : D(q, 2))}`, t, `${n * q} ÷ ${n} = ${q} → ${decStr(D(q, 1))}`]; },
         () => { const y = ri(2, 9), k = ri(3, 15), t = Math.random() < .5; return [`${decStr(D(y * k, 1))} ÷ ${decStr(D(y, 1))} = ${t ? k : decStr(D(k, 1))}`, t, `${y * k} ÷ ${y} = ${k}`]; },
         ...oxF([['소수 ÷ 소수는 두 수의 소수점을 똑같이 옮겨 계산해요.', true], ['0보다 큰 수를 0과 1 사이의 수로 나누면 몫은 처음 수보다 커요.', true]])],
     2: [...oxF([[`${fr(1, 2)} ÷ ${fr(1, 4)} = 2`, true], [`${fr(2, 3)} ÷ 2 = ${fr(4, 3)}`, false], ['분수의 나눗셈은 나누는 분수의 분자와 분모를 바꾸어 곱해요.', true], [`3 ÷ 4 = ${fr(4, 3)}`, false]]),
         () => { const [b, d] = denPick(), a = cop(b), c = cop(d), t = Math.random() < .5, s = F(a * d, b * c); return [`${fr(a, b)} ÷ ${fr(c, d)} = ${t ? H(s) : H(F(a * c, b * d))}`, t || feq(s, F(a * c, b * d)), `${fr(a, b)} × ${fr(d, c)} = ${H(s)}`]; }],
     3: [...oxF([['오각기둥의 꼭짓점은 10개예요.', true], ['사각뿔의 면은 5개예요.', true], ['육각기둥의 모서리는 12개예요.', false], ['1 m³는 1000000 cm³예요.', true], ['원주율은 원의 크기에 따라 달라져요.', false], ['원의 넓이는 반지름 × 반지름 × 원주율이에요.', true], ['원뿔의 꼭짓점은 1개예요.', true], ['구는 어느 방향에서 보아도 원이에요.', true], ['원기둥의 두 밑면은 서로 수직이에요.', false]]),
         () => { const a = ri(2, 9), b = ri(2, 9), c = ri(2, 9), t = Math.random() < .5; return [`가로 ${a} cm, 세로 ${b} cm, 높이 ${c} cm인 직육면체의 부피는 ${t ? a * b * c : 2 * (a * b + b * c + c * a)} cm³예요.`, t || a * b * c === 2 * (a * b + b * c + c * a), `${a} × ${b} × ${c} = ${a * b * c}`]; }],
     4: [...oxF([['3 : 5에서 기준량은 5예요.', true], ['비율 0.25를 백분율로 나타내면 25%예요.', true], ['비례식에서 외항의 곱과 내항의 곱은 같아요.', true], ['띠그래프의 각 항목 백분율을 모두 더하면 100%예요.', true], ['3 : 4와 4 : 3은 같은 비예요.', false]]),
         () => { const a = ri(2, 6), k = ri(2, 5), b = ri(2, 9), t = Math.random() < .5; return [`${a} : ${b} = ${a * k} : ${t ? b * k : b + k}`, t || b * k === b + k, `전항과 후항에 같은 수 ${k}를 곱해요: ${b} × ${k} = ${b * k}`]; }]}
};

// ---------- 주제 고르기 ----------
function pickW(list){ const tot = list.reduce((a, x) => a + (x.w || 0), 0); let r = Math.random() * tot; for(const x of list){ r -= (x.w || 0); if(r < 0) return x; } return list[0]; }
// 잘 풀고 있을 때: 본 문항(LEVEL.now 학기)이 기본, 복습 문항은 LEVEL.review 비율로만 섞여요.
function pickLevel(list){
  const core = [].concat(LEVEL.now), now = list.filter(t => core.includes(t.s)), rev = list.filter(t => !core.includes(t.s));
  if(!now.length) return pickW(list);
  if(!rev.length || Math.random() >= (LEVEL.review || 0)) return pickW(now);
  return pickW(rev);
}
const ALL_TOPICS = () => Object.values(TOPICS).flat();
function topic(id){ return ALL_TOPICS().find(t => t.id === id); }
// id를 주면 그 주제로(기초 다지기·다시 도전), 안 주면 수준에 맞춰 골라요
function quiz(zone, id){
  const list = (TOPICS[zone] || []).filter(t => t.w > 0 && G[t.id]);
  const fixed = id && G[id] ? topic(id) : null;
  // 주제를 먼저 정하고, 그 주제에서 숫자가 맞을 때까지 다시 만들어요(자주 실패하는 주제가 덜 나오지 않게)
  for(let j = 0; j < 4; j++){
    const t = fixed || pickLevel(list);
    for(let k = 0; k < 40; k++){ let q = null; try { q = G[t.id](); } catch(e){ console.warn(t.id, e); break; }
      if(q){ q.tag = `${t.g} · ${t.n}`; q.tid = t.id; return q; } }
  }
  return {q: '1 + 1 = ?', o: ['2', '3', '1', '11'], a: 0, exp: '1 + 1 = 2', tag: ''};
}
function ox(zone){
  for(let k = 0; k < 20; k++){
    try { const pool = (OXG[GRADE.n] && OXG[GRADE.n][zone]) || OX[zone]; const [q, t, exp] = pk(pool)(); if(q) return {ox: true, q, truth: !!t, exp}; } catch(e){ console.warn(e); }
  }
  return {ox: true, q: '1 + 1 = 2', truth: true, exp: ''};
}
function word(){
  const list = WORD_TOPICS.filter(t => t.w > 0 && W[t.id]);
  for(let j = 0; j < 4; j++){
    const t = pickLevel(list);
    for(let k = 0; k < 40; k++){ let q = null; try { q = W[t.id](); } catch(e){ console.warn(t.id, e); break; }
      if(q){ q.tag = `${t.g} · ${t.n}`; q.kind = q.kind || (q.ans.d === 1 ? 'int' : 'frac'); return q; } }
  }
  return {q: '사과 3개와 배 4개는 모두 몇 개일까요?', ans: F(7), unit: '개', kind: 'int', exp: '3 + 4 = 7', tag: ''};
}

// ---------- 답 읽기·채점 ----------
// '12', '1,000', '3/4', '2과 1/3', '2 1/3', '0.75', '12개'처럼 써도 읽어요
function parse(str){
  let s = String(str || '').replace(/,/g, '').replace(/\s+/g, ' ').trim();
  s = s.replace(/[a-zA-Z가-힣²³°%]+$/u, '').trim();
  let m;
  if((m = s.match(/^(\d+)\s*(?:과|와|\s)\s*(\d+)\s*\/\s*(\d+)$/))){ const d = +m[3]; if(!d) return null; return {v: F(+m[1] * d + +m[2], d), raw: {w: +m[1], n: +m[2], d}}; }
  if((m = s.match(/^(\d+)\s*\/\s*(\d+)$/))){ const d = +m[2]; if(!d) return null; return {v: F(+m[1], d), raw: {w: 0, n: +m[1], d}}; }
  if((m = s.match(/^(\d*)\.(\d+)$/))){ const p = m[2].length; return {v: D(+((m[1] || '0') + m[2]), p), dec: true}; }
  if((m = s.match(/^(\d+)$/))) return {v: F(+m[1]), int: true};
  return null;
}
function check(input, q){
  const p = parse(input); if(!p) return {ok: false, bad: true};
  if(!feq(p.v, q.ans)) return {ok: false};
  let note = '';
  if(p.raw && gcd(p.raw.n, p.raw.d) > 1) note = `정답이에요! 기약분수로 나타내면 ${H(q.ans)}예요.`;
  else if(p.raw && !p.raw.w && p.raw.n > p.raw.d && q.ans.d !== 1) note = `정답이에요! 대분수로 나타내면 ${H(q.ans)}예요.`;
  return {ok: true, note};
}
function show(q){ // 정답 보여 주기
  if(q.kind === 'dec' && isDec(q.ans)) return decStr(q.ans);
  return H(q.ans);
}
// 입력한 글자를 분수 모양으로 미리 보여 주기
function preview(str){
  const p = parse(str); if(!p || !p.raw) return '';
  return p.raw.w ? mixH(p.raw.w, p.raw.n, p.raw.d) : fr(p.raw.n, p.raw.d);
}

return {quiz, ox, word, topic, check, show, preview, parse, H, fr, decStr, F, feq, G, W, OX, J, bar: svgBar};
})();
