# assets/bgm/*.ogg(배경음악)를 src/bgm.js(BGM_DATA)로 묶습니다. build.sh가 자동으로 불러요.
# 파일 크기를 줄이려고 태블릿 스피커에 맞게 모노 24kbps opus로 다시 압축해요(ffmpeg가 없으면 원본 그대로).
import base64, glob, os, json, shutil, subprocess
root = os.path.join(os.path.dirname(__file__), '..')
cache = os.path.join(root, 'assets', 'web'); os.makedirs(cache, exist_ok=True)
ff = shutil.which('ffmpeg')
data = {}
for f in sorted(glob.glob(os.path.join(root, 'assets', 'bgm', '*.ogg'))):
    name = os.path.splitext(os.path.basename(f))[0]
    src = f
    if ff:
        out = os.path.join(cache, 'bgm_' + name + '.m24c.ogg')
        if not os.path.exists(out) or os.path.getmtime(out) < os.path.getmtime(f):
            subprocess.run([ff, '-y', '-v', 'error', '-i', f, '-ac', '1', '-c:a', 'libopus', '-b:a', '24k', '-vbr', 'constrained', '-application', 'audio', out], check=True)
        src = out
    data[name] = 'data:audio/ogg;base64,' + base64.b64encode(open(src, 'rb').read()).decode()
with open(os.path.join(root, 'src', 'bgm.js'), 'w') as fo:
    fo.write('// tools/pack_bgm.py가 만든 파일 (직접 고치지 마세요)\nconst BGM_DATA = ' + json.dumps(data) + ';\n')
print(f'bgm: {len(data)}곡, {sum(len(v) for v in data.values())//1024} KB')
