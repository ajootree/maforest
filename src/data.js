// =====================================================================
//  모여봐요 수학의숲 — 게임 데이터
//  ※ 선생님이 직접 고치기 쉬운 부분은 이 파일(데이터)에 모아 두었습니다.
//  ※ 문제는 src/math.js가 숫자를 바꿔 가며 자동으로 만들어요.
//    어떤 주제가 얼마나 자주 나올지는 아래 TOPICS·WORD_TOPICS의 w(비중)로 정해요.
//    w를 0으로 바꾸면 그 주제는 나오지 않아요.
// =====================================================================

// ---------- 자원 ----------
const RES = {
  num:{n:'수 조각',e:'🔢',sell:5},      bead:{n:'셈 구슬',e:'🧮',sell:25},
  frac:{n:'분수 조각',e:'🍰',sell:5},   potion:{n:'성장 물약',e:'🧪',sell:25},
  shape:{n:'도형 조각',e:'🔷',sell:5},  block:{n:'직육면체 블록',e:'🧊',sell:25},
  card:{n:'규칙 카드',e:'🃏',sell:5},   cloth:{n:'무늬 천',e:'🧶',sell:32},
  seed:{n:'배추 씨앗',e:'🌱',sell:0,buy:10}, veg:{n:'채소(아무거나)',e:'🥬',sell:0,virtual:true},
  v_spinach:{n:'시금치',e:'🥬',sell:10}, v_cabbage:{n:'배추',e:'🥬',sell:20}, v_carrot:{n:'당근',e:'🥕',sell:20},
  v_garlic:{n:'마늘',e:'🧄',sell:18}, v_radish:{n:'무',e:'🥬',sell:22}, v_berry:{n:'딸기',e:'🍓',sell:25},
  seed_spinach:{n:'시금치 씨앗',e:'🥗',sell:0,buy:6}, seed_carrot:{n:'당근 씨앗',e:'🥕',sell:0,buy:12},
  seed_radish:{n:'무 씨앗',e:'🫛',sell:0,buy:25}, seed_garlic:{n:'마늘 씨앗',e:'🧄',sell:0,buy:20}, seed_berry:{n:'딸기 모종',e:'🍓',sell:0,buy:40},
  pinecone:{n:'솔방울',e:'🌰',sell:5}
};
const RAW = ['num','frac','shape','card'];

// ---------- 온실 작물 · 화단 꽃 ----------
// speed: 자라는 빠르기(배추=1), out/n: 수확하면 얻는 채소와 개수, day: 낮 배수(기본 2), nightOK: 밤에도 낮만큼
const CROPS = [
  {id:'spinach', out:'v_spinach', name:'시금치', seed:'seed_spinach', speed:1.6, n:1, desc:'빨리 자라요. 추위에 강한 채소'},
  {id:'cabbage', out:'v_cabbage', name:'배추',   seed:'seed',         speed:1,   n:1, desc:'겨울 김장의 주인공'},
  {id:'carrot', out:'v_carrot',  name:'당근',   seed:'seed_carrot',  speed:.9,  n:1, day:3, desc:'햇빛을 좋아해서 낮에 3배 빨리 자라요'},
  {id:'garlic', out:'v_garlic',  name:'마늘',   seed:'seed_garlic',  speed:.7,  n:2, nightOK:true, desc:'추위에 강해서 밤에도 낮만큼 자라요'},
  {id:'radish', out:'v_radish',  name:'무',     seed:'seed_radish',  speed:.55, n:2, desc:'오래 걸리지만 한 번에 2개'},
  {id:'berry', out:'v_berry',   name:'딸기',   seed:'seed_berry',   speed:.45, n:3, unlockQ:'q_cabin', desc:'가장 오래 걸리지만 한 번에 3개'}
];
const FLOWERS = [
  {id:'camellia', name:'동백',     petal:'#d6334a', core:'#f7d046', leaf:'#2f6b3f'},
  {id:'narcissus',name:'수선화',   petal:'#f9e04b', core:'#f59e0b', leaf:'#5a8f4e'},
  {id:'pansy',    name:'팬지',     petal:'#8b5cf6', core:'#facc15', leaf:'#4f7a4a'},
  {id:'cyclamen', name:'시클라멘', petal:'#f472b6', core:'#fbcfe8', leaf:'#3f6b47'},
  {id:'kale',     name:'꽃양배추', petal:'#f3e8ff', core:'#a855f7', leaf:'#6b8f7a', rosette:true},
  {id:'poinsettia',name:'포인세티아',petal:'#e11d48', core:'#facc15', leaf:'#2f6b3f', star:true},
  {id:'mix',      name:'섞어 심기'}
];

