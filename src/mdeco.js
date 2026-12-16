// =====================================================================
//  모여봐요 수학의숲 — 수학 장식·수학 조형물의 임시 코드 그림
//  assets/items/<id>.png 그림이 들어오면 게임이 자동으로 그림을 써요(docs/이미지-제작-가이드.md 참고).
//  그 전까지, 그리고 그림 구도 참고용으로 이 코드 그림을 써요.
//  과학의숲과 겹치지 않는 수학의숲만의 꾸미기예요. data.js ITEMS의 m_*, lux_m* 항목과 짝이에요.
//  MDRAW[id](g, b, c): g는 그릴 곳, b는 건물, c = {x, y, w, d, base, rot}
//  좌표: u·v는 바닥 칸(타일) 단위, z는 위로 올라가는 픽셀. 화면 위치는 game.js의 P(u, v)로 바꿔요.
// =====================================================================
const MDRAW = (() => {
const ZPX = 32;                                     // 칸 1개 높이만큼 올라가면 32px
const Q3 = (u, v, z) => { const p = P(u, v); return [p[0], p[1] - z]; };
const ptsS = a => a.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = c => Math.max(0, Math.min(255, Math.round(k >= 1 ? c + (255 - c) * (k - 1) : c * k)));
  return '#' + [f(r), f(g), f(b)].map(c => c.toString(16).padStart(2, '0')).join(''); };
const L = (() => { const l = [-.35, -.55, 1]; const n = Math.hypot(...l); return l.map(x => x / n); })(); // 왼쪽 위에서 오는 빛
const night = () => typeof S !== 'undefined' && S.night;
const shadow = (g, u, v, ru, rv, a = .2) => { const c = Q3(u, v, 0), e = Q3(u + ru, v, 0), f = Q3(u, v + rv, 0);
  sv('ellipse', {cx: c[0], cy: c[1], rx: Math.hypot(e[0] - c[0], e[1] - c[1]) * 1.15, ry: Math.hypot(f[0] - c[0], f[1] - c[1]) * .62, fill: `rgba(30,45,90,${a})`}, g); };

// ---------- 볼록 다면체 ----------
// 꼭짓점(모델 좌표, 반지름 1쯤)과 면(꼭짓점 번호)을 주면 보이는 면만 빛에 따라 칠해요
function solid(g, V, Fc, cu, cv, z0, r, col, opt = {}){
  const W = V.map(([x, y, z]) => [cu + x * r, cv + y * r, z0 + z * r * ZPX]);
  const S2 = W.map(p => Q3(...p));
  const faces = Fc.map(f => {
    const a = V[f[0]], b = V[f[1]], c = V[f[2]];
    let n = [(b[1]-a[1])*(c[2]-a[2]) - (b[2]-a[2])*(c[1]-a[1]), (b[2]-a[2])*(c[0]-a[0]) - (b[0]-a[0])*(c[2]-a[2]), (b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0])];
    const m = f.reduce((s, i) => [s[0] + V[i][0], s[1] + V[i][1], s[2] + V[i][2]], [0, 0, 0]);
    if(n[0]*m[0] + n[1]*m[1] + n[2]*m[2] < 0) n = n.map(x => -x);       // 바깥쪽을 보게
    const nl = Math.hypot(...n) || 1; n = n.map(x => x / nl);
    return {f, n, vis: n[0] + n[1] + n[2] > 1e-6};                      // 보는 방향(1,1,1) 쪽 면만
  });
  faces.filter(F => F.vis).forEach((F, k) => {
    const lit = .62 + .5 * Math.max(0, F.n[0]*L[0] + F.n[1]*L[1] + F.n[2]*L[2]);
    const fill = typeof col === 'function' ? col(F, k, lit) : shade(col, lit);
    sv('polygon', {points: ptsS(F.f.map(i => S2[i])), fill, stroke: opt.edge || shade(typeof col === 'string' ? col : '#888888', .55), 'stroke-width': opt.ew || 1, 'stroke-linejoin': 'round', opacity: opt.op || 1}, g);
  });
  return S2;
}
// 정다면체 5가지
const PHI = (1 + Math.sqrt(5)) / 2;
const SOL = (() => {
  const norm = V => { const m = Math.max(...V.map(p => Math.hypot(...p))); return V.map(p => p.map(x => x / m)); };
  const byDist = (V, k) => { // 모서리 길이로 이웃을 찾아 삼각형 면 만들기
    const d = (a, b) => Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2]); let e = Infinity;
    V.forEach((a, i) => V.forEach((b, j) => { if(i < j) e = Math.min(e, d(a, b)); }));
    const F = []; for(let i = 0; i < V.length; i++) for(let j = i+1; j < V.length; j++) for(let l = j+1; l < V.length; l++)
      if(Math.abs(d(V[i],V[j]) - e) < 1e-6 && Math.abs(d(V[j],V[l]) - e) < 1e-6 && Math.abs(d(V[i],V[l]) - e) < 1e-6) F.push([i, j, l]);
    return F; };
  const tetV = norm([[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]]);
  const cubV = norm([[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]);
  const cubF = [[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
  const octV = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  const icoV = norm([[0,1,PHI],[0,-1,PHI],[0,1,-PHI],[0,-1,-PHI],[1,PHI,0],[-1,PHI,0],[1,-PHI,0],[-1,-PHI,0],[PHI,0,1],[-PHI,0,1],[PHI,0,-1],[-PHI,0,-1]]);
  const icoF = byDist(icoV);
  // 정십이면체 = 정이십면체 면의 중심들, 면 = 정이십면체 꼭짓점마다 둘러싼 5개 (각도 순)
  const dodV = norm(icoF.map(f => [0,1,2].map(k => (icoV[f[0]][k] + icoV[f[1]][k] + icoV[f[2]][k]) / 3)));
  const dodF = icoV.map((p, vi) => {
    const ring = icoF.map((f, fi) => f.includes(vi) ? fi : -1).filter(x => x >= 0);
    const ax = p, t1 = Math.abs(ax[0]) < .9 ? [1,0,0] : [0,1,0];
    const e1 = [ax[1]*t1[2]-ax[2]*t1[1], ax[2]*t1[0]-ax[0]*t1[2], ax[0]*t1[1]-ax[1]*t1[0]], e2 = [ax[1]*e1[2]-ax[2]*e1[1], ax[2]*e1[0]-ax[0]*e1[2], ax[0]*e1[1]-ax[1]*e1[0]];
    return ring.sort((a, b) => { const A = dodV[a], B = dodV[b]; return Math.atan2(A[0]*e2[0]+A[1]*e2[1]+A[2]*e2[2], A[0]*e1[0]+A[1]*e1[1]+A[2]*e1[2]) - Math.atan2(B[0]*e2[0]+B[1]*e2[1]+B[2]*e2[2], B[0]*e1[0]+B[1]*e1[1]+B[2]*e1[2]); });
  });
  return {tet: [tetV, byDist(tetV)], cube: [cubV, cubF], oct: [octV, byDist(octV)], ico: [icoV, icoF], dod: [dodV, dodF]};
})();
// 직육면체 상자 (u0~u1, v0~v1, z0~z1)
function box(g, u0, v0, u1, v1, z0, z1, col, opt = {}){
  const t = [Q3(u0,v0,z1), Q3(u1,v0,z1), Q3(u1,v1,z1), Q3(u0,v1,z1)];
  sv('polygon', {points: ptsS([Q3(u1,v0,z0), Q3(u1,v1,z0), Q3(u1,v1,z1), Q3(u1,v0,z1)]), fill: shade(col, .72), stroke: opt.edge || shade(col, .5), 'stroke-width': 1}, g);
  sv('polygon', {points: ptsS([Q3(u0,v1,z0), Q3(u1,v1,z0), Q3(u1,v1,z1), Q3(u0,v1,z1)]), fill: shade(col, .88), stroke: opt.edge || shade(col, .5), 'stroke-width': 1}, g);
  sv('polygon', {points: ptsS(t), fill: shade(col, 1.12), stroke: opt.edge || shade(col, .5), 'stroke-width': 1}, g);
  return t;
}
// 받침대(사치품 공통): 흰 돌 단
const plinth = (g, x, y, w, d, h = 8) => box(g, x + .08, y + .08, x + w - .08, y + d - .08, 0, h, '#e8eef8', {edge: '#b8c4da'});
// 면 위에 글자(평행사변형에 맞춰 기울여 쓰기)
function faceText(g, o, ex, ey, txt, size, col){
  const m = `matrix(${ex[0]} ${ex[1]} ${ey[0]} ${ey[1]} ${o[0]} ${o[1]})`;
  const t = sv('text', {x: .5, y: .72, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 900, fill: col, transform: m, 'font-family': 'inherit'}, g); t.textContent = txt; }
const glow = (g, x, y, r, c = '#fff7c2') => { sv('circle', {cx: x, cy: y, r: r * 2.4, fill: c, opacity: night() ? .35 : .12}, g); sv('circle', {cx: x, cy: y, r: r * 1.3, fill: c, opacity: night() ? .45 : .15}, g); };

const D = {};

// ---------- 꾸미기 ----------
// 쌓기나무 탑: 2×2 바닥에 [높이] 만큼 쌓은 쌓기나무
D.m_cubes = (g, b, c) => {
  const s = .42, H = [[3, 1], [2, 1]], cols = ['#f59e0b', '#60a5fa', '#34d399', '#f472b6'];
  shadow(g, c.x + .5, c.y + .5, .45, .45);
  // 뒤(작은 u+v)에서 앞으로, 아래에서 위로
  const list = []; for(let i = 0; i < 2; i++) for(let j = 0; j < 2; j++) for(let k = 0; k < H[i][j]; k++) list.push([i, j, k]);
  list.sort((a, b) => (a[0]+a[1]) - (b[0]+b[1]) || a[2] - b[2]);
  list.forEach(([i, j, k]) => { const u = c.x + .08 + i*s, v = c.y + .08 + j*s; box(g, u, v, u + s, v + s, k*s*ZPX, (k+1)*s*ZPX, cols[(i*2 + j + k) % 4]); });
};
// 숫자 블록: 1·2·3이 쓰인 큰 블록
D.m_numblock = (g, b, c) => {
  shadow(g, c.x + .5, c.y + .5, .45, .45);
  const s = .4, place = [[.1, .5, 0, '1', '#f87171'], [.5, .5, 0, '2', '#60a5fa'], [.3, .3, s, '3', '#fbbf24']];
  place.sort((a, b) => (a[0]+a[1]) - (b[0]+b[1]) || a[2] - b[2]).forEach(([du, dv, dz, n, col]) => {
    const u = c.x + du, v = c.y + dv, z = dz*ZPX;
    box(g, u, v, u + s, v + s, z, z + s*ZPX, col);
    const o = Q3(u, v + s, z + s*ZPX), ex = [Q3(u + s, v + s, z + s*ZPX)[0] - o[0], Q3(u + s, v + s, z + s*ZPX)[1] - o[1]], ey = [0, s*ZPX];
    faceText(g, o, ex, ey, n, .8, '#ffffff');
  });
};
// 정다면체 등불: 기둥 위에 빛나는 정이십면체
D.m_polylamp = (g, b, c) => {
  const u = c.x + .5, v = c.y + .5; shadow(g, u, v, .25, .25);
  box(g, u - .06, v - .06, u + .06, v + .06, 0, 46, '#7c6f64');
  box(g, u - .14, v - .14, u + .14, v + .14, 46, 50, '#5b524a');
  const r = .24, zc = 50 + r*ZPX*.95, p = Q3(u, v, zc); glow(g, p[0], p[1], 9, night() ? '#fde68a' : '#fff7c2');
  solid(g, ...SOL.ico, u, v, zc, r, night() ? '#fde68a' : '#c7d2fe', {edge: night() ? '#f59e0b' : '#6366f1'});
};
// 분수 파이 가판대: 6조각 중 1조각이 빠진 파이 (5/6)
D.m_pie = (g, b, c) => {
  const u = c.x + .5, v = c.y + .5; shadow(g, u, v, .4, .4);
  box(g, u - .05, v - .05, u + .05, v + .05, 0, 18, '#8b5e3c');
  const disc = (z, r, fill, stroke) => { const a = []; for(let k = 0; k < 36; k++){ const t = k / 36 * Math.PI * 2; a.push(Q3(u + Math.cos(t)*r, v + Math.sin(t)*r, z)); } sv('polygon', {points: ptsS(a), fill, stroke, 'stroke-width': 1}, g); };
  disc(18, .44, '#d6b38a', '#8b5e3c'); disc(21, .42, '#f3e2c4', '#c79b6b');
  // 조각 (가운데에서 6등분, 1조각 비움)
  for(let s = 0; s < 6; s++){ if(s === 1) continue; const a0 = s/6*Math.PI*2, a1 = (s+1)/6*Math.PI*2, a = [Q3(u, v, 26)];
    for(let k = 0; k <= 8; k++){ const t = a0 + (a1 - a0)*k/8; a.push(Q3(u + Math.cos(t)*.38, v + Math.sin(t)*.38, 26)); }
    sv('polygon', {points: ptsS(a), fill: ['#f87171','#fb923c','#facc15','#f87171','#fb923c','#facc15'][s], stroke: '#9a3412', 'stroke-width': .8}, g); }
  const lab = Q3(u, v, 34); svgText(g, lab[0], lab[1] - 10, 11, '5/6');
};
// 각도기 해시계: 반원 각도기 판 + 그림자 막대
D.m_sundial = (g, b, c) => {
  const u = c.x + .5, v = c.y + .6; shadow(g, u, v - .1, .42, .35);
  const ring = (r, z) => { const a = []; for(let k = 0; k <= 30; k++){ const t = Math.PI + k/30*Math.PI; a.push(Q3(u + Math.cos(t)*r, v + Math.sin(t)*r, z)); } return a; };
  const outer = ring(.44, 6), plate = [...outer, Q3(u + .44, v, 6)];
  sv('polygon', {points: ptsS([...ring(.44, 0), ...ring(.44, 6).reverse()]), fill: '#cbd5e1'}, g);
  sv('polygon', {points: ptsS(plate), fill: '#f8fafc', stroke: '#64748b', 'stroke-width': 1.2}, g);
  for(let deg = 0; deg <= 180; deg += 10){ const t = Math.PI + deg/180*Math.PI, r1 = deg % 30 ? .38 : .33;
    const a = Q3(u + Math.cos(t)*r1, v + Math.sin(t)*r1, 6), e = Q3(u + Math.cos(t)*.43, v + Math.sin(t)*.43, 6);
    sv('line', {x1: a[0], y1: a[1], x2: e[0], y2: e[1], stroke: '#334155', 'stroke-width': deg % 30 ? .7 : 1.2}, g); }
  const o = Q3(u, v, 6), tip = Q3(u, v - .02, 30); sv('polygon', {points: ptsS([o, tip, Q3(u - .25, v, 6)]), fill: '#f59e0b', stroke: '#b45309', 'stroke-width': 1}, g);
  const sh = Q3(u - .32, v - .3, 6); sv('line', {x1: o[0], y1: o[1], x2: sh[0], y2: sh[1], stroke: 'rgba(30,41,59,.5)', 'stroke-width': 2.5, 'stroke-linecap': 'round'}, g);
};
// 칠교 정원: 바닥에 깐 칠교 조각 7개 (정사각형을 나눈 모양)
D.m_tangram = (g, b, c) => {
  const x = c.x + .15, y = c.y + .15, s = Math.min(c.w, c.d) - .3, P2 = (a, bb) => [x + a*s, y + bb*s];
  const pieces = [
    [[0,0],[1,0],[.5,.5], '#ef4444'], [[0,0],[.5,.5],[0,1], '#3b82f6'], [[1,0],[1,.5],[.75,.75],[.75,.25], '#22c55e'],
    [[.75,.25],[.75,.75],[.5,.5], '#a855f7'], [[.5,.5],[.75,.75],[.5,1],[.25,.75], '#f59e0b'], [[0,1],[.25,.75],[.5,1], '#ec4899'], [[1,.5],[1,1],[.5,1], '#14b8a6']];
  sv('polygon', {points: ptsS([Q3(c.x+.05, c.y+.05, 0), Q3(c.x+c.w-.05, c.y+.05, 0), Q3(c.x+c.w-.05, c.y+c.d-.05, 0), Q3(c.x+.05, c.y+c.d-.05, 0)]), fill: '#e7dcc4', stroke: '#b9a57d', 'stroke-width': 1.5}, g);
  pieces.forEach(pc => { const col = pc.pop(), shrink = q => { const m = pc.reduce((s, p) => [s[0]+p[0]/pc.length, s[1]+p[1]/pc.length], [0,0]); return [m[0] + (q[0]-m[0])*.9, m[1] + (q[1]-m[1])*.9]; };
    const pts2 = pc.map(shrink).map(q => P2(...q));
    sv('polygon', {points: ptsS(pts2.map(p => Q3(p[0], p[1], 0))), fill: shade(col, .6)}, g);
    sv('polygon', {points: ptsS(pts2.map(p => Q3(p[0], p[1], 4))), fill: col, stroke: shade(col, .6), 'stroke-width': 1}, g); });
};
// 주판 벤치: 등받이가 주판인 긴 의자 (2×1, 돌리면 방향이 바뀌어요)
D.m_abacus = (g, b, c) => {
  const along = c.w >= c.d; // u 방향으로 긴지
  const len = along ? c.w : c.d, L0 = .15, L1 = len - .15;
  const at = (t, side, z) => along ? Q3(c.x + t, c.y + side, z) : Q3(c.x + side, c.y + t, z);
  const bx = (t0, t1, s0, s1, z0, z1, col) => along ? box(g, c.x + t0, c.y + s0, c.x + t1, c.y + s1, z0, z1, col) : box(g, c.x + s0, c.y + t0, c.x + s1, c.y + t1, z0, z1, col);
  shadow(g, along ? c.x + len/2 : c.x + .5, along ? c.y + .5 : c.y + len/2, along ? len*.45 : .35, along ? .35 : len*.45, .16);
  // 등받이 주판 (뒤쪽 side=.25)
  const fr = '#7c4a24'; bx(L0, L0 + .06, .2, .3, 0, 40, fr); bx(L1 - .06, L1, .2, .3, 0, 40, fr);
  bx(L0, L1, .2, .3, 36, 40, fr); bx(L0, L1, .2, .3, 14, 18, fr);
  const beadC = ['#ef4444','#f59e0b','#22c55e','#3b82f6','#a855f7'];
  for(let r = 0; r < 5; r++){ const t = L0 + .15 + r * (L1 - L0 - .3) / 4;
    const a = at(t, .25, 18), e = at(t, .25, 36); sv('line', {x1: a[0], y1: a[1], x2: e[0], y2: e[1], stroke: '#cbd5e1', 'stroke-width': 1.2}, g);
    [21, 25, 33].forEach((z, k) => { if(k === 1 && r % 2) return; const p = at(t, .25, z); sv('ellipse', {cx: p[0], cy: p[1], rx: 4.2, ry: 2.6, fill: beadC[r], stroke: shade(beadC[r], .6), 'stroke-width': .6}, g); }); }
  // 앉는 판
  bx(L0, L1, .3, .75, 10, 14, '#b07443'); bx(L0 + .02, L0 + .1, .65, .73, 0, 10, fr); bx(L1 - .1, L1 - .02, .65, .73, 0, 10, fr);
};

// ---------- 사치품: 수학 조형물 ----------
// 정다면체 5형제: 단 위에 다섯 가지 정다면체
D.lux_mplatonic = (g, b, c) => {
  plinth(g, c.x, c.y, c.w, c.d, 10);
  const spots = [['tet', .22, .22, '#f87171'], ['cube', .22, .78, '#fbbf24'], ['oct', .5, .5, '#34d399'], ['dod', .78, .22, '#60a5fa'], ['ico', .78, .78, '#c084fc']]
    .map(([k, a, bb, col]) => [k, c.x + a*c.w, c.y + bb*c.d, col]).sort((p, q) => (p[1]+p[2]) - (q[1]+q[2]));
  spots.forEach(([k, u, v, col]) => { box(g, u - .24, v - .24, u + .24, v + .24, 10, 24, '#cbd5e1');
    const r = k === 'cube' ? .3 : .38; solid(g, ...SOL[k], u, v, 24 + r*ZPX*(k === 'tet' ? .6 : 1), r, col, {ew: 1.3}); });
};
// 시에르핀스키 피라미드: 정사면체를 4개로 나누기를 3번 (작은 정사면체 64개)
D.lux_msierp = (g, b, c) => {
  plinth(g, c.x, c.y, c.w, c.d, 8);
  const T = [[0,0,0],[1,0,0],[.5,.866,0],[.5,.289,.816]];
  const parts = []; const rec = (o, s, n) => { if(!n){ parts.push([o, s]); return; } T.forEach(t => rec([o[0]+t[0]*s/2, o[1]+t[1]*s/2, o[2]+t[2]*s/2], s/2, n-1)); };
  rec([0,0,0], 1, 3);
  const size = Math.min(c.w, c.d) * .82, ox = c.x + (c.w - size)/2, oy = c.y + (c.d - size*.866)/2;
  const F = [[0,1,2],[0,1,3],[1,2,3],[0,2,3]], cols = ['#a5f3fc','#67e8f9','#c4b5fd','#f0abfc'];
  parts.sort((p, q) => (p[0][0]+p[0][1]+p[0][2]) - (q[0][0]+q[0][1]+q[0][2])).forEach(([o, s], k) => {
    const V = T.map(t => [o[0]+t[0]*s, o[1]+t[1]*s, o[2]+t[2]*s]);
    const W = V.map(([a, bb, z]) => Q3(ox + a*size, oy + bb*size, 8 + z*size*ZPX*1.15));
    F.forEach((f, fi) => { const p = f.map(i => W[i]); const ar = (p[1][0]-p[0][0])*(p[2][1]-p[0][1]) - (p[1][1]-p[0][1])*(p[2][0]-p[0][0]);
      if(fi === 0) return; sv('polygon', {points: ptsS(p), fill: shade(cols[(k + fi) % 4], [1, .95, .8, 1.1][fi]), stroke: '#0e7490', 'stroke-width': .5, opacity: .95}, g); });
  });
  if(night()){ const t = Q3(c.x + c.w/2, c.y + c.d/2, 8 + size*ZPX*.95); glow(g, t[0], t[1], 10, '#a5f3fc'); }
};
// 뫼비우스 띠: 면이 하나뿐인 띠 (색이 한 바퀴 돌면 이어져요)
D.lux_mmobius = (g, b, c) => {
  plinth(g, c.x, c.y, c.w, c.d, 8);
  const cu = c.x + c.w/2, cv = c.y + c.d/2, R = Math.min(c.w, c.d) * .28, Wd = .32, N = 90, M = 4, zc = 8 + 20 + Wd*ZPX*1.6;
  box(g, cu - .08, cv + R - .08, cu + .08, cv + R + .08, 8, zc - 6, '#94a3b8'); // 받침 기둥
  const pt = (t, s) => { const h = t/2; return [cu + (R + s*Math.cos(h))*Math.cos(t), cv + (R + s*Math.cos(h))*Math.sin(t), zc + s*Math.sin(h)*ZPX*1.6]; };
  const quads = [];
  for(let i = 0; i < N; i++) for(let j = 0; j < M; j++){ const t0 = i/N*Math.PI*2, t1 = (i+1)/N*Math.PI*2, s0 = -Wd + 2*Wd*j/M, s1 = -Wd + 2*Wd*(j+1)/M;
    const q = [pt(t0, s0), pt(t1, s0), pt(t1, s1), pt(t0, s1)], dep = q.reduce((a, p) => a + p[0] + p[1] + p[2]/ZPX, 0) / 4;
    quads.push({q, dep, hue: (i/N)*360}); }
  quads.sort((a, bb) => a.dep - bb.dep).forEach(Qd => { const s = Qd.q.map(p => Q3(...p));
    sv('polygon', {points: ptsS(s), fill: `hsl(${Qd.hue.toFixed(0)},75%,62%)`, stroke: `hsl(${Qd.hue.toFixed(0)},70%,45%)`, 'stroke-width': .5}, g); });
};
// 피보나치 해바라기: 씨앗이 황금각(약 137.5°)으로 돌며 박힌 큰 해바라기
D.lux_mfibo = (g, b, c) => {
  plinth(g, c.x, c.y, c.w, c.d, 8);
  const u = c.x + c.w/2, v = c.y + c.d/2, base = Q3(u, v, 8), top = Q3(u, v, 8 + 70), R = 30 * Math.min(c.w, c.d) / 2;
  sv('path', {d: `M${base[0]} ${base[1]} Q${base[0] - 10} ${(base[1] + top[1])/2} ${top[0]} ${top[1]}`, stroke: '#3f7d3a', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round'}, g);
  [[-1, .55], [1, .4]].forEach(([s, k]) => { const y = base[1] - (base[1] - top[1])*k; sv('ellipse', {cx: base[0] + s*14, cy: y, rx: 14, ry: 6, fill: '#4c9a45', transform: `rotate(${s*-25} ${base[0] + s*14} ${y})`}, g); });
  for(let k = 0; k < 21; k++){ const a = k / 21 * Math.PI * 2, px = top[0] + Math.cos(a)*R*1.05, py = top[1] + Math.sin(a)*R*1.05;
    sv('ellipse', {cx: px, cy: py, rx: R*.42, ry: R*.16, fill: k % 2 ? '#facc15' : '#fbbf24', stroke: '#d97706', 'stroke-width': .6, transform: `rotate(${a*180/Math.PI} ${px} ${py})`}, g); }
  sv('circle', {cx: top[0], cy: top[1], r: R*.92, fill: '#5b3a1e'}, g);
  const GA = Math.PI * (3 - Math.sqrt(5)), n = 160;
  for(let i = 1; i <= n; i++){ const r = R*.88*Math.sqrt(i/n), a = i*GA; sv('circle', {cx: top[0] + r*Math.cos(a), cy: top[1] + r*Math.sin(a), r: 1.1 + 1.2*Math.sqrt(i/n), fill: i % 2 ? '#8a5a2b' : '#a16207'}, g); }
};
// 황금 나선 광장: 1, 1, 2, 3, 5, 8 크기 정사각형을 깔고 나선을 그린 바닥
D.lux_mgolden = (g, b, c) => {
  const F = [1, 1, 2, 3, 5, 8], Wr = 13, Hr = 8, k = Math.min((c.w - .3)/Wr, (c.d - .3)/Hr), ox = c.x + (c.w - Wr*k)/2, oy = c.y + (c.d - Hr*k)/2;
  // 피보나치 정사각형 자리(13×8 직사각형 안) [u, v, 한 변]
  const sq = [[0, 0, 8], [8, 0, 5], [10, 5, 3], [8, 6, 2], [8, 5, 1], [9, 5, 1]];
  const cols = ['#fde68a', '#fca5a5', '#a7f3d0', '#bfdbfe', '#ddd6fe', '#fbcfe8'];
  box(g, c.x + .05, c.y + .05, c.x + c.w - .05, c.y + c.d - .05, 0, 5, '#e2e8f0', {edge: '#94a3b8'});
  sq.forEach(([a, bb, s], i) => { const u0 = ox + a*k, v0 = oy + bb*k, u1 = u0 + s*k, v1 = v0 + s*k;
    sv('polygon', {points: ptsS([Q3(u0,v0,5), Q3(u1,v0,5), Q3(u1,v1,5), Q3(u0,v1,5)]), fill: cols[i], stroke: '#92400e', 'stroke-width': 1}, g);
    const m = Q3((u0+u1)/2, (v0+v1)/2, 5); if(s >= 2) svgText(g, m[0], m[1] + 4, 10 + s*1.2, String(s)); });
  // 나선: 정사각형마다 사분원
  const arcs = [[8, 8, 8, Math.PI, 1.5*Math.PI], [8, 5, 5, 1.5*Math.PI, 2*Math.PI], [10, 5, 3, 0, .5*Math.PI], [10, 6, 2, .5*Math.PI, Math.PI], [9, 6, 1, Math.PI, 1.5*Math.PI], [9, 6, 1, 1.5*Math.PI, 2*Math.PI]];
  const path = []; arcs.forEach(([cx, cy, r, a0, a1]) => { for(let t = 0; t <= 12; t++){ const a = a0 + (a1 - a0)*t/12; path.push(Q3(ox + (cx + r*Math.cos(a))*k, oy + (cy + r*Math.sin(a))*k, 6)); } });
  sv('polyline', {points: ptsS(path), fill: 'none', stroke: night() ? '#fde68a' : '#b45309', 'stroke-width': night() ? 3.5 : 2.5, 'stroke-linecap': 'round', opacity: .95}, g);
  if(night()) sv('polyline', {points: ptsS(path), fill: 'none', stroke: '#fde68a', 'stroke-width': 9, opacity: .25}, g);
};

// 분수(噴水) 분수: 물 대신 분수가 솟아나는 분수대 ㅋㅋ
D.lux_mfountain = (g, b, c) => {
  plinth(g, c.x, c.y, c.w, c.d, 6);
  const u = c.x + c.w/2, v = c.y + c.d/2, R = Math.min(c.w, c.d) * .38;
  const ring = (r, z) => { const a = []; for(let k = 0; k < 40; k++){ const t = k/40*Math.PI*2; a.push(Q3(u + Math.cos(t)*r, v + Math.sin(t)*r, z)); } return a; };
  // 둥근 물받이: 바깥 벽 → 물 → 안쪽 테두리
  sv('polygon', {points: ptsS([...ring(R, 6), ...ring(R, 20).reverse()]), fill: '#cbd5e1', stroke: '#94a3b8', 'stroke-width': 1}, g);
  sv('polygon', {points: ptsS(ring(R, 20)), fill: '#e2e8f0', stroke: '#94a3b8', 'stroke-width': 1.2}, g);
  sv('polygon', {points: ptsS(ring(R * .88, 18)), fill: night() ? '#3b82f6' : '#7dd3fc', opacity: .9}, g);
  // 가운데 기둥과 작은 그릇
  box(g, u - .07, v - .07, u + .07, v + .07, 18, 44, '#e2e8f0');
  sv('polygon', {points: ptsS(ring(R * .32, 46)), fill: '#f1f5f9', stroke: '#94a3b8', 'stroke-width': 1}, g);
  const top = Q3(u, v, 50);
  // 솟아오르는 물줄기 + 날아가는 분수
  const FR = [['1','2'],['3','4'],['2','3'],['1','4'],['5','6'],['1','3']], cols = ['#ef4444','#f59e0b','#22c55e','#3b82f6','#a855f7','#ec4899'];
  FR.map(([n, d], k) => [n, d, k, k/FR.length*Math.PI*2 + .3]).sort((p, q) => Math.sin(p[3]) + Math.cos(p[3]) - Math.sin(q[3]) - Math.cos(q[3])).forEach(([n, d, k, t]) => {
    const land = Q3(u + Math.cos(t)*R*.95, v + Math.sin(t)*R*.95, 20);
    const cx = top[0] + (land[0] - top[0])*.55, cy = top[1] - 62;
    sv('path', {d: `M${top[0]} ${top[1]} Q${cx} ${cy} ${land[0]} ${land[1]}`, fill: 'none', stroke: night() ? '#93c5fd' : '#bae6fd', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: .85}, g);
    const sP = .72, px = (1-sP)*(1-sP)*top[0] + 2*(1-sP)*sP*cx + sP*sP*land[0], py = (1-sP)*(1-sP)*top[1] + 2*(1-sP)*sP*cy + sP*sP*land[1];  // 떨어지는 쪽
    const f = sv('g', {transform: `translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${(Math.cos(t)*14).toFixed(0)})`}, g);
    sv('rect', {x: -7, y: -13, width: 14, height: 26, rx: 5, fill: '#fff', opacity: .95, stroke: cols[k], 'stroke-width': 1.5}, f);
    const tn = sv('text', {x: 0, y: -3, 'text-anchor': 'middle', 'font-size': 9.5, 'font-weight': 900, fill: cols[k]}, f); tn.textContent = n;
    sv('line', {x1: -4.5, y1: 0, x2: 4.5, y2: 0, stroke: cols[k], 'stroke-width': 1.5}, f);
    const td = sv('text', {x: 0, y: 10, 'text-anchor': 'middle', 'font-size': 9.5, 'font-weight': 900, fill: cols[k]}, f); td.textContent = d; });
  // 꼭대기에서 막 솟는 1/2
  const f0 = sv('g', {transform: `translate(${top[0]} ${top[1] - 44})`}, g);
  sv('circle', {r: 13, fill: '#fde68a', opacity: night() ? .5 : .3}, f0);
  const a = sv('text', {x: 0, y: -2, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 900, fill: '#b45309'}, f0); a.textContent = '1';
  sv('line', {x1: -6, y1: 1, x2: 6, y2: 1, stroke: '#b45309', 'stroke-width': 2}, f0);
  const bb = sv('text', {x: 0, y: 13, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 900, fill: '#b45309'}, f0); bb.textContent = '2';
};

return D;
})();
