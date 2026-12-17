#!/bin/sh
# src 폴더의 조각을 합쳐 index.html 하나로 만듭니다
cd "$(dirname "$0")"
GR=${1:-5}
if [ "$GR" = "5" ]; then OUT=index.html; else mkdir -p "g$GR"; OUT="g$GR/index.html"; fi
[ -n "$SKIP_PACK" ] || python3 tools/pack_art.py || echo "const ART_DATA={};" > src/art.js
[ -n "$SKIP_PACK" ] || python3 tools/pack_bgm.py || echo "const BGM_DATA={};" > src/bgm.js
{
echo '<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8">'
echo '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">'
if [ "$GR" = "5" ]; then echo '<title>모여봐요 수학의숲</title><style>'; else echo "<title>모여봐요 수학의숲 ${GR}학년</title><style>"; fi
cat src/style.css src/theme.css src/frost.css src/math.css
echo '</style></head><body class="th-frost">'
cat src/body.html
echo '<script>'
echo "const GRADE_N = $GR;"
cat src/data.js
cat src/grades.js
cat src/math.js
cat src/work.js
cat src/mdeco.js
cat src/dash.js
cat src/stepview.js
cat src/art.js
cat src/bgm.js
cat src/forest-account.js
cat src/game.js
echo '</script></body></html>'
} > "$OUT"
echo "built $OUT ($(wc -c < "$OUT") bytes)"