// ---------- 탐험 구역 (영역별) ----------
// 수와 연산은 비중이 커서 두 구역(자연수 / 분수·소수)으로 나눴어요.
const ZONES = {
  1:{name:'셈 언덕',e:'🔢',unit:'수와 연산 · 자연수',res:'num',pad:1,col:'#7c6fd6',bg:'linear-gradient(160deg,#0b1030,#2b2a6b 60%,#5b4a9b)',desc:'숫자가 별처럼 박힌 언덕이에요. 자연수 계산 문제를 풀면 🔢수 조각을 모아요.',tip:'수 조각은 두 발전 시설에 모두 들어가는 중요한 연료예요.'},
  2:{name:'분수 숲',e:'🍰',unit:'수와 연산 · 분수와 소수',res:'frac',pad:1,col:'#7BA876',bg:'linear-gradient(160deg,#1c2b24,#34523f 60%,#6b8a5e)',desc:'나무마다 케이크 조각이 열린 숲이에요. 분수·소수 문제를 풀면 🍰분수 조각을 모아요.',tip:'분수 조각으로 성장 물약을 만들면 채소를 바로 키울 수 있어요.'},
  3:{name:'도형 호수',e:'🔷',unit:'도형과 측정',res:'shape',pad:0,col:'#3fb3b3',bg:'linear-gradient(160deg,#0f2f3a,#1f6b70 60%,#5fb3b3)',desc:'얼음이 여러 도형 모양으로 언 호수예요. 도형·측정 문제를 풀면 🔷도형 조각을 모아요.',tip:'도형 조각을 얼려 직육면체 블록을 만들 수 있어요.'},
  4:{name:'규칙 봉우리',e:'🃏',unit:'변화와 관계 · 자료와 가능성',res:'card',pad:1,col:'#93a8d8',bg:'linear-gradient(160deg,#1e2a4a,#4a5f8f 60%,#b8c6e6)',desc:'구름 무늬가 규칙적으로 흐르는 봉우리예요. 규칙·자료 문제를 풀면 🃏규칙 카드를 모아요.',tip:'규칙 카드로 짠 무늬 천은 풍차 날개가 돼요.'}
};

// ---------- 구역 퀴즈 주제와 비중 ----------
// g: 어느 학년 내용인지(문제 위에 작게 보여요), w: 같은 묶음(본 문항끼리, 복습 문항끼리) 안에서의 비중
//    본 문항 w는 '중요도'로 정했어요: 뒤에 이어지는 개념이 많을수록(약수와 배수 → 약분·통분 → 분수 계산 → 6학년 분수 나눗셈·비율) 크게,
//    뒤로 이어지는 것이 적은 단원(수의 범위와 어림, 넓이의 단위)은 작게.
// s: 학년-학기(LEVEL.now와 같으면 본 문항), pre: 이 주제를 틀렸을 때 내려가서 다질 주제
// ---------- 출제 수준 ----------
// now: 이 게임의 본 문항 학기(여러 개 가능). 주제의 s가 now에 있으면 '본 문항', 없으면 '복습 문항'이에요.
//      2학기만 내고 싶으면 now:['5-2']
// review: 잘 풀고 있을 때 복습 문항이 섞이는 비율(0.05 = 20문제에 1문제 꼴). 0이면 안 나와요.
// 틀리면 먼저 같은 유형의 '단계 문제'(세로셈·계산 과정에서 한 칸 채우기, work.js)로 과정을 짚고,
// 그것도 틀리면 pre(먼저 알아야 할 주제)로 한 단계씩 내려가 기초를 다져요.
// 맞히면 다시 원래 주제로 올라와요(셈 언덕·분수 숲·도형 호수·규칙 봉우리 퀴즈).
// 연습장: ZONES의 pad:1이면 그 구역 퀴즈에서 ✏️ 연습장이 펼쳐진 채로 시작해요(학생이 바꾸면 그대로 기억).
const LEVEL = {now:['5-1','5-2'], review:0.05, chalPad:1};

