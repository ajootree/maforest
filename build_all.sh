#!/bin/sh
# 3·4·5·6학년을 한 번에 빌드해요: 5학년 → index.html, 나머지 → g3/ g4/ g6/index.html
cd "$(dirname "$0")"
sh build.sh 5 && SKIP_PACK=1 sh build.sh 3 && SKIP_PACK=1 sh build.sh 4 && SKIP_PACK=1 sh build.sh 6
