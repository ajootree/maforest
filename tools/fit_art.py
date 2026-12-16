# 건물 그림이 차지하는 칸(바닥 마름모)보다 앞·옆으로 삐져나오지 않게 크기와 바닥 위치를 계산해
# src/game.js 의 ART_FIT 표를 새로 씁니다. 높이 솟는 부분(위쪽)은 상관없어요.
# 쓰는 법: ./build.sh 한 뒤 → python3 tools/fit_art.py → 다시 ./build.sh
# (ART_FIT을 비운 상태에서 재야 정확해요: 스크립트가 알아서 비우고 다시 빌드합니다)
import asyncio, json, base64, io, os, re, subprocess
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
GAME = os.path.join(ROOT, 'src', 'game.js')

def set_fit(table):
    s = open(GAME, encoding='utf-8').read()
    s = re.sub(r"const ART_FIT = \{[^\n]*\};", "const ART_FIT = {" + table + "};", s, count=1)
    open(GAME, 'w', encoding='utf-8').write(s)

async def dump():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page()
        await pg.goto('file://' + os.path.join(ROOT, 'index.html')); await pg.wait_for_timeout(800)
        r = await pg.evaluate("""()=>{ const out=[], ns='http://www.w3.org/2000/svg';
          ITEMS.forEach(it=>{ const g=document.createElementNS(ns,'g'), b={id:it.id,x:10,y:10,rot:0,uid:-1};
            try{ drawBody(g,b,'all'); }catch(e){ return; }
            const im=g.querySelector('image'); if(!im || it.bed) return; const [w,d]=fp(b);
            out.push({id:it.id, foot:[P(10,10),P(10+w,10),P(10+w,10+d),P(10,10+d)], x:+im.getAttribute('x'), y:+im.getAttribute('y'),
              W:+im.getAttribute('width'), H:+im.getAttribute('height'), flip:im.hasAttribute('transform'), href:im.getAttribute('href')}); });
          return out; }""")
        await b.close(); return r

def fit(r):
    if not r['href'].startswith('data:'): return None
    im = Image.open(io.BytesIO(base64.b64decode(r['href'].split(',', 1)[1]))).convert('RGBA')
    ys, xs = np.nonzero(np.array(im)[:, :, 3] > 60)
    u = (xs + .5) / im.width - .5
    if r['flip']: u = -u
    vv = (ys + .5) / im.height - 1; vb = vv.max(); vv = vv - vb      # 보이는 그림 맨 아래 기준
    f = np.array(r['foot']); L, R = f[:, 0].min(), f[:, 0].max()
    left, right, front = f[f[:, 0].argmin()], f[f[:, 0].argmax()], f[f[:, 1].argmax()]
    cx = f[:, 0].mean(); cy = f[:, 1].mean(); fy = front[1]
    def lower(x):
        x = np.clip(x, L, R)
        return np.where(x <= front[0], left[1] + (x - left[0]) / max(1e-6, front[0] - left[0]) * (front[1] - left[1]),
                        front[1] + (x - front[0]) / max(1e-6, right[0] - front[0]) * (right[1] - front[1]))
    def nv(s, by):
        wx = cx + u * r['W'] * s; wy = by + vv * r['H'] * s
        return ((wy > lower(wx) + 1.5) | (((wx < L - 1.5) | (wx > R + 1.5)) & (wy > cy))).sum()
    tol = len(u) * .002
    if nv(1, r['y'] + r['H'] * (1 + vb)) <= tol: return None
    cand = []
    for fr in np.linspace(.5, .95, 10):
        by = cy + (fy - cy) * fr; lo, hi = .05, 1.0
        if nv(hi, by) <= tol: lo = hi
        else:
            for _ in range(22):
                m = (lo + hi) / 2
                if nv(m, by) <= tol: lo = m
                else: hi = m
        cand.append((lo, float(fr)))
    mx = max(c[0] for c in cand)
    s, fr = max([c for c in cand if c[0] >= mx * .97], key=lambda c: c[1])
    return [round(s, 3), round(fr, 3), round(float(vb), 4)]

set_fit('')
subprocess.run(['./build.sh'], cwd=ROOT, check=True, stdout=subprocess.DEVNULL)
res = {}
for r in asyncio.run(dump()):
    v = fit(r)
    if v: res[r['id']] = v; print(r['id'], v)
set_fit(",".join(f"{k}:[{v[0]},{v[1]},{v[2]}]" for k, v in res.items()))
subprocess.run(['./build.sh'], cwd=ROOT, check=True, stdout=subprocess.DEVNULL)
print('ART_FIT 갱신 완료:', len(res), '개')