// ---------- 분수에 쓰는 분모 ----------
// 7, 11, 13 같은 큰 소수(素數)는 빼고 교과서에 자주 나오는 수만 써요. 통분 문제는 아래 짝 중에서 돌아가며 나와요.
const DENS = [2, 3, 4, 5, 6, 8, 10, 12, 15, 16];
const DEN_PAIRS = [[2, 3], [2, 5], [3, 4], [4, 5], [4, 6], [5, 6], [6, 8], [4, 10], [6, 10], [8, 12], [10, 15], [12, 16]];
const cop = d => { const c = []; for(let i = 1; i < d; i++){ let x = i, y = d; while(y){ [x, y] = [y, x % y]; } if(x === 1) c.push(i); } return c[Math.floor(Math.random() * c.length)]; }; // 분모와 서로소인 분자
const denPick = () => { const pr = DEN_PAIRS[Math.floor(Math.random() * DEN_PAIRS.length)]; return Math.random() < .5 ? pr.slice() : [pr[1], pr[0]]; };

const TOPICS = {
 1:[
  {id:'place',   n:'큰 수',              g:'4학년',   w:1.5, s:'4-1'},
  {id:'mul',     n:'곱셈',               g:'3~4학년', w:2.2, s:'3~4'},
  {id:'div',     n:'나눗셈',             g:'3~4학년', w:2.3, s:'3~4', pre:['mul']},
  {id:'mixed',   n:'자연수의 혼합 계산', g:'5학년 1학기', w:3, s:'5-1', pre:['mul','div']},
  {id:'factor',  n:'약수와 배수',        g:'5학년 1학기', w:3, s:'5-1', pre:['mul','div']},
  {id:'gcdlcm',  n:'최대공약수·최소공배수', g:'5학년 1학기', w:3, s:'5-1', pre:['factor']},
  {id:'range',   n:'수의 범위',          g:'5학년 2학기', w:1, s:'5-2', pre:['place']},
  {id:'round',   n:'올림·버림·반올림',   g:'5학년 2학기', w:1.2, s:'5-2', pre:['place']}
 ],
 2:[
  {id:'fracpic', n:'분수 알기',          g:'3학년',   w:2, s:'3'},
  {id:'mixconv', n:'대분수와 가분수',    g:'3~4학년', w:2, s:'3-2', pre:['fracpic']},
  {id:'fsame',   n:'분모가 같은 분수의 덧셈과 뺄셈', g:'4학년', w:1.5, s:'4-2', pre:['mixconv']},
  {id:'reduce',  n:'약분',               g:'5학년 1학기', w:2, s:'5-1', pre:['fracpic']},
  {id:'common',  n:'통분과 크기 비교',   g:'5학년 1학기', w:2, s:'5-1', pre:['reduce']},
  {id:'fadd',    n:'분수의 덧셈',        g:'5학년 1학기', w:2.5, s:'5-1', pre:['common','fsame']},
  {id:'fsub',    n:'분수의 뺄셈',        g:'5학년 1학기', w:2.5, s:'5-1', pre:['common','fsame']},
  {id:'fmul',    n:'분수의 곱셈',        g:'5학년 2학기', w:3, s:'5-2', pre:['reduce','mixconv']},
  {id:'decbase', n:'소수 알기',          g:'3~4학년', w:2, s:'3~4', pre:['fracpic']},
  {id:'decadd',  n:'소수의 덧셈과 뺄셈', g:'4학년',   w:2, s:'4-2', pre:['decbase']},
  {id:'decmul',  n:'소수의 곱셈',        g:'5학년 2학기', w:2.5, s:'5-2', pre:['mul']},
  {id:'fracdec', n:'분수와 소수',        g:'5학년 1학기', w:1, s:'5-1', pre:['fracpic','decbase']}
 ],
 3:[
  {id:'angle',   n:'각도',               g:'4학년',   w:1.8, s:'4-1'},
  {id:'trikind', n:'삼각형',             g:'4학년',   w:1.3, s:'4-2', pre:['angle']},
  {id:'quadkind',n:'여러 가지 사각형',   g:'4학년',   w:1.3, s:'4-2', pre:['angle']},
  {id:'polygon', n:'다각형',             g:'4학년',   w:1, s:'4-2', pre:['quadkind']},
  {id:'perim',   n:'다각형의 둘레',      g:'5학년 1학기', w:1.5, s:'5-1', pre:['polygon']},
  {id:'area',    n:'다각형의 넓이',      g:'5학년 1학기', w:3, s:'5-1', pre:['perim','quadkind']},
  {id:'areaunit',n:'넓이의 단위',        g:'5학년 1학기', w:0.8, s:'5-1', pre:['unit']},
  {id:'unit',    n:'길이·들이·무게',     g:'3학년',   w:1.6, s:'3-2'},
  {id:'time',    n:'시간의 계산',        g:'3학년',   w:1, s:'3-1'},
  {id:'symm',    n:'합동과 대칭',        g:'5학년 2학기', w:2, s:'5-2', pre:['trikind','quadkind']},
  {id:'cuboid',  n:'직육면체',           g:'5학년 2학기', w:2, s:'5-2', pre:['quadkind']}
 ],
 4:[
  {id:'pattern', n:'규칙 찾기',          g:'4학년',   w:1.8, s:'4-1'},
  {id:'corr',    n:'규칙과 대응',        g:'5학년 1학기', w:2.5, s:'5-1', pre:['pattern']},
  {id:'avg',     n:'평균',               g:'5학년 2학기', w:2.5, s:'5-2', pre:['div']},
  {id:'chance',  n:'일이 일어날 가능성', g:'5학년 2학기', w:1.5, s:'5-2'},
  {id:'bar',     n:'막대그래프',         g:'3~4학년', w:1.8, s:'4-1'},
  {id:'line',    n:'꺾은선그래프',       g:'4학년',   w:1.8, s:'4-2', pre:['bar']}
 ]
};

