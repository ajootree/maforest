#!/usr/bin/env node
// Dependency-free, deterministic checks for the shared grade 3–6 math engine.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, 'src', name + '.js'), 'utf8');
const source = ['data', 'grades', 'math', 'work'].map(read).join('\n');
const game = read('game');
const invalid = /undefined|NaN|Infinity/;
const rows = [];
function plain(s) {
  return s.replace(/<svg[\s\S]*?<\/svg>/g, '')
    .replace(/<span class="mx">(\d+)<span class="fr"><i>([^<]+)<\/i><i>([^<]+)<\/i><\/span><\/span>/g, '($1+(($2)/($3)))')
    .replace(/<span class="fr"><i>([^<]+)<\/i><i>([^<]+)<\/i><\/span>/g, '(($1)/($2))')
    .replace(/<[^>]*>/g, ' ').replace(/,/g, '').trim();
}
function number(s) {
  s = s.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').trim();
  if (!s || !/^[\d\s.()+*/-]+$/.test(s)) return null;
  try { const n = Function('return (' + s + ')')(); return Number.isFinite(n) ? n : null; } catch { return null; }
}
function close(a, b, message) {
  assert(Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b)), message + ` (${a} ≠ ${b})`);
}
function quantity(s) {
  const units = {km: 1e6, cm: 10, mm: 1, m: 1000, kg: 1000, g: 1, mL: 1, L: 1000, 시간: 60, 분: 1};
  s = plain(s); let value = 0, found = false;
  while (s) {
    const m = s.match(/^(\d+(?:\.\d+)?)\s*(km|cm|mm|mL|kg|시간|분|m|g|L)\s*/);
    if (!m) return null;
    value += +m[1] * units[m[2]]; s = s.slice(m[0].length); found = true;
  }
  return found ? value : null;
}
for (const grade of [3, 4, 5, 6]) {
  let seed = 218723 + grade;
  const rng = Object.assign(Object.create(Math), {random() { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 2 ** 32; }});
  const warnings = [];
  const c = vm.createContext({GRADE_N: grade, Math: rng, console: {warn: (...x) => warnings.push(x)}});
  vm.runInContext(source + '\nthis.api = {MATH,WORK,TOPICS,WORD_TOPICS,LEVEL,GRADE};', c);
  const {MATH: M, WORK: W, TOPICS: T, WORD_TOPICS: WT, LEVEL: L, GRADE: G} = c.api;
  assert.equal(G.save, grade === 5 ? 'maforest_v1' : 'maforest_g' + grade);
  const topics = new Map(Object.values(T).flat().map(t => [t.id, t]));
  const row = {grade, topics: topics.size, core: new Set(Object.values(T).flat().filter(t => t.w > 0 && L.now.includes(t.s)).map(t => t.id)).size,
    weighted: 0, questions: 0, arithmetic: 0, word: 0, ox: 0, scaffolds: 0, guideSteps: 0, guides: 0};
  const visited = new Set(), active = new Set();
  function visit(id) {
    assert(topics.has(id) && M.G[id], `g${grade}: missing prerequisite ${id}`);
    assert(!active.has(id), `g${grade}: prerequisite cycle at ${id}`);
    if (visited.has(id)) return;
    active.add(id); for (const pre of topics.get(id).pre || []) visit(pre);
    active.delete(id); visited.add(id);
  }
  for (const id of topics.keys()) visit(id);
  for (const [z, list] of Object.entries(T)) {
    const counts = {};
    for (let i = 0; i < 10000; i++) {
      const q = M.quiz(+z); assert(q.tid, `g${grade} zone${z}: fallback`);
      counts[q.tid] = (counts[q.tid] || 0) + 1; row.weighted++;
    }
    const pool = list.filter(t => t.w > 0), now = pool.filter(t => L.now.includes(t.s)), rev = pool.filter(t => !L.now.includes(t.s));
    for (const t of pool) {
      const core = L.now.includes(t.s), group = core ? now : rev;
      const share = now.length && rev.length ? (core ? 1 - L.review : L.review) : 1;
      const expected = share * t.w / group.reduce((n, t) => n + t.w, 0);
      const actual = (counts[t.id] || 0) / 10000;
      assert(Math.abs(actual - expected) < .008 + 6 * Math.sqrt(expected * (1 - expected) / 10000), `g${grade} ${t.id}: weight ${actual} vs ${expected}`);
    }
    for (const t of list.filter(t => !t.w)) assert(!counts[t.id], `g${grade} ${t.id}: zero weight selected`);
  }
  const branches = {decimalCompare: 0, lengthAdd: 0, forwardMM: 0, reverseMM: 0, turns: new Set()};
  function checkQuestion(q, id) {
    assert(!invalid.test(JSON.stringify(q)), `g${grade} ${id}: invalid numbers`);
    assert(q.o.length >= 2 && q.a >= 0 && q.a < q.o.length);
    assert.equal(new Set(q.o).size, q.o.length, `${id}: duplicate option strings`);
    if (q.wk) { const h = W.show(q.wk); assert(h && !invalid.test(h), `${id}: missing/invalid worked explanation`); }
    const expr = plain(q.q).match(/^([\d\s.()+−×÷*/-]+)\s*=\s*\?$/);
    if (expr) {
      const expected = number(expr[1]), answer = number(plain(q.o[q.a]));
      if (expected !== null && answer !== null) { close(answer, expected, `${id}: arithmetic answer`); row.arithmetic++; }
    }
    if (['unit', 'unitlen', 'unitvw', 'time'].includes(id)) {
      const values = q.o.map(quantity);
      if (values.every(n => n !== null)) assert.equal(new Set(values).size, values.length, `${id}: equivalent quantities ${JSON.stringify(q)}`);
    }
    if (id === 'dec3' && q.q.includes('중 더 큰 수')) { branches.decimalCompare++; assert.equal(q.o.length, 2); }
    if (id === 'unitlen' && q.wk?.[1]?.m === 10 && q.wk[1].add) branches.lengthAdd++;
    if (id === 'unit' && q.wk?.[1]?.rev && q.wk[1].u === 'mm') branches.reverseMM++;
    if (id === 'unit' && q.wk?.[1] && !q.wk[1].rev && q.wk[1].u === 'mm') branches.forwardMM++;
    const tri = q.q.match(/길이가 같은 두 변이 (\d+) cm, 나머지 한 변이 (\d+)/);
    if (tri) assert(2 * +tri[1] > +tri[2], 'degenerate isosceles triangle');
    const congruent = q.q.match(/변 ㄱㄴ이 (\d+) cm, 변 ㄴㄷ이 (\d+) cm, 변 ㄷㄱ이 (\d+)/);
    if (congruent) { const sides = congruent.slice(1).map(Number).sort((a,b) => a-b); assert(sides[0] + sides[1] > sides[2]); }
    if (id === 'move') {
      const m = q.q.match(/(\d+)°씩 (\d+)번/);
      if (m) {
        const product = +m[1] * +m[2], expected = product % 360; branches.turns.add(+m[1]);
        assert.equal(number(plain(q.o[q.a]).replace('°', '')), expected);
        assert(q.exp.includes(`${product} − ${product - expected} = ${expected}`));
      }
    }
    if (id === 'cuboid' && q.q.includes('몇 쌍')) assert(q.o.every(o => o.endsWith('쌍')));
  }
  for (const id of topics.keys()) {
    let generated = 0;
    for (let i = 0; i < 1000; i++) { const q = M.G[id](); if (q) { checkQuestion(q, id); generated++; row.questions++; } }
    assert(generated > 0, `${id}: unreachable generator`);
    if (!W.has(id)) continue;
    row.guides += !!W.G[id];
    for (let i = 0; i < 100; i++) {
      const q = W.scaffold(id); assert(q && !invalid.test(JSON.stringify(q)), `${id}: scaffold`); row.scaffolds++;
      if (q.input) {
        assert(Number.isFinite(Number(q.ans)), `${id}: nonnumeric scaffold answer`);
        for (const o of q.o) if (/^[\d,.]+$/.test(o)) assert(Number.isFinite(Number(o.replace(/,/g, ''))), `${id}: malformed numeric option ${o}`);
      }
      const gd = W.guide(id); if (!gd) continue;
      for (const st of gd.steps) {
        assert(!invalid.test(JSON.stringify(st)) && Number.isFinite(Number(st.v)), `${id}: invalid guide`);
        assert(/class="[^"]*(?:bxq|vc-q)/.test(st.html), `${id}: missing active blank`);
        assert((st.html.match(/class="bxq"/g) || []).length <= 1, `${id}: repeated active blank`);
        row.guideSteps++;
      }
    }
  }
  for (const t of WT) for (let i = 0; i < 1000; i++) {
    const q = M.W[t.id](); if (!q) continue; row.word++;
    assert(!invalid.test(JSON.stringify(q)), `${t.id}: invalid word problem`);
    assert(Number.isSafeInteger(q.ans.n) && Number.isSafeInteger(q.ans.d) && q.ans.d > 0);
    assert(M.check(`${q.ans.n}/${q.ans.d}`, q).ok, `${t.id}: exact answer rejected`);
    assert(!M.check(`${q.ans.n + q.ans.d}/${q.ans.d}`, q).ok, `${t.id}: wrong answer accepted`);
    if (q.wk) assert(W.show(q.wk) && !invalid.test(W.show(q.wk)));
  }
  for (let z = 1; z <= 4; z++) for (let i = 0; i < 5000; i++) {
    const q = M.ox(z); row.ox++;
    assert(!invalid.test(JSON.stringify(q)));
    const text = plain(q.q), expr = text.match(/^([\d\s.()+−×÷*/-]+)\s*=\s*([\d\s.()+−×÷*/-]+)$/);
    if (expr) { const a = number(expr[1]), b = number(expr[2]); if (a !== null && b !== null) assert.equal(q.truth, Math.abs(a-b) < 1e-10, q.q); }
    const ratio = text.match(/^(\d+) : (\d+) = (\d+) : (\d+)$/);
    if (ratio) assert.equal(q.truth, +ratio[1] * +ratio[4] === +ratio[2] * +ratio[3], q.q);
    const vol = text.match(/가로 (\d+) cm, 세로 (\d+) cm, 높이 (\d+) cm인 직육면체의 부피는 (\d+) cm³/);
    if (vol) assert.equal(q.truth, +vol[1] * +vol[2] * +vol[3] === +vol[4], q.q);
  }
  // Explicit regressions, including types used only as zero-weight prerequisites.
  for (const [id, key] of [['dec3', 'decimalCompare'], ['unitlen', 'lengthAdd'], ['unit', 'forwardMM'], ['unit', 'reverseMM']]) {
    for (let i = 0; i < 3000; i++) { const q = M.G[id](); if(q) checkQuestion(q, id); }
    assert(branches[key] > 0, `${id}: missing branch ${key}`);
  }
  for (const [n, d] of [[1,4],[3,4],[1,20],[1,25],[3,50]]) {
    const parts = W.T.fracdec.parts({n,d}); assert(Number.isInteger(parts[0].v) && Number.isInteger(parts[1].v));
    close(parts[1].v / (d * parts[0].v), n/d, 'fraction-to-decimal scaling');
  }
  assert.equal(W.T.fracdec.parts({n:1,d:4})[0].v, 25);
  assert.equal(W.T.ratio.parts({N:20,M:11})[1].v, 55);
  assert.equal(W.G.ratio({N:20,M:11})[1].v, 55);
  assert(M.check('55', {ans:M.F(55)}).ok);
  assert(M.check('2과 1/3', {ans:M.F(7,3)}).ok);
  assert(M.check('0.75', {ans:M.F(3,4)}).ok);
  for(const bad of ['', '1/0', '1..2', 'abc']) assert(!M.check(bad, {ans:M.F(1)}).ok);
  const quizSource = game.slice(game.indexOf('const TEST_EASY'), game.indexOf('const STREAK_GOLD'));
  const playMode = enabled => vm.runInContext('this.play = (() => {' + quizSource.replace(/const TEST_EASY = (?:true|false);/, 'const TEST_EASY = ' + enabled + ';') + '\nreturn {shuffledQ,nextOX,TEST_EASY};})();', c);
  playMode(false);
  const positions = [0,0,0,0];
  for(let i=0;i<20000;i++) { const q=c.play.shuffledQ({q:'test',o:['wrong0','right','wrong2','wrong3'],a:1}); assert.equal(q.o[q.a],'right'); positions[q.a]++; }
  for(const n of positions) assert(Math.abs(n/20000-.25)<.02, 'biased answer positions');
  const oxAnswers = new Set(); for(let i=0;i<100;i++) oxAnswers.add(c.play.nextOX(1).a); assert.equal(oxAnswers.size,2);
  playMode(true);
  assert.equal(c.play.shuffledQ({o:['wrong','right','other'],a:1}).a,0);
  assert.equal(c.play.shuffledQ({o:['wrong','right','other'],a:1}).o[0],'right');
  assert.equal(c.play.nextOX(1).a,0);
  playMode(false);
  vm.runInContext('let session; const S = {name:"test",quiz:{1:0,2:0,3:0,4:0},achs:{},stats:{comeback:0,topic:{},tTry:{},days:{}}};\n' + game.slice(game.indexOf('function ladderTry'), game.indexOf('function askZone')) + '\nthis.lad = {set:s=>session=s,get:()=>session,try:ladderTry,stats:S.stats};', c);
  const id = grade===3?'add3':grade===4?'mul':grade===5?'fadd':'fdiv2';
  const fresh = () => ({zone:1,drill:null,mode:'',path:[],fails:{}});
  c.lad.set(fresh()); c.lad.try(id,false); assert.equal(c.lad.get().drill,id); c.lad.try(id,true); assert.equal(c.lad.get().drill,id); c.lad.try(id,true); assert.equal(c.lad.get().drill,null);
  c.lad.set(fresh()); c.lad.try(id,false); c.lad.try(id,false); assert.equal(c.lad.get().drill,'S:'+id);
  c.lad.try('S:'+id,false); c.lad.try('S:'+id,false); assert.equal(c.lad.get().drill,'G:'+id);
  // Exact collision cases that random sampling may miss.
  if (grade === 6) {
    const saved = rng.random;
    for (const [zone, sequence] of [[3,[.99,.5,.5,.5,.9]],[4,[.99,0,0,0,.9]]]) {
      rng.random = () => sequence.shift() ?? .5; assert.equal(M.ox(zone).truth,true);
    }
    for (const [gen, sequence] of [[M.G.ratio,[.5,0,.55]],[M.W.w_ratio,[0,0,.55]]]) {
      rng.random = () => sequence.shift() ?? .5;
      const q = gen(); assert(q); if(q.ans) assert(M.check('55',q).ok); else assert.equal(q.o[q.a],'55%');
    }
    rng.random = saved;
  }
  // After a guide, one correct scaffold and original question restore the normal pool.
  c.lad.get().drill='S:'+id; c.lad.get().mode='scaf'; c.lad.try('S:'+id,true); assert.equal(c.lad.get().drill,id); c.lad.try(id,true); assert.equal(c.lad.get().drill,null); assert.equal(c.lad.stats.comeback,1);
  const pre = M.topic(id).pre || [];
  if(pre.length){
    const s=fresh(); s.drill='S:'+id; s.mode='scaf'; s.path=[id]; s.guided={[id]:1}; c.lad.set(s);
    c.lad.try('S:'+id,false); c.lad.try('S:'+id,false); assert(pre.includes(s.drill)); assert.equal(s.mode,'down');
    c.lad.try(s.drill,true); assert.equal(s.drill,'S:'+id); c.lad.try(s.drill,true); assert.equal(s.drill,id); c.lad.try(id,true); assert.equal(s.drill,null);
  }
  vm.runInContext(game.slice(game.indexOf('const today ='), game.indexOf('function explain')) + '\n' + read('dash').slice(0, read('dash').indexOf('const pct')) + '\nconst ACHS = []; this.records = {logTry,logZoneTry,dashData,S};', c);
  const records = c.records;
  records.logTry('divbase', 2); records.S.stats.topic.divbase = 1; records.S.quiz[2]++;
  let dash = records.dashData(); assert.equal(dash.zones[0].c,0); assert.equal(dash.zones[1].c,1); assert.equal(dash.zones[1].n,1); assert.equal(dash.zones[1].acc,1);
  records.logTry('S:divbase',2); dash=records.dashData(); assert.equal(dash.zones[1].n,2); assert.equal(dash.zones[1].acc,.5);
  records.logZoneTry(2); records.S.quiz[2]++; dash=records.dashData(); assert.equal(dash.zones[1].c,2); assert.equal(dash.zones[1].n,3); close(dash.zones[1].acc,2/3,'guide completion zone stats');
  assert.equal(records.S.stats.tTry.divbase,1);
  records.logTry('divbase',1); dash=records.dashData(); assert.equal(dash.zones[0].n,1,'new cross-zone attempts must not enter legacy estimates');
  delete records.S.stats.zTry; dash=records.dashData(); assert(dash.zones.every(z=>z.acc===null||z.acc<=1), 'legacy save accuracy');
  assert.equal(warnings.length, 0, JSON.stringify(warnings.slice(0,2)));
  rows.push(row);
}
console.table(rows);
console.log('PASS: grades 3–6 generation, arithmetic, grading, units, geometry, weights, prerequisites, blanks, OX and retry ladder');