// ---------- 혹한 챌린지 (문장제) 주제와 비중 ----------
// 답을 직접 써요. 분수·소수·대분수 모두 쓸 수 있고, 크기가 같으면 정답이에요.
const WORD_TOPICS = [
  {id:'w_mixed',  n:'혼합 계산',        g:'5학년 1학기', w:3, s:'5-1'},
  {id:'w_gcd',    n:'최대공약수 활용',  g:'5학년 1학기', w:2, s:'5-1'},
  {id:'w_lcm',    n:'최소공배수 활용',  g:'5학년 1학기', w:2, s:'5-1'},
  {id:'w_round',  n:'올림·버림',        g:'5학년 2학기', w:1, s:'5-2'},
  {id:'w_divrem', n:'나눗셈',           g:'3~4학년', w:1, s:'3~4'},
  {id:'w_fadd',   n:'분수의 덧셈·뺄셈', g:'5학년 1학기', w:2.5, s:'5-1'},
  {id:'w_fmul',   n:'분수의 곱셈',      g:'5학년 2학기', w:2.5, s:'5-2'},
  {id:'w_dmul',   n:'소수의 곱셈',      g:'5학년 2학기', w:2.5, s:'5-2'},
  {id:'w_area',   n:'둘레와 넓이',      g:'5학년 1학기', w:2, s:'5-1'},
  {id:'w_cuboid', n:'직육면체',         g:'5학년 2학기', w:1, s:'5-2'},
  {id:'w_avg',    n:'평균',             g:'5학년 2학기', w:1.5, s:'5-2'},
  {id:'w_corr',   n:'규칙과 대응',      g:'5학년 1학기', w:1.5, s:'5-1'},
  {id:'w_unit',   n:'들이와 무게',      g:'3학년',   w:.8, s:'3-2'}
];

// ---------- 영역별 자원 비중 ----------
// 엔딩까지 필요한 1차 자원(퀘스트·건물·발전 시설·납품을 모두 더한 대략값)
//   🔢 수 조각(셈 언덕) 약 180 · 🍰 분수 조각(분수 숲) 약 190 · 🔷 도형 조각(도형 호수) 약 145 · 🃏 규칙 카드(규칙 봉우리) 약 60
//   → 셈 언덕 31%, 분수 숲 34%, 도형 호수 25%, 규칙 봉우리 10%. 건물 cost, 발전 시설 gen.inp, game.js의 QUESTS 납품량으로 조절해요.

// ---------- 건물·장식 ----------
// w,d: 차지하는 칸(가로·세로), h: 상자 높이, c:[윗면,왼쪽면,오른쪽면] 색
// assets/items/<id>.png 그림을 넣으면 상자·이모지 대신 그림이 나와요
const ITEMS = [
  // 가공소 (설치비에 다른 구역 자원이 들어가서 네 구역을 고루 탐험하게 돼요)
  {id:'calc',cat:'craft',name:'계산 공방',e:'🧮',w:2,d:2,h:40,c:['#8b7bd0','#5d4f9c','#4a3f80'],cost:{gold:60,shape:30},unlockQ:'q_calc',env:20,desc:'수 조각 3개를 꿰어 🧮셈 구슬 1개를 만들어요.',recipe:{inp:{num:3},out:'bead',n:1,time:15}},
  {id:'brewery',cat:'craft',name:'분수 물약 공방',e:'⚗️',w:2,d:2,h:30,c:['#8a6a45','#6e5236','#5a4229'],cost:{gold:120,num:30},unlockQ:'q_brew',env:20,desc:'1/3병씩 담긴 분수 조각 3개를 섞으면 3/3, 🧪성장 물약 1병이 돼요.',recipe:{inp:{frac:3},out:'potion',n:1,time:12}},
  {id:'icebox',cat:'craft',name:'블록 얼음틀',e:'🧊',w:2,d:2,h:34,c:['#5fb3b3','#3f8a8a','#2f7070'],cost:{gold:180,frac:40},unlockQ:'q_icebox',env:20,desc:'도형 조각 3개를 전개도처럼 접어 얼리면 🧊직육면체 블록 1개!',recipe:{inp:{shape:3},out:'block',n:1,time:15}},
  {id:'loom',cat:'craft',name:'무늬 베틀',e:'🧶',w:2,d:2,h:32,c:['#c9d4ee','#9aa8cc','#8090b8'],cost:{gold:240,card:10,bead:3,potion:3,block:3},unlockQ:'q_loom',env:20,desc:'규칙 카드 3장의 규칙대로 짜면 🧶무늬 천 1장이 나와요.',recipe:{inp:{card:3},out:'cloth',n:1,time:18}},
  // 발전 시설
  {id:'lantern',cat:'power',name:'별빛 등불',e:'🏮',w:2,d:2,h:22,c:['#7a5c3e','#5e4630','#4b3826'],cost:{gold:360},unlockQ:'q_power',env:20,desc:'수 조각 5 + 직육면체 블록 3을 넣으면 💡빛 100.',gen:{inp:{num:5,block:3},light:100}},
  {id:'windmill',cat:'power',name:'봄바람 풍차',e:'🌬️',w:2,d:2,h:40,c:['#b98d5e','#8f6a44','#775634'],cost:{gold:420},unlockQ:'q_power',env:20,desc:'수 조각 4 + 분수 조각 3 + 무늬 천 1을 넣으면 💡빛 100. 무늬 천이 날개가 돼요!',gen:{inp:{num:4,frac:3,cloth:1},light:100}},
  {id:'worldtree',cat:'power',name:'잠든 세계수',e:'🌲',w:4,d:3,h:10,c:['#7a5c3e','#5e4630','#4b3826'],cost:{gold:600},unlockQ:'q_tree',env:200,desc:'빛 1000을 모으면 꼭대기 별이 켜져요. 그다음 식량과 성장 물약으로 따스한 기운을 불어넣어요.'},
  // 농사·채집
  {id:'greenhouse',cat:'farm',name:'온실 타일',e:'🏡',bed:true,w:2,d:2,h:0,tile:true,c:['#5b8f86','#4a7a72','#3f6a63'],cost:{gold:90},unlockQ:'q_green',env:5,desc:'씨앗을 심으면 🥬겨울 채소가 자라요. 낮에는 2배 빨리!'},
  {id:'evergreen',cat:'farm',name:'상록수',e:'🌲',w:1,d:1,h:0,cost:{gold:120},unlockQ:'q_ever',env:100,desc:'겨울에도 푸른 나무. 가끔 🌰솔방울이 열려요(최대 5개).'},
  {id:'cabin',cat:'farm',name:'통나무 오두막',e:'🛖',w:2,d:3,h:30,c:['#9a6b43','#7a5232','#653f22'],cost:{gold:240,veg:20},unlockQ:'q_cabin',env:30,desc:'누르면 숲의 채소와 솔방울을 한 번에 수확해요.'},
  {id:'flowerbed',cat:'deco',name:'겨울꽃 화단',e:'🌺',bed:true,w:2,d:1,h:6,c:['#6b8f5e','#557448','#45603a'],cost:{gold:60},unlockQ:'q_flower',env:50,desc:'동백과 수선화가 핀 화단. 환경 점수 +50. 편집에서 회전할 수 있어요.'},
  // 크리스마스·겨울 장식
  {id:'xtree',cat:'deco',name:'크리스마스트리',e:'🎄',w:1,d:1,h:0,cost:{gold:180},unlockQ:'q_green',env:30,desc:'반짝이는 트리. 밤에 더 예뻐요.'},
  {id:'snowman',cat:'deco',name:'눈사람',e:'⛄',w:1,d:1,h:0,cost:{gold:90},unlockQ:'q_green',env:20,desc:'숲을 지키는 눈사람.'},
  {id:'sled',cat:'deco',name:'썰매',e:'🛷',w:1,d:1,h:0,cost:{gold:120},unlockQ:'q_green',env:20,desc:'눈밭에 어울리는 썰매.'},
  {id:'balloon',cat:'deco',name:'열기구',e:'🎈',w:1,d:1,h:0,float:true,cost:{gold:240},unlockQ:'q_green',env:30,desc:'누르면 둥실 떠올라요.'},
  {id:'lamp',cat:'deco',name:'가로등',e:'🏮',w:1,d:1,h:0,cost:{gold:70},unlockQ:'q_green',env:10,desc:'밤길을 비추는 작은 등.'},
  // 🎄 크리스마스 소품 (꾸미기)
  {id:'candycane',cat:'deco',name:'지팡이 사탕',e:'🍬',w:1,d:1,h:0,cost:{gold:60},unlockQ:'q_green',env:10,desc:'빨갛고 하얀 줄무늬 사탕 지팡이.'},
  {id:'wreath',cat:'deco',name:'크리스마스 리스',e:'🎀',w:1,d:1,h:0,cost:{gold:90},unlockQ:'q_green',env:15,desc:'솔잎과 빨간 리본으로 만든 둥근 리스.'},
  {id:'candle',cat:'deco',name:'촛불 랜턴',e:'🕯️',w:1,d:1,h:0,cost:{gold:80},unlockQ:'q_green',env:12,desc:'눈밭을 따뜻하게 비추는 촛불.'},
  {id:'ornament',cat:'deco',name:'반짝이 장식공',e:'🎊',w:1,d:1,h:0,cost:{gold:110},unlockQ:'q_green',env:15,desc:'알록달록 커다란 트리 장식공 더미.'},
  {id:'snowglobe',cat:'deco',name:'스노볼',e:'🔮',w:1,d:1,h:0,cost:{gold:180},unlockQ:'q_green',env:25,desc:'흔들면 눈이 내리는 작은 유리 구슬.'},
  {id:'reindeer',cat:'deco',name:'루돌프 사슴',e:'🦌',w:1,d:1,h:0,cost:{gold:210},unlockQ:'q_green',env:30,desc:'빨간 코가 반짝이는 사슴.'},
  {id:'giftpile',cat:'deco',name:'선물 산더미',e:'🎁',w:2,d:2,h:0,cost:{gold:600},unlockQ:'q_green',env:50,desc:'리본 달린 선물 상자 산더미. 하루(밤낮 한 바퀴)에 한 번 눌러서 선물을 열어요!'},
  {id:'xtreebig',cat:'deco',name:'광장 대형 트리',e:'🎄',w:2,d:2,h:0,cost:{gold:540},unlockQ:'q_green',env:90,desc:'별과 전구가 가득한 커다란 크리스마스트리.'},
  // ---------- 수학의숲만의 수학 장식 (그림 파일 없이 src/mdeco.js가 코드로 그려요) ----------
  {id:'m_cubes',cat:'deco',name:'쌓기나무 탑',e:'🧊',w:1,d:1,h:0,cost:{gold:150},unlockQ:'q_green',env:25,desc:'쌓기나무 7개로 쌓은 탑. 위, 앞, 옆에서 보면 모양이 달라요.'},
  {id:'m_numblock',cat:'deco',name:'숫자 블록',e:'🔢',w:1,d:1,h:0,cost:{gold:90},unlockQ:'q_green',env:15,desc:'1, 2, 3이 쓰인 커다란 블록.'},
  {id:'m_polylamp',cat:'deco',name:'정다면체 등불',e:'💡',w:1,d:1,h:0,cost:{gold:180},unlockQ:'q_green',env:30,desc:'정이십면체 등불. 면 20개가 모두 똑같은 정삼각형이에요. 밤에 빛나요.'},
  {id:'m_pie',cat:'deco',name:'분수 파이 가판대',e:'🥧',w:1,d:1,h:0,cost:{gold:130},unlockQ:'q_green',env:20,desc:'6조각 중 1조각을 먹었어요. 남은 파이는 5/6!'},
  {id:'m_sundial',cat:'deco',name:'각도기 해시계',e:'📐',w:1,d:1,h:0,cost:{gold:170},unlockQ:'q_green',env:25,desc:'각도기 눈금이 새겨진 해시계. 10°마다 눈금, 30°마다 굵은 눈금이 있어요.'},
  {id:'m_abacus',cat:'deco',name:'주판 벤치',e:'🧮',w:2,d:1,h:0,cost:{gold:210},unlockQ:'q_green',env:30,desc:'등받이가 주판인 긴 의자. 회전할 수 있어요.'},
  {id:'m_tangram',cat:'deco',name:'칠교 정원',e:'🧩',w:2,d:2,h:0,cost:{gold:240},unlockQ:'q_green',env:45,desc:'정사각형 하나를 7조각으로 나눈 칠교판을 깔아 만든 정원.'},
  // 사치품 (별 점등 후)
  {id:'lux_aurora',cat:'lux',name:'오로라 분수',e:'⛲',w:2,d:3,h:16,c:['#7dd3fc','#38bdf8','#0ea5e9'],cost:{gold:12000},env:180,desc:'오로라 빛 물줄기가 솟는 분수.'},
  {id:'lux_moai',cat:'lux',name:'눈 모아이',e:'🗿',w:2,d:2,h:0,cost:{gold:10000},env:150,desc:'눈으로 만든 모아이. 그냥 있어 보이려고 놓는 거예요.'},
  {id:'lux_palace',cat:'lux',name:'얼음 궁전',e:'🏰',w:3,d:4,h:20,c:['#e0f2fe','#bae6fd','#93c5fd'],cost:{gold:20000},env:300,desc:'투명한 얼음 궁전. 실용성은 0!'},
  {id:'lux_sled',cat:'lux',name:'보석 썰매',e:'🛷',w:3,d:3,h:8,c:['#f0abfc','#d946ef','#a21caf'],cost:{gold:20000},env:300,desc:'보석이 촘촘히 박힌 썰매.'},
  {id:'lux_dtree',cat:'lux',name:'별빛 다이아몬드 트리',e:'💎',w:3,d:3,h:8,c:['#e0e7ff','#c7d2fe','#a5b4fc'],cost:{gold:30000},env:400,desc:'잎마다 다이아몬드가 반짝이는 궁극의 트리.'},
  {id:'lux_dragon',cat:'lux',name:'숲의 수호룡',e:'🐉',w:3,d:3,h:10,c:['#a78bfa','#7c3aed','#5b21b6'],cost:{gold:20000},env:300,desc:'비늘 하나하나가 정육각형인 수호룡.'},
  {id:'lux_doc',cat:'lux',name:'털모자 황금 박사 동상',e:'🏆',w:2,d:2,h:0,cost:{gold:10000},env:150,desc:'위대한 박사님을 기리는 동상.'},
  {id:'lux_carousel',cat:'lux',name:'겨울 회전목마',e:'🎠',w:3,d:3,h:0,cost:{gold:25000},env:350,desc:'전구가 반짝이는 눈꽃 회전목마.'},
  {id:'lux_cake',cat:'lux',name:'초대형 통나무 케이크',e:'🎂',w:2,d:2,h:0,cost:{gold:15000},env:200,desc:'부쉬 드 노엘! 통나무 모양 초코 케이크.'},
  // ---------- 수학 조형물 사치품 (코드로 그려요) ----------
  {id:'lux_mplatonic',cat:'lux',name:'정다면체 5형제',e:'💎',w:3,d:3,h:0,cost:{gold:25000},env:350,desc:'정다면체는 딱 5가지뿐! 정사면체, 정육면체, 정팔면체, 정십이면체, 정이십면체.'},
  {id:'lux_msierp',cat:'lux',name:'시에르핀스키 피라미드',e:'🔺',w:3,d:3,h:0,cost:{gold:20000},env:300,desc:'정사면체를 4개로 나누기를 3번 되풀이한 프랙털 피라미드. 작은 정사면체가 64개!'},
  {id:'lux_mmobius',cat:'lux',name:'뫼비우스 띠',e:'♾️',w:3,d:3,h:0,cost:{gold:20000},env:300,desc:'면이 하나뿐인 신기한 띠. 개미가 따라 걸으면 안쪽과 바깥쪽을 모두 지나요.'},
  {id:'lux_mfibo',cat:'lux',name:'피보나치 해바라기',e:'🌻',w:2,d:2,h:0,cost:{gold:15000},env:220,desc:'씨앗이 황금각(약 137.5°)씩 돌며 박혀 있어요. 나선 개수를 세면 피보나치 수가 나와요.'},
  {id:'lux_mgolden',cat:'lux',name:'황금 나선 광장',e:'🐚',w:3,d:3,h:0,cost:{gold:25000},env:350,desc:'1, 1, 2, 3, 5, 8 크기 정사각형을 이어 붙이고 그린 황금 나선. 밤에는 나선이 빛나요.'},
  {id:'lux_mfountain',cat:'lux',name:'분수 분수',e:'⛲',w:2,d:2,h:0,cost:{gold:18000},env:260,desc:'물 대신 분수가 솟아나는 분수(噴水)! 1/2, 3/4, 2/3가 퐁퐁 튀어 올라요.'},
];
const PATHS = [
  {id:'p_snow',name:'눈길',col:['#a7b2d3','#9aa6c9']},
  {id:'p_ice',name:'빙판길',col:['#bfe6f5','#aedbee']},
  {id:'p_deck',name:'나무 데크',col:['#b08860','#a27c55']}
];

// ---------- 땅 넓히기 ----------
// 섬 크기(칸): 처음 14×14에서 시작해 골드를 내고 넓혀요 (최대 30×30)
const LAND = [14, 18, 22, 26, 30];
const LAND_COST = [0, 180, 600, 1500, 3600]; // 문제 수를 줄이려고 건물·땅값을 0.6배로 (사치품은 그대로)
const SKY_STAGES = ['얼어붙은 숲','숫자가 깨어난 숲','포근한 기운','봄의 기척'];
