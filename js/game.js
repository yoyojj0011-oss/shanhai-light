"use strict";
/* 山海光點 V39 雙模式版（探索大地圖／快速通關只答題）（筆電/平板/手機排版實測修復＋答題守護者真實照片＋光種子水晶化＋證書流程實測）（大地圖探索）（女巫師旁白＋多層視差推鏡＋環境引導）（空靈神秘女巫師旁白、無emoji、立繪canvas繪製）（Wikimedia Commons CC照片背景+真實動物+輕快音樂）（ECHO LOOP章節敘事＋小鎮探索＋GreenQuest任務系統）（國中生）：森林手遊畫風、好操作浮動搖桿、森林音樂、第一/第三視角切換、碰到動物出題。老師需求：p5.js、玩家+3提問者各2題、15題CSV、提示角色松鼠跳跳、3場景雙結局、計分音效證書。防丟錯，按鈕先綁定。 */
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* 真實照片（Wikimedia Commons，CC授權，來源見生態圖鑑與素材來源.md） */
const PHOTO_FILES={bg0:"assets/bg-stream.jpg",bg1:"assets/bg-giant.jpg",bg2:"assets/bg-night.jpg",moss:"assets/bg-moss.jpg",menu:"assets/bg-menu.jpg",npc0:"assets/npc-magpie.jpg",npc1:"assets/npc-pangolin.jpg",npc2:"assets/npc-firefly.jpg",squirrel:"assets/hint-squirrel.jpg",heroMagpie:"assets/hero-magpie.jpg",heroPangolin:"assets/hero-pangolin.jpg",heroFirefly:"assets/hero-firefly.jpg",heroSquirrel:"assets/hero-squirrel.jpg",heroDruid:"assets/hero-druid.jpg",walkMagpie:"assets/walk-magpie.png",walkPangolin:"assets/walk-pangolin.png",walkFirefly:"assets/walk-firefly.png",walkSquirrel:"assets/walk-squirrel.png",walkDruid:"assets/walk-druid.png",witch:"assets/witch.jpg",key:"assets/key.png"};
const PHOTOS={};
Object.entries(PHOTO_FILES).forEach(([k,src])=>{try{const im=new Image();im.decoding="async";im.loading="eager";
  im.onerror=()=>{if(!im._retried){im._retried=true;setTimeout(()=>{im.src=((window.PHOTO_DATA&&window.PHOTO_DATA[k])||src)+(window.PHOTO_DATA?"":"?r=1")},350)}};
  im.src=(window.PHOTO_DATA&&window.PHOTO_DATA[k])||src;PHOTOS[k]=im;
  if(im.decode)im.decode().catch(()=>{});}catch(e){}});
function photoReady(k){const im=PHOTOS[k];return im&&im.complete&&im.naturalWidth>0}
function drawPhotoCover(im,dx,dy,dw,dh,focusY){const sc=Math.max(dw/im.naturalWidth,dh/im.naturalHeight),sw=dw/sc,sh=dh/sc,sx=(im.naturalWidth-sw)/2,sy=clamp((im.naturalHeight-sh)*(focusY==null?0.5:focusY),0,im.naturalHeight-sh);ctx.drawImage(im,sx,sy,sw,sh,dx,dy,dw,dh)}

/* 立繪/照片一律畫進 canvas：iOS 預覽會擋 DOM 的 data-uri <img>（破圖問號），canvas drawImage 可正常顯示 */
function drawArtCanvas(cv,key,focusY){
  if(!cv||!cv.getContext)return;
  const c=cv.getContext("2d"),dw=cv.width,dh=cv.height;
  const paint=im=>{
    if(!im||!im.naturalWidth)return false;
    const sc=Math.max(dw/im.naturalWidth,dh/im.naturalHeight),sw=dw/sc,sh=dh/sc;
    const sx=(im.naturalWidth-sw)/2,sy=clamp((im.naturalHeight-sh)*(focusY==null?0.22:focusY),0,im.naturalHeight-sh);
    c.clearRect(0,0,dw,dh);c.drawImage(im,sx,sy,sw,sh,0,0,dw,dh);
    const vg=c.createLinearGradient(0,0,0,dh);vg.addColorStop(0,"rgba(255,255,255,.06)");vg.addColorStop(0.75,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(4,20,12,.38)");
    c.fillStyle=vg;c.fillRect(0,0,dw,dh);return true;
  };
  const g=c.createLinearGradient(0,0,0,dh);g.addColorStop(0,"#1b4332");g.addColorStop(1,"#081c15");
  c.fillStyle=g;c.fillRect(0,0,dw,dh);
  if(photoReady(key)&&paint(PHOTOS[key]))return;
  const im=PHOTOS[key];
  if(im){const old=im.onload;im.onload=e=>{if(old)old(e);paint(im)}}
  try{const fresh=new Image();fresh.onload=()=>paint(fresh);fresh.src=cinePhotoSrc(key)}catch(e){}
}

function drawContainCanvas(cv,key){
  if(!cv||!cv.getContext)return;const c=cv.getContext("2d"),dw=cv.width,dh=cv.height;
  const paint=im=>{if(!im||!im.naturalWidth)return false;const sc=Math.min(dw/im.naturalWidth,dh/im.naturalHeight);
    const w=im.naturalWidth*sc,h=im.naturalHeight*sc;c.clearRect(0,0,dw,dh);
    c.shadowColor="rgba(255,220,140,.9)";c.shadowBlur=18;c.drawImage(im,(dw-w)/2,(dh-h)/2,w,h);c.shadowBlur=0;return true};
  if(photoReady(key)&&paint(PHOTOS[key]))return;
  const im=PHOTOS[key];if(im){const old=im.onload;im.onload=e=>{if(old)old(e);paint(im)}}
  try{const fresh=new Image();fresh.onload=()=>paint(fresh);fresh.src=cinePhotoSrc(key)}catch(e){}
}
const CHAPTERS=[
 {name:"溪流森林",kicker:"第一章",npc:"台灣藍鵲博士",sky:["#b7e4c7","#40916c"],far:"#2d6a4f",mid:"#1b4332",ground:"#52796f",accent:"#ffd166",desc:"沿著溪流走，聽藍鵲博士說森林與水的故事。"},
 {name:"巨木苔蘚林",kicker:"第二章",npc:"穿山甲爺爺",sky:["#95d5b2","#1b4332"],far:"#1b4332",mid:"#081c15",ground:"#354f52",accent:"#c7f464",desc:"巨木之間霧氣瀰漫，穿山甲爺爺在倒木旁等你。"},
 {name:"螢火蟲星空林",kicker:"第三章",npc:"螢火蟲奶奶",sky:["#1d3557","#081c15"],far:"#14213d",mid:"#081c15",ground:"#1b4332",accent:"#ffe66d",desc:"夜幕降臨，螢火蟲奶奶的光點照亮最後一段路。"}
];
const FALLBACK=[
["【溪流森林】森林溪流旁保留完整植被帶，對水質最重要的作用是？","讓溪水完全靜止","過濾泥沙與污染物並穩定水溫","吸引外來種","讓水變鹹","B","想想樹根與落葉層如何攔截地表逕流"],
["【溪流森林】台灣藍鵲常成群活動並共同育雛，這種行為的主要好處是？","提高警戒與餵食效率","讓羽毛變色","減少飛行距離到零","避免築巢","A","從合作育雛如何降低幼鳥死亡率思考"],
["【溪流森林】落葉進入溪流後，對水生食物網的角色是？","只是垃圾","阻斷氧氣","分解後成為水生昆蟲的食物來源","讓溪水結冰","C","追蹤有機碎屑的能量流向"],
["【溪流森林】上游農藥大量流入溪流，最可能先影響哪一群生物？","大型哺乳類","水生昆蟲與小型魚蝦","高山植物","候鳥羽毛","B","毒性通常先衝擊敏感的水生無脊椎動物"],
["【溪流森林】外來種植物快速覆蓋林下，長期最可能造成？","原生幼苗缺乏光與空間而減少","森林立刻變成草原","土壤自動變肥沃","所有動物增加","A","競爭光照與空間是關鍵"],
["【巨木苔蘚林】穿山甲挖洞覓食白蟻，對森林土壤的貢獻是？","壓實土壤","讓土壤結冰","翻鬆土壤並促進養分循環","製造塑膠","C","挖洞行為會改變土壤通氣與水分"],
["【巨木苔蘚林】巨木樹冠層攔截雨水後，森林地面較不易發生什麼？","光合作用","土壤沖蝕與逕流暴增","種子傳播","動物活動","B","樹冠與落葉層能緩衝雨滴能量"],
["【巨木苔蘚林】苔蘚喜歡陰濕環境，它在森林中重要的功能是？","保水並提供小型生物棲地","製造大量噪音","取代所有大樹","讓土壤變鹹","A","苔蘚像海綿一樣留住水分"],
["【巨木苔蘚林】森林被道路切割成碎片，對大型動物最直接的威脅是？","羽毛變短","無法築巢在樹上","族群被隔離、基因交流減少且路殺風險上升","食物自動增加","C","棲地破碎化會阻斷移動廊道"],
["【巨木苔蘚林】枯倒木留在森林中，為什麼不該全部清走？","會讓森林消失","提供昆蟲真菌與幼苗的棲地和養分","只會招來外來種","阻擋所有光線","B","倒木是森林養分循環的一部分"],
["【螢火蟲星空林】螢火蟲發光的主要生物學功能是？","取暖","光合作用","同種溝通與求偶訊號","製造氧氣","C","閃光頻率是物種辨識訊號"],
["【螢火蟲星空林】夜間強光污染對螢火蟲最可能的影響是？","干擾閃光溝通、降低繁殖成功率","讓牠們飛得更快","增加食物","讓幼蟲立刻成蟲","A","訊號被背景光淹沒"],
["【螢火蟲星空林】螢火蟲幼蟲多棲息在潮濕土壤或水邊，保護牠們應優先？","噴灑殺蟲劑","保留濕地與無農藥的棲地","鋪滿水泥","移除所有落葉","B","幼蟲期長，棲地品質決定族群"],
["【螢火蟲星空林】森林碳匯指的是什麼？","森林製造塑膠","樹木燃燒放碳","森林吸收並儲存二氧化碳","土壤變成煤炭","C","光合作用把碳固定在生物量中"],
["【螢火蟲星空林】面對森林退化，最符合系統性治理的策略是？","只種單一樹種","源頭保護、棲地連結、社區監測與復育並行","把森林全部圍起來不管理","只靠口號宣傳","B","比較單點措施與系統治理"]
].map(r=>({q:r[0],opts:r.slice(1,5),ans:"ABCD".indexOf(r[5]),hint:r[6]}));
let QUESTIONS=FALLBACK.slice();
/* 答題解說（教學回饋）：比提示更完整，說明因果；以題目原文為鍵，CSV 與內建題庫共用 */
const EXPLAIN={
"【溪流森林】森林溪流旁保留完整植被帶，對水質最重要的作用是？":"植被帶的樹根與落葉層能攔截地表逕流、過濾泥沙與污染物，樹蔭也穩定水溫，是溪流的第一道防線。",
"【溪流森林】台灣藍鵲常成群活動並共同育雛，這種行為的主要好處是？":"家族成員輪流警戒與餵食，能提高幼鳥存活率，這是合作育雛的核心優勢。",
"【溪流森林】落葉進入溪流後，對水生食物網的角色是？":"落葉被微生物分解成有機碎屑，成為水生昆蟲的食物，能量因此從森林流進溪流食物網。",
"【溪流森林】上游農藥大量流入溪流，最可能先影響哪一群生物？":"水生昆蟲與小型魚蝦對毒性最敏感、又直接暴露在水中，通常最先受衝擊，進而影響上層消費者。",
"【溪流森林】外來種植物快速覆蓋林下，長期最可能造成？":"外來種搶走光照與生長空間，原生幼苗無法更新，森林組成會逐漸被改變。",
"【巨木苔蘚林】穿山甲挖洞覓食白蟻，對森林土壤的貢獻是？":"挖洞翻鬆土壤、改善通氣與水分滲透，也加速養分循環，是森林的地下工程師。",
"【巨木苔蘚林】巨木樹冠層攔截雨水後，森林地面較不易發生什麼？":"樹冠與落葉層緩衝雨滴能量、減慢逕流，地面較不易土壤沖蝕與逕流暴增。",
"【巨木苔蘚林】苔蘚喜歡陰濕環境，它在森林中重要的功能是？":"苔蘚像海綿一樣保水，也提供小型生物棲地，維持林下濕度穩定。",
"【巨木苔蘚林】森林被道路切割成碎片，對大型動物最直接的威脅是？":"棲地破碎化隔離族群、減少基因交流，穿越道路時路殺風險也上升。",
"【巨木苔蘚林】枯倒木留在森林中，為什麼不該全部清走？":"倒木是昆蟲、真菌與幼苗的棲地與養分來源，是森林養分循環不可缺的一環。",
"【螢火蟲星空林】螢火蟲發光的主要生物學功能是？":"閃光是同種溝通與求偶訊號，頻率與節奏能辨識物種、找到配偶。",
"【螢火蟲星空林】夜間強光污染對螢火蟲最可能的影響是？":"背景強光淹沒閃光訊號，干擾求偶溝通，降低繁殖成功率。",
"【螢火蟲星空林】螢火蟲幼蟲多棲息在潮濕土壤或水邊，保護牠們應優先？":"幼蟲期長，保留濕地與無農藥的棲地品質，決定族群能否延續。",
"【螢火蟲星空林】森林碳匯指的是什麼？":"樹木光合作用吸收二氧化碳並把碳固定在生物量與土壤中，稱為碳匯。",
"【螢火蟲星空林】面對森林退化，最符合系統性治理的策略是？":"源頭保護、棲地連結、社區監測與復育並行，才能同時處理退化的多個成因。"};
const explainFor=q=>EXPLAIN[q.q]||q.hint;
function parseCSV(text){
  text=text.replace(/^\uFEFF/,"");
  const rows=[];let row=[],cell="",inq=false;
  for(let i=0;i<text.length;i++){const c=text[i];
    if(inq){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++}else inq=false}else cell+=c}
    else if(c==='"')inq=true;
    else if(c===","){row.push(cell);cell=""}
    else if(c==="\n"||c==="\r"){if(c==="\r"&&text[i+1]==="\n")i++;row.push(cell);cell="";if(row.some(x=>x.trim()))rows.push(row);row=[]}
    else cell+=c;
  }
  if(cell||row.length){row.push(cell);if(row.some(x=>x.trim()))rows.push(row)}
  return rows.slice(1).filter(r=>r.length>=7).map(r=>({q:r[0],opts:r.slice(1,5),ans:"ABCD".indexOf((r[5]||"A").trim().toUpperCase()),hint:r[6]}));
}
async function loadQuestions(){
  if(location.protocol==="file:")return; /* 單檔版直接用內建題庫，避免 file:// fetch 錯誤 */
  try{const res=await fetch("data/questions.csv");if(!res.ok)throw new Error("csv");const qs=parseCSV(await res.text());if(qs.length>=15)QUESTIONS=qs;}catch(e){/* 單檔版用內建備援 */}
}
const S={mode:"menu",chapter:0,qInChapter:0,answered:0,correct:0,score:0,seeds:0,combo:0,bestCombo:0,stamina:100,
 view:store.get("forest-view")||"third",sound:store.get("forest-sound")!=="off",challenge:false,paused:false,quizOpen:false,
 px:180,py:0,cam:0,visited:{},vx:0,vy:0,face:1,walk:0,hintStage:0,usedHint:false,wrong:[],restored:[],achieved:{},action:"不亂丟垃圾，帶走自己的廢棄物",
 pool:[],current:null,approach:0,seedItems:[],sprintCool:0,time:0,keys:0,hero:null,skillLeft:0,shield:false,hintFree:0,hintPaid:0,exhausted:false,dlgOpen:false,_quizAnswered:false,xp:0,interactDone:{},cards:{},badges:{},bag:{},nearInteract:null,interactOpen:false,faceSmooth:1,playMode:store.get("forest-playmode")==="quick"?"quick":"explore"};
const DIALOGUES=[
[{n:"森之女巫師",t:"孩子，聽……溪流在低語。光點消失的第三天，我的藍鵲信使，正在霧裡等你。"},{n:"台灣藍鵲博士",t:"你來了，守護者。森林不是背景，它是一個活著的系統。先回答我的問題，證明你看得懂它。"}],
[{n:"森之女巫師",t:"噓——霧升起來了。巨木記得幾百年的秘密，穿山甲長老，會替我考考你。"},{n:"穿山甲爺爺",t:"年輕人，慢一點。地底下的故事，比樹冠更精彩。"}],
[{n:"森之女巫師",t:"夜幕是我拉下的簾。最後的光點在黑暗裡閃爍，孩子，別讓它熄滅……"},{n:"螢火蟲奶奶",t:"孩子，光不是用來照亮自己的，是用來找到彼此的。最後兩題，陪我走完。"}]];

const HEROES=[
 {id:"magpie",img:"heroMagpie",name:"藍羽 · 藍鵲偵察員",role:"偵察 / 推理",skill:"鷹眼刪去",desc:"專長：觀察與推理。技能「鷹眼刪去」答題時刪去1個錯誤選項（2次）。",uses:2,color:"#4361ee"},
 {id:"pangolin",img:"heroPangolin",name:"鐵甲 · 穿山甲守護者",role:"守護 / 防禦",skill:"土盾守護",desc:"專長：沉穩防禦。技能「土盾守護」答錯不扣分（抵擋1次）。",uses:1,color:"#9c6644"},
 {id:"firefly",img:"heroFirefly",name:"螢光 · 螢火蟲女巫師",role:"月光咒語 / 提示",skill:"月光咒語",desc:"專長：以月光照亮線索。技能「月光咒語」松鼠提示免費（3次）。",uses:3,color:"#ffd166"},
 {id:"squirrel",img:"heroSquirrel",name:"跳跳 · 松鼠遊俠",role:"速度 / 探索",skill:"疾風步",desc:"專長：快速探索。移動速度+35%，技能「疾風步」回復體力（2次）。",uses:2,color:"#e76f51"},
 {id:"druid",img:"heroDruid",name:"森語 · 巨木德魯伊",role:"自然 / 成長",skill:"森語祝福",desc:"專長：與森林共鳴。答對額外+30分，技能「森語祝福」光種子+1（1次）。",uses:1,color:"#2a9d8f"}];
const INTRO=[
 {photo:"menu",pan:false,kicker:"序 章 · 女巫師的低語",title:"聽見了嗎，孩子",lines:["我是守著這片森林的女巫師……","放學路上那陣金色旋風，是我打開的門。"],dur:9800,cue:"wind",voice:"孩子……聽見了嗎？我是守著這片森林的女巫師。放學路上，那陣金色旋風，是我為你打開的門。"},
 {photo:"bg0",pan:true,kicker:"第 一 幕",title:"你掉進了森林深處",lines:["睜開眼，你躺在溪流邊的苔蘚上。","別怕。這裡，是月亮也找不到的深處。"],dur:10800,cue:"fall",voice:"睜開眼吧，孩子。你躺在溪流邊的苔蘚上。別怕……這裡，是月亮也找不到的森林深處。"},
 {photo:"bg1",pan:false,kicker:"第 二 幕",title:"我的守護者來了",lines:["藍鵲、穿山甲、螢火蟲，是我的信使：","「森林的光正在消失，只有懂森林的人，才能回家。」"],dur:11800,cue:"guardians",voice:"我的信使來了。藍鵲博士、穿山甲爺爺、螢火蟲奶奶。森林的光，正在一點一點消失。只有真正懂森林的人，才能找到回家的路。"},
 {photo:"bg2",pan:true,kicker:"第 三 幕",title:"解鎖七把光之鑰匙",lines:["答對守護者的問題，鑰匙就會在月光下現形。","集滿七把，我便為你打開寶藏之門——送你回家。"],dur:11800,cue:"keys",voice:"去吧，孩子。答對守護者的問題，鑰匙就會在月光下現形。集滿七把，我便為你打開寶藏之門，送你回到原本的世界。"}];
function hero(){return HEROES.find(h=>h.id===S.hero)||HEROES[0]}
let introIdx=0,introTimer=null,introRaf=null,introStart=0,cineFlip=false;
function cinePhotoSrc(k){return (window.PHOTO_DATA&&window.PHOTO_DATA[k])||PHOTO_FILES[k]}
function cineCue(kind){
  if(!S.sound)return;audio();if(AC&&AC.state==="suspended")AC.resume().catch(()=>{});
  if(kind==="wind"){tone(220,1.8,"sine",0.05,0,880);tone(330,1.6,"triangle",0.03,0.2,1320)}
  else if(kind==="fall"){tone(880,1.4,"sine",0.05,0,220);[523,659,784].forEach((f,i)=>tone(f,0.5,"triangle",0.06,1.5+i*0.16))}
  else if(kind==="guardians"){[329.63,392,493.88,659.25].forEach((f,i)=>tone(f,1.4,"sine",0.05,i*0.42));birdChirp()}
  else if(kind==="keys"){[440,523.25,659.25,783.99,880,1046.5,1318.5].forEach((f,i)=>tone(f,0.9,"sine",0.055,i*0.4))}
}
function buildCineParticles(){
  const box=$("cineParticles");if(box.children.length)return;
  const pCount=(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)?12:46;
  for(let i=0;i<pCount;i++){const d=document.createElement("span");d.className="cine-particle";
    const sz=3+Math.random()*7;d.style.width=d.style.height=sz+"px";
    d.style.left=Math.random()*100+"%";d.style.top=(46+Math.random()*54)+"%";
    d.style.animationDuration=(3.4+Math.random()*4.6)+"s";d.style.animationDelay=(Math.random()*4)+"s";
    box.appendChild(d)}
  const g=$("cineGuardians");["npc0","npc1","npc2"].forEach(k=>{const cv=document.createElement("canvas");cv.className="cine-guardian";cv.width=360;cv.height=360;g.appendChild(cv);drawArtCanvas(cv,k,0.4)});
  drawArtCanvas($("witchArt"),"witch",0.30);
  const kb=$("cineKeys");
  for(let i=0;i<7;i++){const cv=document.createElement("canvas");cv.className="cine-key";cv.width=300;cv.height=300;cv.style.animationDelay=(i*0.34)+"s";kb.appendChild(cv);drawContainCanvas(cv,"key")}
}

/* ---------- 女巫師旁白（Web Speech 優先 zh-TW 女聲，低語慢速、神秘停頓；配合小調延遲迴響與月光風鈴） ---------- */
let voiceOn=store.get("forest-voice")!=="off",voiceCache=null;
function pickVoice(){
  try{const vs=window.speechSynthesis?speechSynthesis.getVoices():[];
    const zh=vs.filter(v=>/^zh/i.test(v.lang||""));
    const female=["Mei-Jia","Meijia","HsiaoChen","Hsiao-Chen","HsiaoYu","Hsiao-Yu","Yating","Ya-Ting","Ting-Ting","Tingting","Sin-ji","Xiaoxiao","Xiaoyi","Xiaohan","Google 國語","Google 國語（臺灣）"];
    const male=/Zhiwei|Yunxi|Yunyang|Yunjian|Kangkang|male|男/i;
    const tw=zh.filter(v=>/TW|Hant/i.test(v.lang||"")&&!male.test(v.name||""));
    for(const p of female){const hit=tw.find(v=>(v.name||"").includes(p));if(hit)return hit}
    for(const p of female){const hit=zh.find(v=>(v.name||"").includes(p)&&!male.test(v.name||""));if(hit)return hit}
    return tw[0]||zh.find(v=>!male.test(v.name||""))||zh[0]||null}catch(e){return null}
}
try{if(window.speechSynthesis){voiceCache=pickVoice();speechSynthesis.onvoiceschanged=()=>{voiceCache=pickVoice()}}}catch(e){}
function echoPad(){ // 空靈迴響氛圍：延遲回授的柔和泛音墊（程式合成）
  if(!S.sound||!audio())return;
  try{const t=AC.currentTime,delay=AC.createDelay(1);delay.delayTime.value=0.58;
    const fb=AC.createGain();fb.gain.value=0.46;const wet=AC.createGain();wet.gain.value=0.22;
    const lp=AC.createBiquadFilter();lp.type="lowpass";lp.frequency.value=1800;
    delay.connect(lp);lp.connect(fb);fb.connect(delay);delay.connect(wet);wet.connect(master);
    [174.61,261.63,329.63,440].forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain();
      o.type="sine";o.frequency.value=f;
      g.gain.setValueAtTime(0,t+i*0.5);g.gain.linearRampToValueAtTime(0.028,t+i*0.5+1.2);
      g.gain.exponentialRampToValueAtTime(0.0001,t+7.5);
      o.connect(g);g.connect(master);g.connect(delay);o.start(t+i*0.5);o.stop(t+7.8)});
  }catch(e){}
}
function stopVoice(){try{if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}}
function speakIntro(scene){
  updateVoiceBtn();
  if(!voiceOn||!window.speechSynthesis||!scene.voice)return;
  try{stopVoice();echoPad();
    const parts=scene.voice.split(/(?<=[。！？])/).map(x=>x.trim()).filter(Boolean);
    parts.forEach((part,i)=>{
      const u=new SpeechSynthesisUtterance(part);
      u.lang="zh-TW";if(!voiceCache)voiceCache=pickVoice();if(voiceCache)u.voice=voiceCache;
      u.rate=0.70;u.pitch=1.08;u.volume=0.92; // 女巫師低語：更慢、略沉的女聲，留神秘停頓
      speechSynthesis.speak(u);
    });
  }catch(e){}
}
function updateVoiceBtn(){const b=$("introVoice");if(b)b.textContent=voiceOn?"女巫師旁白：開":"女巫師旁白：關"}
function toggleVoice(){voiceOn=!voiceOn;store.set("forest-voice",voiceOn?"on":"off");updateVoiceBtn();
  if(!voiceOn)stopVoice();else if(S.mode==="intro")speakIntro(INTRO[introIdx])}
function stopIntro(){if(introTimer){clearTimeout(introTimer);introTimer=null}if(introRaf){cancelAnimationFrame(introRaf);introRaf=null}}
function showIntro(){buildCineParticles();introIdx=0;setMode("intro");startMusic();renderIntro()}
function renderIntro(){
  stopIntro();const s=INTRO[introIdx];
  cineFlip=!cineFlip;
  const cur=$(cineFlip?"cinePhotoA":"cinePhotoB"),prev=$(cineFlip?"cinePhotoB":"cinePhotoA");
  if(cur.tagName==="CANVAS")drawArtCanvas(cur,s.photo,0.5);else cur.style.backgroundImage=`url("${cinePhotoSrc(s.photo)}")`;
  cur.className="cine-photo on"+(s.pan?" pan":"");prev.className="cine-photo";
  $("introKicker").textContent=s.kicker;
  $("introTitle").textContent=s.title;
  $("introText").innerHTML=s.lines.map((l,i)=>`<span class="cine-line" style="animation-delay:${0.35+i*0.85}s">${l}</span>`).join("");
  $("introDots").textContent=INTRO.map((_,i)=>i===introIdx?"●":"○").join("");
  $("introNext").textContent=introIdx>=INTRO.length-1?"選角色 ▶":"繼續 ▶";
  const hero=$("cineHero");hero.className="";void hero.offsetWidth;
  if(introIdx===1)hero.className="fall";
  $("cineGuardians").classList.toggle("on",introIdx===2);const witch=$("cineWitch");if(witch)witch.className="on scene"+introIdx;
  $("cineKeys").classList.toggle("on",introIdx===3);
  cineCue(s.cue);speakIntro(s);
  introStart=performance.now();
  const dur=s.dur*((window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)?0.4:1);
  const tick=()=>{const f=clamp((performance.now()-introStart)/dur,0,1);
    $("cineProgressFill").style.width=((introIdx+f)/INTRO.length*100)+"%";
    if(f<1&&S.mode==="intro")introRaf=requestAnimationFrame(tick)};
  tick();
  introTimer=setTimeout(()=>{if(S.mode!=="intro")return;introIdx++;if(introIdx>=INTRO.length)endIntro();else renderIntro()},dur);
}
function endIntro(){stopIntro();stopVoice();showCharSelect()}
function showCharSelect(){setMode("char");const cs=$("charStory");if(cs)cs.textContent=S.playMode==="quick"?"快速通關：選一位夥伴用技能輔助答題，答完 6 題直接拿證書，不用探索大地圖。":"每位角色都有專長與技能，探險中按「技能」就能使用。選一位陪你找七把鑰匙！";const g=$("charGrid");g.innerHTML="";HEROES.forEach(h=>{const b=document.createElement("button");b.className="char"+(S.hero===h.id?" sel":"");b.innerHTML=`<canvas class="hero-art" width="360" height="440" role="img" aria-label="${h.name}"></canvas><span class="rarity">★★★★★</span><b>${h.name}</b><small class="role">${h.role}</small><small>${h.desc}</small>`;b.dataset.hero=h.id;b.addEventListener("click",()=>{S.hero=h.id;S.skillLeft=h.uses;[...g.children].forEach(c=>c.classList.remove("sel"));b.classList.add("sel");$("charStart").disabled=false;sfx("achieve");toast("已選擇 "+h.name)});g.appendChild(b);drawArtCanvas(b.querySelector("canvas"),h.img,h.id==="druid"?0.34:h.id==="pangolin"?0.10:0.16)});$("charStart").disabled=!S.hero}
function useSkill(){
 const h=hero();
 if(S.mode!=="play"||S.paused){toast("開始探險後才能使用技能");return}
 if(S.dlgOpen){toast("先聽守護者說完，再用技能");return}
 if(S.skillLeft<=0){toast(h.skill+" 次數用完了");return}
 if(h.id==="magpie"){
   if(!S.quizOpen||S._quizAnswered){toast("鷹眼刪去要在答題時使用");return}
   const wrong=[...$("quizOptions").children].find((b,j)=>j!==S.current.ans&&!b.disabled);
   if(!wrong){toast("沒有可刪去的選項");return}
   wrong.disabled=true;wrong.style.opacity=.35;wrong.textContent+="（已刪去）";
 }else if(h.id==="pangolin"){if(S.shield){toast("土盾守護已經啟動了");return}S.shield=true;toast("土盾守護啟動：下次答錯不扣分")}
 else if(h.id==="firefly"){
   if(!S.quizOpen||S._quizAnswered){toast("月光咒語要在答題時使用");return}
   S.hintFree=(S.hintFree||0)+1;toast("月光咒語：下一次松鼠提示免費");
 }else if(h.id==="squirrel"){if(S.stamina>=100&&!S.exhausted){toast("體力已經滿了");return}S.stamina=100;S.exhausted=false;toast("疾風步：體力回滿！")}
 else if(h.id==="druid"){if(S.seeds>=9){toast("光種子已經集滿 9 顆");return}S.seeds=Math.min(9,S.seeds+1);toast("森語祝福：光種子+1")}
 S.skillLeft--;sfx("achieve");updateHUD();save();
}
let dlgQueue=[],dlgAfter=null;
function showDialogue(lines,after){dlgQueue=lines.slice();dlgAfter=after||null;S.quizOpen=true;S.dlgOpen=true;nextDlg()}
function nextDlg(){const d=dlgQueue.shift();if(!d){show("dialogue",false);S.quizOpen=false;S.dlgOpen=false;if(dlgAfter){const f=dlgAfter;dlgAfter=null;f()}return}
 $("dlgName").textContent=d.n;$("dlgText").textContent=d.t;$("dlgBtn").textContent=dlgQueue.length?"繼續 ▶":"出發 ▶";show("dialogue",true);sfx("open")}
const keys={};let joy={active:false,id:null,ox:0,oy:0,dx:0,dy:0,mag:0,edge:false};
const haptic=ms=>{try{if(navigator.vibrate)navigator.vibrate(ms)}catch(e){}}; // 高級手遊觸覺回饋（支援的手機才震）
const canvas=$("scene"),ctx=canvas.getContext("2d");
let W=0,H=0,DPR=1;
function resize(){DPR=Math.min(1.5,window.devicePixelRatio||1) /* 效能：手機畫布像素封頂，畫面仍清晰 */;W=window.innerWidth;H=window.innerHeight;canvas.width=W*DPR;canvas.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0)}
window.addEventListener("resize",resize);resize();
const groundY=()=>H*0.78;
const viewScale=()=>clamp(Math.min(clamp(W/760,0.60,1),H/620),0.52,1); // V38 橫式矮螢幕依高度縮放，角色/NPC不被HUD擋、不出畫面
const worldW=()=>Math.max(4400,Math.round(W*3.8)); // V37 更大地圖：手機約11個螢幕寬、筆電約3.8個，傳送石避免走路疲勞
const npcX=()=>worldW()-520;
const spawnX=()=>180; // 起點固定左側，不一開始就在右邊
const screenX=x=>x-(S.cam||0);
const LANDMARKS=[["溪畔石碑","石碑刻著：植被帶是溪流的守門人。"],["倒木橋","倒木上長滿真菌，是森林的食堂。"],["深潭","深潭邊有魚群，落葉餵養了牠們。"],["霧中巨木","巨木樹冠攔住暴雨，護住土壤。"],["苔蘚岩壁","苔蘚像海綿，留住水分與小生物。"],["穿山甲洞口","洞口翻鬆的土，是養分循環的證據。"],["螢光草原","夜裡的閃光，是螢火蟲的語言。"],["星空樹洞","樹洞裡住著夜行性動物，別打擾牠們。"],["月光空地","沒有強光的夜晚，繁殖才成功。"]];
const landmarkX=i=>520+i*((worldW()-1300)/8);
function landmarkCheck(){LANDMARKS.forEach((lm,i)=>{const key=S.chapter+"-"+i;if(S.visited[key])return;
  if(Math.abs(landmarkX(i)-S.px)<86){S.visited[key]=true;S.score+=10;gainXP(8);floatNum("+10 探索",screenX(landmarkX(i)),groundY()-150,"#ffe9a8");toast("探索點："+lm[0]+" — "+lm[1],3400);sfx("seed");updateHUD();save()}})}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function chapterPool(ch){return shuffle(QUESTIONS.slice(ch*5,ch*5+5)).slice(0,2)}
function makeSeeds(){S.seedItems=[0.10,0.20,0.31,0.42,0.53,0.64,0.74,0.83,0.91].map((f,i)=>({x:worldW()*f,dy:58+(i%3)*36,taken:false,ph:Math.random()*6}))} /* 高度以 dy 相對地面，縮放不失效且都撿得到 */
function save(){if(S.mode==="play")store.set("forest-save",JSON.stringify({chapter:S.chapter,qInChapter:S.qInChapter,answered:S.answered,correct:S.correct,score:S.score,seeds:S.seeds,stamina:S.stamina,challenge:S.challenge,wrong:S.wrong,restored:S.restored,hero:S.hero,keys:S.keys,skillLeft:S.skillLeft,shield:S.shield,hintFree:S.hintFree||0,bestCombo:S.bestCombo,combo:S.combo,action:S.action,visited:S.visited,pool:S.pool,px:S.px,xp:S.xp,interactDone:S.interactDone,cards:S.cards,badges:S.badges,bag:S.bag,seedTaken:S.seedItems.map(s=>!!s.taken),playMode:S.playMode}))}
function toast(msg,ms=2200){const t=$("toast");t.textContent=msg;t.classList.remove("hidden");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.add("hidden"),ms)}
function achieve(id,label){if(S.achieved[id])return;S.achieved[id]=true;const a=$("achievement");a.textContent="成就解鎖："+label;a.classList.remove("hidden");clearTimeout(a._h);a._h=setTimeout(()=>a.classList.add("hidden"),2800);sfx("achieve")}
function floatNum(txt,x,y,color){const d=document.createElement("div");d.className="float-num";d.textContent=txt;d.style.left=(x||W/2)+"px";d.style.top=(y||H/2)+"px";if(color)d.style.color=color;$("floatLayer").appendChild(d);setTimeout(()=>d.remove(),1250)}
function updateHUD(){
  $("score").textContent=S.score;$("seeds").textContent=S.seeds;if($("keys"))$("keys").textContent=S.keys;if($("skillBtn"))$("skillBtn").textContent=hero().skill+" ×"+S.skillLeft;$("combo").textContent=S.combo;
  $("comboPill").classList.toggle("hidden",S.combo<2);
  $("staminaFill").style.width=clamp(S.stamina,0,100)+"%";
  $("staminaFill").classList.toggle("low",S.stamina<30);
  const ch=CHAPTERS[S.chapter];
  $("quest").textContent=S.mode==="play"?(S.playMode==="quick"?`快速通關：${ch.npc}提問（${S.answered}/6）`:`主線：走近${ch.npc}（${S.answered}/6）`):"任務：—";
  if($("level"))$("level").textContent=levelOf();if($("xpFill"))$("xpFill").style.width=((S.xp||0)%100)+"%";
  if($("sideQuest"))$("sideQuest").textContent=S.mode==="play"?sideQuestText():"";
  const dist=Math.max(0,Math.round(Math.abs(npcX()-S.px)/8));
  $("compassText").textContent=`${ch.npc} · ${dist}m ${npcX()>=S.px?"→":"←"}`;
  $("progressDots").innerHTML=Array.from({length:6},(_,i)=>`<span class="dot${i<S.answered?" done":""}"></span>`).join("");
  $("questLog").textContent=S.mode==="play"?`主線：${ch.kicker} ${ch.name}（${S.answered}/6）　鑰匙 ${S.keys}/7 · 圖鑑卡 ${Object.keys(S.cards||{}).length}/15 · 互動 ${Object.keys(S.interactDone||{}).length}/15 · ${S.challenge?"深林挑戰中":"一般模式"}`:"";
  $("miniPlayer").style.left=clamp(S.px/worldW()*100,2,98)+"%";$("miniNpc").style.left=clamp(npcX()/worldW()*100,2,98)+"%";
  $("viewBtn").textContent=S.view==="first"?"視角·第一":"視角·第三";
  $("skillBtn").disabled=S.skillLeft<=0;$("skillBtn").title=S.skillLeft<=0?"技能次數用完了":"使用角色技能";
  $("soundBtn").textContent=S.sound?"音樂":"靜音";
  $("menuSoundBtn").textContent=S.sound?"音樂：開":"音樂：關";
}
/* ---------- 音樂與音效（Web Audio 即時合成，森林氛圍） ---------- */
let AC=null,master=null,musicTimer=null,noteIdx=0;
function audio(){if(AC)return AC;try{AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=0.5;master.connect(AC.destination)}catch(e){}return AC}
function tone(freq,dur,type,vol,when=0,slideTo){if(!S.sound||!audio())return;try{const t=AC.currentTime+when,o=AC.createOscillator(),g=AC.createGain();o.type=type||"sine";o.frequency.setValueAtTime(freq,t);if(slideTo)o.frequency.exponentialRampToValueAtTime(slideTo,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||0.12,t+0.03);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+0.05)}catch(e){}}
let stepFlip=false;
function footstep(sprint){ // 腳步踏葉：短噪聲爆發＋低通，左右腳交替音色
  if(!S.sound||!audio())return;stepFlip=!stepFlip;
  try{const len=AC.sampleRate*0.12,buf=AC.createBuffer(1,len,AC.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
    const src=AC.createBufferSource();src.buffer=buf;
    const f=AC.createBiquadFilter();f.type="lowpass";f.frequency.value=stepFlip?520:430;
    const g=AC.createGain();g.gain.value=sprint?0.16:0.10;
    src.connect(f);f.connect(g);g.connect(master);src.start();}catch(e){}
}
function birdChirp(){const base=2200+Math.random()*1200;tone(base,0.14,"sine",0.035,0,base*1.35);tone(base*1.15,0.12,"sine",0.03,0.16,base*0.9)}
let ambNodes=[];
function startAmbience(){ // 溪流/微風：程式生成濾波白噪音（免費、不侵權），音量很低
  if(!AC||ambNodes.length)return;
  try{const len=AC.sampleRate*2,buf=AC.createBuffer(1,len,AC.sampleRate),d=buf.getChannelData(0);
    let last=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;last=(last+0.02*w)/1.02;d[i]=last*3.2}
    const src=AC.createBufferSource();src.buffer=buf;src.loop=true;
    const f=AC.createBiquadFilter();f.type="lowpass";f.frequency.value=S.chapter===0?900:520;
    const g=AC.createGain();g.gain.value=S.chapter===0?0.05:0.032;
    src.connect(f);f.connect(g);g.connect(master);src.start();
    const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=0.07;lg.gain.value=0.014;
    lfo.connect(lg);lg.connect(g.gain);lfo.start();ambNodes=[src,g,lfo];
  }catch(e){}
}
function startMusic(){stopMusic();if(!S.sound)return;audio();if(AC&&AC.state==="suspended")AC.resume().catch(()=>{});
  startAmbience();
  // 輕快教學遊戲音樂 v21：C大調五聲音階跳躍旋律＋輕撥弦伴奏＋鳥鳴，節奏明亮不吵
  const prog=[[262,330,392],[349,440,523],[392,494,587],[330,392,494]]; // C F G Em
  const mel=[523,659,784,659,880,784,659,587,523,587,659,784,1047,880,784,659];
  const bass=[131,175,196,165];
  const step=()=>{if(!S.sound)return;const bar=Math.floor(noteIdx/4)%4,chord=prog[bar];
    if(noteIdx%4===0){tone(bass[bar],0.9,"triangle",0.05);chord.forEach((f,i)=>tone(f,1.1,"sine",0.022,i*0.07))}
    tone(mel[noteIdx%mel.length],0.42,"triangle",0.045);
    if(noteIdx%2===1)tone(mel[noteIdx%mel.length]*2,0.22,"sine",0.014,0.05);
    if(S.chapter<2&&noteIdx%8===6)birdChirp();
    if(S.chapter===2&&noteIdx%4===2)tone(1319,1.1,"sine",0.016);
    noteIdx++;musicTimer=setTimeout(step,S.challenge?300:360)};
  step();
}
function stopMusic(){if(musicTimer){clearTimeout(musicTimer);musicTimer=null}
  ambNodes.forEach(n=>{try{n.stop&&n.stop()}catch(e){}try{n.disconnect()}catch(e){}});ambNodes=[]}
function sfx(kind){if(!S.sound)return;audio();if(AC&&AC.state==="suspended")AC.resume().catch(()=>{});
  if(kind==="click")tone(660,0.08,"triangle",0.06);
  else if(kind==="correct")[523,659,784,1047].forEach((f,i)=>tone(f,0.35,"triangle",0.09,i*0.09));
  else if(kind==="wrong")tone(220,0.4,"sawtooth",0.05,0,160);
  else if(kind==="seed")tone(988,0.25,"sine",0.08,0,1319);
  else if(kind==="achieve")[784,988,1175].forEach((f,i)=>tone(f,0.4,"triangle",0.08,i*0.1));
  else if(kind==="open")tone(440,0.3,"sine",0.06,0,880);
}

/* ---------- 繪圖：森林手遊畫風 ---------- */
function tree(x,y,s,color,alpha){ctx.save();ctx.globalAlpha=alpha==null?1:alpha;ctx.fillStyle="#4a3728";ctx.fillRect(x-6*s,y-70*s,12*s,70*s);ctx.fillStyle=color;
  [[0,-150,58],[-38,-115,44],[38,-115,44],[0,-105,50]].forEach(c=>{ctx.beginPath();ctx.arc(x+c[0]*s,y+c[1]*s,c[2]*s,0,7);ctx.fill()});ctx.restore()}
function drawBackground(){
  const ch=CHAPTERS[S.chapter],t=S.time;
  const key=S.mode==="menu"?"menu":(S.chapter===1?"moss":"bg"+S.chapter);
  if(photoReady(key)){
    const par=clamp(-(S.cam||0)*0.06,-160,0);
    const push=1+clamp(Math.hypot(S.vx,S.vy)/2600,0,0.16)+(S.mode==="play"?0.04:0);
    const pw=(W+140)*push,ph=(H+80)*push;
    drawPhotoCover(PHOTOS[key],par-(pw-W)/2,-(ph-H)/2+Math.sin(t*0.6)*4,pw,ph,S.chapter===2?0.42:0.5);
    // 中景樹影層：與玩家反向移動，製造真的走進森林的深度
    ctx.save();ctx.fillStyle="rgba(8,34,20,.34)";
    for(let i=0;i<7;i++){const tx=((i*W/6 - (S.cam||0)*0.38)%(W+220)+(W+220))%(W+220)-110;
      ctx.fillRect(tx-9,H*0.18,18,H*0.62);ctx.beginPath();ctx.arc(tx,H*0.16,54+(i%3)*16,0,7);ctx.fill()}
    ctx.restore();
    // 霧氣帶：緩慢橫移的半透明霧層
    ctx.save();for(let i=0;i<3;i++){const fy=H*(0.34+i*0.18),fx=((t*(9+i*5)+i*W*0.4)%(W*1.6))-W*0.3;
      const fg=ctx.createRadialGradient(fx,fy,10,fx,fy,W*0.42);
      fg.addColorStop(0,S.chapter===2?"rgba(190,200,255,.13)":"rgba(235,255,240,.16)");fg.addColorStop(1,"rgba(255,255,255,0)");
      ctx.fillStyle=fg;ctx.beginPath();ctx.ellipse(fx,fy,W*0.42,54+i*16,0,0,7);ctx.fill()}ctx.restore();
    // 電影感調色：上下漸層壓暗，中央留給角色與UI
    const g=ctx.createLinearGradient(0,0,0,H);
    g.addColorStop(0,S.chapter===2?"rgba(3,10,24,.42)":"rgba(6,32,20,.28)");
    g.addColorStop(0.45,"rgba(0,0,0,0)");
    g.addColorStop(1,S.chapter===2?"rgba(2,12,10,.62)":"rgba(5,28,17,.48)");
    ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    if(S.chapter<2){ctx.save();ctx.globalAlpha=0.14+0.05*Math.sin(t*0.8);ctx.fillStyle="#fff7cc";for(let i=0;i<3;i++){ctx.beginPath();const bx=W*(0.24+i*0.26)+Math.sin(t*0.25+i)*12;ctx.moveTo(bx,0);ctx.lineTo(bx+54,0);ctx.lineTo(bx+150,H*0.78);ctx.lineTo(bx+28,H*0.78);ctx.fill()}ctx.restore()}
  }else{
    const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,ch.sky[0]);g.addColorStop(1,ch.ground);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  }
  // 地面光暈小徑（不遮照片）
  ctx.fillStyle="rgba(255,230,160,.14)";ctx.beginPath();ctx.ellipse(W/2,groundY()+56,W*0.6,42,0,0,7);ctx.fill();
  // 螢火蟲/蝴蝶光點
  for(let i=0;i<(S.chapter===2?30:8);i++){const x=(i*173+t*(13+i%3*6))%(W+60)-30,y=H*0.3+Math.sin(t*1.6+i*1.9)*72+(i%4)*36;
    const a=S.chapter===2?0.3+0.7*Math.abs(Math.sin(t*2.1+i)):0.5;
    ctx.fillStyle=S.chapter===2?`rgba(255,230,109,${a})`:"rgba(255,243,176,.75)";ctx.shadowColor="#ffe66d";ctx.shadowBlur=S.chapter===2?15:7;
    ctx.beginPath();ctx.arc(x,y,S.chapter===2?3.4:2.6,0,7);ctx.fill();ctx.shadowBlur=0}
  S.restored.forEach((r,i)=>{const x=W*(0.14+i*0.15),y=groundY()-10;ctx.fillStyle="#ffe66d";ctx.shadowColor="#ffe66d";ctx.shadowBlur=18;ctx.beginPath();ctx.arc(x,y-54,6,0,7);ctx.fill();ctx.shadowBlur=0});
}
/* 玩家本體移動 v29：無卡片、無金框、無名牌。立繪以羽化剪影裁切呈現角色本體，
   方向翻轉、走路起伏與傾斜、呼吸、地面影子隨起伏縮放、踏葉塵粒，操作流暢。 */
const dust=[];
function spawnDust(x,y,face,sprint){
  dust.push({x:x-face*18,y:y-2,vx:-face*(26+Math.random()*36),vy:-(14+Math.random()*30),
    r:(sprint?5:3.4)+Math.random()*4,life:1});
  if(dust.length>42)dust.shift();
}
function drawDust(dt){
  for(let i=dust.length-1;i>=0;i--){const d=dust[i];
    d.life-=dt*1.7;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=46*dt;d.r+=dt*7;
    if(d.life<=0){dust.splice(i,1);continue}
    ctx.save();ctx.globalAlpha=0.34*d.life;ctx.fillStyle="#e8dcc0";
    ctx.beginPath();ctx.ellipse(d.x,d.y,d.r,d.r*0.55,0,0,7);ctx.fill();ctx.restore()}
}
/* 角色剪影路徑：圓頭、肩、身體下襬收至雙腳，像手遊角色本體而非卡片 */
function bodyPath(w,hh){
  ctx.beginPath();
  ctx.moveTo(0,-hh);
  ctx.bezierCurveTo(w*0.34,-hh, w*0.46,-hh*0.86, w*0.44,-hh*0.70);
  ctx.bezierCurveTo(w*0.50,-hh*0.52, w*0.47,-hh*0.30, w*0.34,-hh*0.13);
  ctx.bezierCurveTo(w*0.26,-hh*0.04, w*0.14,0, 0,0);
  ctx.bezierCurveTo(-w*0.14,0, -w*0.26,-hh*0.04, -w*0.34,-hh*0.13);
  ctx.bezierCurveTo(-w*0.47,-hh*0.30, -w*0.50,-hh*0.52, -w*0.44,-hh*0.70);
  ctx.bezierCurveTo(-w*0.46,-hh*0.86, -w*0.34,-hh, 0,-hh);
  ctx.closePath();
}
let lastStepPhase=0;
/* V33 實際走路版：等比例繪製（不拉寬、不擠壓），步伐由實際移動距離驅動（loop 內以位移推進 S.walk），
   身體上下起伏＋左右重心擺動＋雙腳交替踏步，看起來真的在走，不是滑動。 */
function drawExplorer(x,y,s,walk,face){
  const h=hero();
  const speed=Math.hypot(S.vx||0,S.vy||0);
  const moving=S.mode==="play"&&speed>24;
  const sprinting=moving&&speed>330;
  // 等比例：高度固定，寬度依立繪裁切區原比例推算，角色永遠不變形
  const hh=286*s;
  let w=hh*0.42,crop=null;
  if(photoReady(h.img)){
    const im=PHOTOS[h.img],iw=im.naturalWidth,ih=im.naturalHeight;
    crop={im,sx:iw*0.07,sy:ih*0.015,sw:iw*0.86,sh:ih*0.955};
    w=hh*(crop.sw/crop.sh);
  }
  // 走路起伏：每一步身體先沉後升（phase 0/π 為落腳最低點）；待機只有輕微呼吸
  const bob=moving?Math.abs(Math.sin(walk))*(sprinting?11:7.5)*s:Math.sin(S.time*2.1)*2.6*s;
  // 重心左右擺動（繞腳底剛體旋轉，不拉伸）＋衝刺時固定前傾
  const sway=moving?Math.sin(walk)*0.024+(sprinting?0.045*face:0.012*face):Math.sin(S.time*1.4)*0.008;
  const shiftX=moving?Math.sin(walk)*3.2*s:0;
  // 踏步塵粒：每半個步伐週期（落腳瞬間）揚起落葉塵
  if(moving){const ph=Math.floor(walk/Math.PI);
    if(ph!==lastStepPhase){lastStepPhase=ph;spawnDust(x,y,face,sprinting);spawnDust(x,y+2,face,sprinting)}}
  drawDust(1/60);
  // 地面影子：身體升起時影子縮小變淡，落腳時放大
  const air=clamp(bob/(11*s),0,1);
  ctx.save();
  ctx.fillStyle=`rgba(0,0,0,${0.42-0.15*air})`;
  ctx.beginPath();ctx.ellipse(x,y+7,(52-12*air)*s,(11-2.5*air)*s,0,0,7);ctx.fill();
  const glow=ctx.createRadialGradient(x,y+4,6,x,y+4,105*s);
  glow.addColorStop(0,"rgba(255,230,109,.24)");glow.addColorStop(1,"rgba(255,230,109,0)");
  ctx.fillStyle=glow;ctx.beginPath();ctx.ellipse(x,y+5,105*s,30*s,0,0,7);ctx.fill();
  ctx.restore();
  // V34 走路分鏡圖：5 角色各 4 幀逐幀循環（AI 生成分鏡、去背對齊腳底），等比例不變形
  const walkKey="walk"+h.id[0].toUpperCase()+h.id.slice(1);
  if(photoReady(walkKey)){
    const im=PHOTOS[walkKey],cellW=im.naturalWidth/4;
    const frameFloat=moving?walk/(Math.PI/2):1;
    const frame=Math.floor(frameFloat)%4,nextFrame=(frame+1)%4,blend=moving?clamp((frameFloat-Math.floor(frameFloat)-0.55)/0.45,0,1):0;
    const dh=264*s,dw=dh*(cellW/im.naturalHeight);
    const bobS=moving?Math.abs(Math.sin(walk))*(sprinting?8:5)*s:Math.sin(S.time*2.1)*2.2*s;
    const lean=moving?clamp((S.vx||0)/2600,-0.10,0.10)+(sprinting?0.05*face:0):0;
    const flip=S.faceSmooth==null?face:clamp(S.faceSmooth,-1,1);
    // 速度感：衝刺時身後風紋（第三視角看得見移動速度）
    if(sprinting){ctx.save();ctx.strokeStyle="rgba(255,243,190,.55)";ctx.lineWidth=2.4*s;ctx.lineCap="round";
      for(let i=0;i<4;i++){const ly=y-(46+i*44)*s-Math.sin(S.time*18+i)*4,lx=x-face*(dw*0.42+((S.time*520+i*47)%70)*s);
        ctx.globalAlpha=0.25+0.5*(1-((S.time*520+i*47)%70)/70);
        ctx.beginPath();ctx.moveTo(lx,ly);ctx.lineTo(lx-face*(34+18*Math.sin(S.time*9+i))*s,ly);ctx.stroke()}
      ctx.restore()}
    ctx.save();ctx.translate(x+shiftX,y-bobS);ctx.rotate(lean);ctx.scale(flip===0?face:flip,1);
    ctx.shadowColor="rgba(6,24,14,.55)";ctx.shadowBlur=10*s;ctx.shadowOffsetY=4*s;
    ctx.drawImage(im,frame*cellW,0,cellW,im.naturalHeight,-dw/2,-dh,dw,dh);
    if(blend>0){ctx.globalAlpha=blend;ctx.drawImage(im,nextFrame*cellW,0,cellW,im.naturalHeight,-dw/2,-dh,dw,dh);ctx.globalAlpha=1}
    ctx.restore();
    return;
  }
  // 雙腳交替踏步：前腳伸出落下、後腳抬起跟上（畫在衣襬下，只露鞋尖與腳跟）
  if(moving){
    const stride=(sprinting?37:27)*s,liftMax=(sprinting?15:10)*s;
    for(let i=0;i<2;i++){
      const ph=walk+i*Math.PI;
      const fx=x+shiftX+face*Math.sin(ph)*stride+(i?8:-8)*s;
      const lift=Math.max(0,Math.cos(ph))*liftMax;
      const fy=y+3-lift;
      ctx.save();ctx.translate(fx,fy);ctx.rotate(face*(lift>2?-0.28:0.05));
      ctx.fillStyle=i?"rgba(24,16,10,.95)":"rgba(38,26,16,.95)";
      ctx.beginPath();ctx.ellipse(face*7*s,0,15*s,5.5*s,0,0,7);ctx.fill();
      ctx.fillStyle="rgba(255,220,150,.35)";
      ctx.beginPath();ctx.ellipse(face*15*s,-1.5*s,6*s,2.4*s,0,0,7);ctx.fill();
      ctx.restore();
      // 落腳接觸影：腳越低影越實
      ctx.save();ctx.fillStyle=`rgba(0,0,0,${0.30*(1-lift/liftMax)})`;
      ctx.beginPath();ctx.ellipse(fx+face*7*s,y+8,15*s,3.6*s,0,0,7);ctx.fill();ctx.restore();
    }
  }
  // 角色本體：只做翻轉＋剛體擺動，scale 恆為 (±1,1)，比例不變
  ctx.save();ctx.translate(x+shiftX,y);ctx.rotate(sway);ctx.translate(0,-bob);ctx.scale(face,1);
  // 柔和外緣光暈（同尺寸剪影＋模糊，不做非等比縮放）
  ctx.save();ctx.shadowColor="rgba(6,24,14,.85)";ctx.shadowBlur=16*s;
  bodyPath(w,hh);ctx.fillStyle="rgba(10,34,20,.55)";ctx.fill();ctx.restore();
  ctx.save();bodyPath(w,hh);ctx.clip();
  if(crop){
    ctx.drawImage(crop.im,crop.sx,crop.sy,crop.sw,crop.sh,-w/2,-hh,w,hh);
  }else{
    const g=ctx.createLinearGradient(0,-hh,0,0);g.addColorStop(0,h.color);g.addColorStop(1,"#081c15");
    ctx.fillStyle=g;ctx.fillRect(-w/2,-hh,w,hh);
  }
  // 底部融入地面：下襬漸隱進草地（腳步在漸隱層下交替露出）
  const fade=ctx.createLinearGradient(0,-hh*0.20,0,0);
  fade.addColorStop(0,"rgba(8,28,18,0)");fade.addColorStop(1,"rgba(8,28,18,.5)");
  ctx.fillStyle=fade;ctx.fillRect(-w/2,-hh*0.20,w,hh*0.20);
  // 側邊輪廓光：朝向面亮、背面暗，立體感
  const rim=ctx.createLinearGradient(-w/2,0,w/2,0);
  rim.addColorStop(0,"rgba(0,0,0,.26)");rim.addColorStop(0.55,"rgba(0,0,0,0)");rim.addColorStop(1,"rgba(255,240,190,.18)");
  ctx.fillStyle=rim;ctx.fillRect(-w/2,-hh,w,hh);
  ctx.restore();
  ctx.restore();
}
function drawNPC(x,y,s,t){
  const ch=CHAPTERS[S.chapter],bob=Math.sin(t*2.2)*5*s;
  ctx.save();ctx.fillStyle="rgba(0,0,0,.38)";ctx.beginPath();ctx.ellipse(x,y+6,86*s,13*s,0,0,7);ctx.fill();ctx.restore();
  // 金色光柱
  ctx.save();ctx.globalAlpha=0.20+0.10*Math.sin(t*3);ctx.fillStyle=ch.accent;
  ctx.beginPath();ctx.moveTo(x-16*s,y-238*s);ctx.lineTo(x+16*s,y-238*s);ctx.lineTo(x+52*s,y);ctx.lineTo(x-52*s,y);ctx.fill();ctx.restore();
  const key="npc"+S.chapter,r=74*s,cy=y-96*s+bob;
  ctx.save();
  ctx.shadowColor="rgba(0,0,0,.55)";ctx.shadowBlur=26;ctx.shadowOffsetY=10;
  ctx.beginPath();ctx.arc(x,cy,r+7*s,0,7);ctx.fillStyle="rgba(8,32,20,.92)";ctx.fill();
  ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  ctx.beginPath();ctx.arc(x,cy,r,0,7);ctx.clip();
  if(photoReady(key))drawPhotoCover(PHOTOS[key],x-r,cy-r,r*2,r*2,0.45);
  else{ctx.fillStyle=ch.mid;ctx.fillRect(x-r,cy-r,r*2,r*2);ctx.font=`800 ${64*s}px sans-serif`;ctx.textAlign="center";ctx.fillStyle="#fff3b0";ctx.fillText(ch.npc[0],x,cy+22*s)}
  const vg=ctx.createLinearGradient(0,cy-r,0,cy+r);vg.addColorStop(0,"rgba(255,255,255,.10)");vg.addColorStop(0.7,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.28)");
  ctx.fillStyle=vg;ctx.fillRect(x-r,cy-r,r*2,r*2);
  ctx.restore();
  ctx.save();ctx.beginPath();ctx.arc(x,cy,r+3*s,0,7);ctx.strokeStyle="rgba(255,209,102,.95)";ctx.lineWidth=3*s;ctx.stroke();
  ctx.beginPath();ctx.arc(x,cy,r+9*s,0,7);ctx.strokeStyle="rgba(255,243,176,.35)";ctx.lineWidth=1.6*s;ctx.stroke();ctx.restore();
  ctx.font="800 15px 'Noto Sans TC',sans-serif";ctx.textAlign="center";
  const nm=ch.npc,nw=ctx.measureText(nm).width+28;
  ctx.fillStyle="rgba(6,26,16,.88)";ctx.beginPath();ctx.roundRect(x-nw/2,cy-r-42*s,nw,32,16);ctx.fill();
  ctx.strokeStyle="rgba(255,209,102,.9)";ctx.lineWidth=1.5;ctx.stroke();
  ctx.fillStyle="#fff3b0";ctx.fillText(nm,x,cy-r-42*s+21);
}
function drawSeeds(t){S.seedItems.forEach(sd=>{if(sd.taken)return;const sx=screenX(sd.x);if(sx<-110||sx>W+110)return;
  const y=groundY()-sd.dy+Math.sin(t*2.6+sd.ph)*8,pulse=0.5+0.5*Math.sin(t*3.4+sd.ph);
  ctx.save();
  // 地面光暈＋垂直光束（高級收集物：遠遠就看得到、走近有儀式感）
  const gy=groundY()+44,gg=ctx.createRadialGradient(sx,gy,2,sx,gy,54);
  gg.addColorStop(0,`rgba(255,230,150,${0.34+0.18*pulse})`);gg.addColorStop(1,"rgba(255,230,150,0)");
  ctx.fillStyle=gg;ctx.beginPath();ctx.ellipse(sx,gy,54,15,0,0,7);ctx.fill();
  const beam=ctx.createLinearGradient(0,y-64,0,gy);
  beam.addColorStop(0,"rgba(255,240,190,0)");beam.addColorStop(0.55,`rgba(255,230,150,${0.10+0.08*pulse})`);beam.addColorStop(1,"rgba(255,230,150,0)");
  ctx.fillStyle=beam;ctx.beginPath();ctx.moveTo(sx-7,y-58);ctx.lineTo(sx+7,y-58);ctx.lineTo(sx+20,gy);ctx.lineTo(sx-20,gy);ctx.closePath();ctx.fill();
  // 外層呼吸光暈
  const halo=ctx.createRadialGradient(sx,y,2,sx,y,46+10*pulse);
  halo.addColorStop(0,`rgba(255,246,200,${0.55+0.25*pulse})`);halo.addColorStop(0.45,"rgba(255,214,110,.28)");halo.addColorStop(1,"rgba(255,214,110,0)");
  ctx.fillStyle=halo;ctx.beginPath();ctx.arc(sx,y,46+10*pulse,0,7);ctx.fill();
  // 環繞粒子（3 顆繞行小光點）
  for(let i=0;i<3;i++){const a=t*2.2+sd.ph+i*2.094,ox=Math.cos(a)*30,oy=Math.sin(a)*13-2;
    ctx.fillStyle="rgba(255,243,190,.95)";ctx.shadowColor="#ffe9a8";ctx.shadowBlur=10;
    ctx.beginPath();ctx.arc(sx+ox,y+oy,2.6+Math.sin(t*5+i)*0.8,0,7);ctx.fill()}
  ctx.shadowBlur=0;
  // 水晶本體：菱形切面（左亮右深、上尖下尖）＋核心
  const cw=15+2*pulse,chh=25+3*pulse,tilt=Math.sin(t*1.8+sd.ph)*0.10;
  ctx.translate(sx,y);ctx.rotate(tilt);
  ctx.shadowColor="#ffdf8a";ctx.shadowBlur=26+14*pulse;
  const facet=(pts,fill)=>{ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);pts.slice(1).forEach(q=>ctx.lineTo(q[0],q[1]));ctx.closePath();ctx.fill()};
  facet([[0,-chh],[-cw,-chh*0.18],[0,chh*0.30]],"rgba(255,250,220,.96)");           // 左上亮面
  facet([[0,-chh],[cw,-chh*0.18],[0,chh*0.30]],"rgba(255,205,105,.94)");            // 右上金面
  facet([[-cw,-chh*0.18],[0,chh],[0,chh*0.30]],"rgba(240,180,80,.94)");             // 左下
  facet([[cw,-chh*0.18],[0,chh],[0,chh*0.30]],"rgba(205,145,55,.96)");              // 右下深面
  ctx.shadowBlur=0;
  ctx.strokeStyle="rgba(255,252,235,.95)";ctx.lineWidth=1.6;
  ctx.beginPath();ctx.moveTo(0,-chh);ctx.lineTo(cw,-chh*0.18);ctx.lineTo(0,chh);ctx.lineTo(-cw,-chh*0.18);ctx.closePath();ctx.stroke();
  ctx.beginPath();ctx.moveTo(-cw,-chh*0.18);ctx.lineTo(0,chh*0.30);ctx.lineTo(cw,-chh*0.18);ctx.moveTo(0,-chh);ctx.lineTo(0,chh*0.30);ctx.stroke();
  const core=ctx.createRadialGradient(0,-4,1,0,-2,13);
  core.addColorStop(0,"rgba(255,255,255,.98)");core.addColorStop(1,"rgba(255,230,150,0)");
  ctx.fillStyle=core;ctx.beginPath();ctx.arc(0,-2,13,0,7);ctx.fill();
  // 頂端芽葉（種子意象，保留但精緻化）
  ctx.fillStyle="#57cc99";ctx.beginPath();ctx.ellipse(8,-chh-3,9,4.6,-0.7,0,7);ctx.fill();
  ctx.fillStyle="#95d5b2";ctx.beginPath();ctx.ellipse(-7,-chh-1,7,3.8,0.7,0,7);ctx.fill();
  ctx.restore();
  // 星芒閃爍（週期性十字光）
  const tw=Math.max(0,Math.sin(t*2.2+sd.ph*2));
  if(tw>0.72){ctx.save();ctx.globalAlpha=(tw-0.72)/0.28;ctx.strokeStyle="#fff6d8";ctx.lineWidth=2;ctx.shadowColor="#ffe9a8";ctx.shadowBlur=12;
    const L=20;ctx.beginPath();ctx.moveTo(sx-L,y-6);ctx.lineTo(sx+L,y-6);ctx.moveTo(sx,y-6-L);ctx.lineTo(sx,y-6+L);ctx.stroke();ctx.restore()}
  // 名牌
  ctx.font="800 12px 'Noto Sans TC',sans-serif";ctx.textAlign="center";
  const tw2=ctx.measureText("光種子").width+20;
  ctx.fillStyle="rgba(6,26,16,.82)";ctx.beginPath();ctx.roundRect(sx-tw2/2,y+34,tw2,22,11);ctx.fill();
  ctx.strokeStyle="rgba(255,220,150,.75)";ctx.lineWidth=1;ctx.stroke();
  ctx.fillStyle="#ffeec2";ctx.fillText("光種子",sx,y+49)})}
function drawFirstPerson(t){
  // 第一視角 v20：清楚寬視野（拿掉望遠鏡黑框），只留輕微邊角暗角＋導引箭頭＋小手
  ctx.save();
  const vg=ctx.createRadialGradient(W/2,H*0.46,Math.min(W,H)*0.42,W/2,H*0.5,Math.max(W,H)*0.78);
  vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(4,20,12,.34)");
  ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  // 中央準心（小、不擋畫面）
  ctx.strokeStyle="rgba(255,243,176,.85)";ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(W/2,H*0.46,9,0,7);ctx.stroke();
  ctx.fillStyle="rgba(255,243,176,.9)";ctx.beginPath();ctx.arc(W/2,H*0.46,2.2,0,7);ctx.fill();
  // 守護者導引：方向箭頭＋距離牌
  const dx=npcX()-S.px,dist=Math.max(0,Math.round(Math.abs(dx)/8)),ch=CHAPTERS[S.chapter];
  const label=`${ch.npc} · ${dist}m ${dx>=0?"→":"←"}`;
  ctx.font="800 15px 'Noto Sans TC',sans-serif";const tw=ctx.measureText(label).width+28;
  ctx.fillStyle="rgba(8,32,20,.78)";ctx.beginPath();ctx.roundRect(W/2-tw/2,H*0.16,tw,34,17);ctx.fill();
  ctx.strokeStyle="rgba(255,209,102,.8)";ctx.lineWidth=1.5;ctx.stroke();
  ctx.fillStyle="#fff3b0";ctx.textAlign="center";ctx.fillText(label,W/2,H*0.16+22);
  // 底部小手（縮小、只在角落，不擋中央）
  const swing=Math.sin(S.walk)*10;
  ctx.fillStyle="#e76f51";ctx.beginPath();ctx.ellipse(W*0.06,H+26+swing,34,58,0.45,0,7);ctx.ellipse(W*0.94,H+26-swing,34,58,-0.45,0,7);ctx.fill();
  ctx.fillStyle="#ffd6a5";ctx.beginPath();ctx.ellipse(W*0.1,H-22+swing,19,14,0.45,0,7);ctx.ellipse(W*0.9,H-22-swing,19,14,-0.45,0,7);ctx.fill();
  ctx.restore();
}
function drawForeground(t){
  // 前景枝葉掠過：近景層移動最快，走動時像真的撥開枝葉闖進森林
  ctx.save();
  const near=-((S.cam||0)*0.72%(W+260));
  ctx.fillStyle="rgba(5,24,14,.94)";
  for(let i=0;i<9;i++){const lx=((i*W/7+near)%(W+260)+(W+260))%(W+260)-130;
    const sway=Math.sin(t*1.8+i*1.7)*9;
    ctx.beginPath();ctx.ellipse(lx+sway,-26,86,54,0.5,0,7);ctx.ellipse(lx+52+sway,-8,64,42,-0.4,0,7);ctx.fill();
    ctx.beginPath();ctx.ellipse(lx-sway,H+30,96,58,-0.5,0,7);ctx.fill()}
  ctx.restore();
  ctx.save();
  ctx.fillStyle="rgba(6,26,16,.9)";
  ctx.beginPath();ctx.moveTo(0,H);
  for(let x=0;x<=W;x+=26){const sway=Math.sin(t*1.6+x*0.05)*5;ctx.lineTo(x+sway,H-26-((x*37)%44));ctx.lineTo(x+13,H-8)}
  ctx.lineTo(W,H);ctx.fill();
  [[-18,1],[W+18,-1]].forEach(([x])=>{ctx.fillStyle="rgba(10,34,20,.92)";ctx.fillRect(x-26,0,52,H);
    ctx.fillStyle="rgba(20,60,36,.95)";for(let i=0;i<5;i++){ctx.beginPath();ctx.arc(x+(i%2?26:-26),60+i*130,44,0,7);ctx.fill()}});
  ctx.restore();
}
function drawScene(){
  ctx.clearRect(0,0,W,H);drawBackground();
  if(S.mode==="menu"||S.mode==="ending"){drawExplorer(W*0.3,groundY()+34,1.15*viewScale()/clamp(W/760,0.60,1),S.time*5,1);drawNPC(W*0.72,groundY()+30,1.05*viewScale()/clamp(W/760,0.60,1),S.time);return}
  // 環境引導：地面光點小徑指向守護者（不用文字箭頭也知道往哪走）
  // 探索點：發光石碑散布大地圖，走近解鎖小知識+10分
  LANDMARKS.forEach((lm,i)=>{const sx=screenX(landmarkX(i));if(sx<-90||sx>W+90)return;const done=S.visited[S.chapter+"-"+i];
    ctx.save();ctx.globalAlpha=done?0.45:0.9;ctx.fillStyle="rgba(20,50,34,.92)";ctx.strokeStyle=done?"rgba(160,200,170,.7)":"rgba(255,209,102,.95)";ctx.lineWidth=2;
    ctx.beginPath();ctx.roundRect(sx-26,groundY()-64,52,104,14);ctx.fill();ctx.stroke();
    ctx.fillStyle=done?"#b7e4c7":"#ffe9a8";ctx.shadowColor="#ffe66d";ctx.shadowBlur=done?0:14;
    ctx.beginPath();ctx.arc(sx,groundY()-34,9+Math.sin(S.time*3+i)*1.6,0,7);ctx.fill();ctx.shadowBlur=0;
    ctx.font="800 12px 'Noto Sans TC',sans-serif";ctx.textAlign="center";ctx.fillStyle="#fff3b0";ctx.fillText(lm[0],sx,groundY()+58);ctx.restore()});
  ctx.save();for(let i=1;i<=7;i++){const f=i/8,gx=screenX(S.px+(npcX()-S.px)*f),gy=groundY()+52+Math.sin(S.time*3+i)*4;
    ctx.globalAlpha=0.25+0.55*Math.abs(Math.sin(S.time*2.4-i*0.7));ctx.fillStyle="#ffe9a8";
    ctx.shadowColor="#ffe66d";ctx.shadowBlur=12;ctx.beginPath();ctx.arc(gx,gy,4.5,0,7);ctx.fill()}
  ctx.restore();
  drawInteractables();drawResidents();drawSeeds(S.time);
  const dist=Math.abs(npcX()-S.px);
  if(S.view==="first"){
    // NPC 放大置中偏向方位、種子與背景全可見，畫面清楚
    const scale=clamp(2.15-dist/460,0.95,2.15)*clamp(H/620,0.55,1); // 第一視角橫式同依高度縮放
    drawNPC(W/2+clamp((npcX()-S.px)*0.42,-W*0.34,W*0.34),groundY()+46,scale,S.time);
    drawFirstPerson(S.time);
  }else{
    // 第三視角 v20：柔和地面光圈＋角色放大＋前景景深，高級手遊感
    const pxs=screenX(S.px),nxs=screenX(npcX());
    const glow=ctx.createRadialGradient(pxs,groundY()+40,8,pxs,groundY()+40,150);
    glow.addColorStop(0,"rgba(255,230,109,.28)");glow.addColorStop(1,"rgba(255,230,109,0)");
    ctx.fillStyle=glow;ctx.beginPath();ctx.ellipse(pxs,groundY()+42,150,44,0,0,7);ctx.fill();
    if(nxs>-220&&nxs<W+220)drawNPC(nxs,groundY()+36,1.22*viewScale()/clamp(W/760,0.60,1),S.time);
    else{ // 守護者不在畫面內：邊緣金色光柱提示方向
      const ex=nxs<0?26:W-26;ctx.save();ctx.globalAlpha=0.55+0.3*Math.sin(S.time*3);ctx.fillStyle="#ffd166";
      ctx.beginPath();ctx.moveTo(ex,groundY()-170);ctx.lineTo(ex+(nxs<0?-16:16),groundY()-130);ctx.lineTo(ex,groundY()-90);ctx.closePath();ctx.fill();ctx.restore()}
    drawExplorer(pxs,groundY()+40+S.py,1.34*viewScale()*(1+S.py/900),S.walk,S.face); // 第三視角：往下走略放大；V38 橫式依高度縮放不擋HUD
    drawForeground(S.time);
  }
}

/* ---------- 遊戲流程 ---------- */
function show(id,on){$(id).classList.toggle("hidden",!on)}
function setMode(m){if(m!=="intro")stopVoice();if(m!=="play"){["quizModal","pauseModal","dialogue","infoModal","approachRing","interactModal"].forEach(id=>show(id,false));S.quizOpen=false;S.paused=false;S.dlgOpen=false;S.approach=0}S.mode=m;show("menu",m==="menu");show("ending",m==="ending");show("intro",m==="intro");show("charSelect",m==="char");show("hud",m==="play");show("controls",m==="play"&&S.playMode!=="quick");document.body.classList.toggle("quick-mode",S.playMode==="quick");updateHUD();if(typeof syncOrientation==="function")syncOrientation()}
function startGame(resume){
  audio();if(AC&&AC.state==="suspended")AC.resume().catch(()=>{});
  let saved=null;
  if(resume){try{saved=JSON.parse(store.get("forest-save")||"null")}catch(e){saved=null}}
  if(saved){Object.assign(S,saved);if(!S.pool||S.pool.length<2)S.pool=chapterPool(S.chapter);
    $("challengeToggle").checked=!!S.challenge;if(typeof setPlayMode==="function")setPlayMode(S.playMode);}
  else{resume=false;S.challenge=$("challengeToggle").checked;
    Object.assign(S,{chapter:0,qInChapter:0,answered:0,correct:0,score:0,seeds:0,combo:0,bestCombo:0,stamina:100,wrong:[],restored:[],achieved:{},keys:0,shield:false,hintFree:0,visited:{},skillLeft:hero().uses,xp:0,interactDone:{},cards:{},badges:{},bag:{}});S.pool=chapterPool(0)}
  if(!resume)S.px=spawnX();
  S.px=clamp(S.px||spawnX(),60,worldW()-60);S.cam=clamp(S.px-W*0.42,0,Math.max(0,worldW()-W));
  S.py=0;S.vx=0;S.vy=0;S.approach=0;S.paused=false;S.quizOpen=false;S.dlgOpen=false;S.interactOpen=false;S.nearInteract=null;S.xp=S.xp||0;S.interactDone=S.interactDone||{};S.cards=S.cards||{};S.badges=S.badges||{};S.bag=S.bag||{};S.exhausted=false;S._quizAnswered=false;
  makeSeeds();if(saved&&saved.seedTaken)saved.seedTaken.forEach((t,i)=>{if(S.seedItems[i])S.seedItems[i].taken=!!t});
  ["quizModal","pauseModal","dialogue","infoModal","approachRing","interactModal"].forEach(id=>show(id,false));
  if(S.playMode==="quick"){S.px=npcX()-330;S.cam=clamp(S.px-W*0.42,0,Math.max(0,worldW()-W))}setMode("play");showChapter(resume&&S.answered>0);startMusic();sfx("open");updateHUD();save();
}
function showChapter(skipDlg){const ch=CHAPTERS[S.chapter];$("chapterKicker").textContent=ch.kicker;$("chapterTitle").textContent=ch.name;
  const b=$("chapterBanner");b.classList.remove("hidden");b.style.animation="none";void b.offsetWidth;b.style.animation="";
  setTimeout(()=>b.classList.add("hidden"),2700);toast(ch.desc,3200);
  if(S.mode!=="play")return;
  if(S.playMode==="quick"){S.px=npcX()-330;S.cam=clamp(S.px-W*0.42,0,Math.max(0,worldW()-W));
    if(skipDlg)setTimeout(()=>{if(S.mode==="play"&&S.playMode==="quick")openQuiz()},650);
    else showDialogue(DIALOGUES[S.chapter],()=>openQuiz());}
  else if(!skipDlg)showDialogue(DIALOGUES[S.chapter])}
function openQuiz(){
  if(S.quizOpen||S.mode!=="play")return;
  if(!S.pool.length)S.pool=chapterPool(S.chapter);
  S.current=S.pool[S.qInChapter]||S.pool[0];S.hintStage=0;S.usedHint=false;S.hintPaid=0;S._quizAnswered=false;S.quizOpen=true;
  const ch=CHAPTERS[S.chapter];
  $("quizNpc").textContent=ch.npc+" 提問";
  if($("quizScene"))$("quizScene").textContent=ch.kicker+" · "+ch.name+(S.playMode==="quick"?" — 快速通關，答完直接下一題":" — 走近守護者，聽牠出題");
  drawArtCanvas($("quizArt"),"npc"+S.chapter,0.42);
  $("quizMeta").textContent=`${ch.name} · 第 ${S.answered+1} / 6 題 · 答對 +100${S.challenge?"（挑戰 +20）":""}，答錯 -30`;
  $("quizQuestion").textContent=S.current.q;
  $("quizFeedback").classList.add("hidden");$("nextBtn").classList.add("hidden");$("hintText").textContent="";
  $("hintBtn").disabled=false;$("hintBtn").textContent="松鼠跳跳提示（-20）";$("quizSkillBtn").disabled=S.skillLeft<=0;
  const box=$("quizOptions");box.innerHTML="";
  S.current.opts.forEach((opt,i)=>{const b=document.createElement("button");b.className="option";b.textContent="ABCD"[i]+". "+opt;b.disabled=true;
    b.addEventListener("click",()=>answer(i,b));box.appendChild(b)});
  show("quizModal",true);sfx("open");
  setTimeout(()=>{[...box.children].forEach(b=>b.disabled=false);if(box.firstChild)box.firstChild.focus()},600);
}
function answer(i,btn){
  if(!S.quizOpen||S._quizAnswered||btn.disabled)return;S._quizAnswered=true;$("quizSkillBtn").disabled=true;
  const ok=i===S.current.ans;
  [...$("quizOptions").children].forEach((b,j)=>{b.disabled=true;if(j===S.current.ans)b.classList.add("correct");else if(j===i)b.classList.add("wrong")});
  $("hintBtn").disabled=true;
  if(ok){S.correct++;S.combo++;S.bestCombo=Math.max(S.bestCombo,S.combo);
    let gain=100+(S.challenge?20:0)+(!S.usedHint&&S.challenge?10:0)+(S.combo>=2?(S.combo-1)*10:0)+(S.hero==='druid'?30:0);S.keys=Math.min(7,S.keys+1);
    S.score+=gain;gainXP(30);S.restored.push(S.chapter);floatNum("+"+gain,W/2,H*0.36);sfx("correct");
    if(S.combo>=4)achieve("combo4","四連擊大師");if(!S.usedHint)achieve("thinker","獨立推理者");
    $("quizFeedback").innerHTML=`答對了！解鎖一把光之鑰匙（${S.keys}/7），森林亮起一道光。<br>解說：${explainFor(S.current)}`;
  }else{S.combo=0;if(S.shield){S.shield=false;floatNum("土盾抵擋！",W/2,H*0.36,"#ffd166")}else{S.score=Math.max(0,S.score-30);floatNum("-30",W/2,H*0.36,"#ef476f")}sfx("wrong");
    S.wrong.push({q:S.current.q,ans:S.current.opts[S.current.ans],hint:explainFor(S.current)});
    $("quizFeedback").innerHTML=`差一點。正解是「${"ABCD"[S.current.ans]}. ${S.current.opts[S.current.ans]}」<br>解說：${explainFor(S.current)}`;
  }
  $("quizFeedback").classList.remove("hidden");
  const nb=$("nextBtn");nb.classList.remove("hidden");nb.textContent=S.answered>=5?"看結局 →":(S.playMode==="quick"?"下一題 →":"繼續冒險 →");
  setTimeout(()=>nb.focus(),80);updateHUD();
}
function nextAfterQuiz(){
  if(!S.quizOpen||!S._quizAnswered)return;S._quizAnswered=false;
  show("quizModal",false);S.quizOpen=false;S.answered++;S.qInChapter++;S.approach=0;S.px=Math.max(spawnX(),npcX()-460); // 同章第二題只退一小段，不重走整張地圖
  if(S.answered>=6){finishGame();return}
  if(S.qInChapter>=2){achieve("chap"+S.chapter,"完成"+CHAPTERS[S.chapter].name+" · 解鎖新區域");S.chapter++;S.qInChapter=0;S.pool=chapterPool(S.chapter);S.px=spawnX();S.cam=0;makeSeeds();showChapter();startMusic()}
  else if(S.playMode==="quick"){updateHUD();save();sfx("click");setTimeout(()=>{if(S.mode==="play"&&S.playMode==="quick")openQuiz()},450);return}
  updateHUD();save();sfx("click");
}
function finishGame(){
  if(S.answered>=6&&S.keys<7&&S.correct>=6)S.keys=7; /* 心之鑰匙：全對完成探索 */
  store.del("forest-save");setMode("ending");stopMusic();
  const win=S.correct>=4;
  $("endingKicker").textContent=win?"成功結局":"失敗結局 · 再接再厲";
  $("endingTitle").textContent=S.keys>=7?"七把鑰匙集滿！寶藏之門打開了":win?"森林重新亮起來了":"森林還在等你";
  $("endingText").textContent=win?(S.keys>=7?`你答對 ${S.correct}/6 題，三位守護者把光點交給你，你集滿七把鑰匙，打開寶藏之門，帶著森林的寶藏回到原本的世界。稱號：${S.correct===6?"森林守護大師":"光點守護者"}。`:`你答對 ${S.correct}/6 題，收集到 ${S.keys}/7 把鑰匙，森林重新亮起來了。稱號：${S.correct===5?"光點守護者":"森林小隊長"}。`):`你答對 ${S.correct}/6 題、收集到 ${S.keys}/7 把鑰匙，光點還差一點。看完錯題複習，再挑戰一次，你可以的。`;
  document.querySelectorAll(".action-btn").forEach(b=>b.classList.toggle("selected",b.dataset.action===S.action));
  $("endingStats").innerHTML=`<div>分數<br>${S.score}</div><div>答對<br>${S.correct}/6</div><div>鑰匙<br>${S.keys}/7</div><div>光種子<br>${S.seeds}/9</div><div>最高連擊<br>${S.bestCombo}</div><div>守護者等級<br>Lv.${levelOf()}</div><div>圖鑑卡<br>${Object.keys(S.cards||{}).length}/15</div><div>森林互動<br>${Object.keys(S.interactDone||{}).length}/15</div><div>完成模式<br>${S.playMode==="quick"?"快速通關":"探索模式"}</div>`;
  $("reviewBox").innerHTML=S.wrong.length?("<h3>錯題複習卡</h3>"+S.wrong.map(w=>`<p>題目：${w.q}<br>正解：${w.ans}<br>解說：${w.hint}</p>`).join("")):"<p>全對，沒有錯題！</p>";
  if(S.correct===6)achieve("perfect","全對守護者");
  if(S.seeds>=9)achieve("seeds","光種子全收集");
  if(S.challenge&&win)achieve("challenge","深林挑戰通關");
  sfx(win?"achieve":"wrong");
}
function collectCheck(){
  S.seedItems.forEach(sd=>{if(sd.taken)return;const py=groundY()+36+S.py,sdY=groundY()-sd.dy;
    if(Math.hypot(sd.x-S.px,sdY-py)<84){sd.taken=true;const full=S.seeds>=9;S.seeds=Math.min(9,S.seeds+1);S.score+=20;gainXP(6);S.stamina=clamp(S.stamina+18,0,100);if(S.stamina>=25)S.exhausted=false;
      floatNum("+20",screenX(sd.x),sdY-30);sfx("seed");toast(full?"光種子已集滿，體力回復":"收集光種子！體力回復");if(S.seeds===3)achieve("seed3","光種子收集者");updateHUD();save()}});
}
let lastTs=0,fpsAcc=0,fpsN=0;
function forestLoop(ts){
  requestAnimationFrame(forestLoop);
  const dt=Math.min(0.05,(ts-lastTs)/1000||0.016);lastTs=ts;stepGame(dt);
}
function stepGame(dt){
  S.time+=dt;
  if(S.mode==="play"&&!S.paused&&!S.quizOpen&&S.playMode!=="quick"){
    let ix=0,iy=0;
    if(keys.ArrowLeft||keys.KeyA)ix-=1;if(keys.ArrowRight||keys.KeyD)ix+=1;
    if(keys.ArrowUp||keys.KeyW)iy-=1;if(keys.ArrowDown||keys.KeyS)iy+=1;
    if(joy.active){ix+=joy.dx;iy+=joy.dy}
    const mag=Math.hypot(ix,iy);if(mag>1){ix/=mag;iy/=mag}
    // 高級手遊手感：搖桿推到底自動衝刺（原神/荒野亂鬥式）、衝刺輸入緩衝150ms
    const sprintBuf=performance.now()-sprintBufferAt<150;
    const sprint=(keys.ShiftLeft||keys.ShiftRight||keys.Space||sprintHeld||sprintBuf||joy.edge)&&mag>0.1&&!S.exhausted&&S.stamina>0;
    if(sprint&&!S._wasSprint)haptic(12);S._wasSprint=sprint;
    const speed=(sprint?445:268)*(S.hero==='squirrel'?1.35:1);
    // 非對稱加減速：起步快（約6幀到速）、停步更快（約3幀）、反向轉身加倍靈敏
    const tx=ix*speed,ty=iy*speed*0.55;
    const rateX=mag<0.05?22:((tx*S.vx<0)?26:16),rateY=mag<0.05?22:16;
    S.vx+=(tx-S.vx)*(1-Math.exp(-rateX*dt));S.vy+=(ty-S.vy)*(1-Math.exp(-rateY*dt));
    const ox=S.px,oy=S.py;
    S.px=clamp(S.px+S.vx*dt,60,worldW()-60);S.py=clamp(S.py+S.vy*dt,-90,54);
    if(Math.abs(S.vx)>18)S.face=S.vx>0?1:-1;
    S.faceSmooth=(S.faceSmooth==null?S.face:S.faceSmooth)+(S.face-(S.faceSmooth==null?S.face:S.faceSmooth))*(1-Math.exp(-14*dt)); // 轉身平滑，不瞬間翻面
    const moving=Math.hypot(S.vx,S.vy)>24;
    if(moving){const prevWalk=S.walk;const moved=Math.hypot(S.px-ox,(S.py-oy)*1.6);
      S.walk+=moved/(sprint?30:25); /* V37 步頻略提高，走路分鏡更看得見；仍由實際位移驅動不滑步 */
      if(Math.floor(S.walk/Math.PI)!==Math.floor(prevWalk/Math.PI))footstep(sprint);
      if(sprint)S.stamina-=dt*9*(S.challenge?1.6:1);else S.stamina=clamp(S.stamina+dt*2.5,0,100)}
    else S.stamina=clamp(S.stamina+dt*7,0,100);
    if(S.stamina<=0&&!S.exhausted){S.stamina=0;S.exhausted=true;toast("體力耗盡：慢走、停下休息或收集光種子回復",3000);sfx("wrong")}
    if(S.exhausted&&S.stamina>=25){S.exhausted=false;toast("體力回復，可以再衝刺了")}
    $("sprintBtn").classList.toggle("active",sprint);$("sprintBtn").classList.toggle("cool",S.exhausted);
    collectCheck();landmarkCheck();interactCheck();
    // 鏡頭預判：朝移動方向多看一點，衝刺看更遠；小死區避免鏡頭抖動
    const look=clamp(S.vx*0.30,-95,125);
    const camTarget=clamp(S.px-W*0.42+look,0,Math.max(0,worldW()-W));
    if(Math.abs(camTarget-S.cam)>5)S.cam+=(camTarget-S.cam)*(1-Math.exp(-(sprint?6.2:4.6)*dt));
    // 碰到動物出題：靠近且停留
    const dist=Math.hypot(npcX()-S.px,S.py);
    const near=dist<128;
    show("approachRing",near);
    if(near&&Math.hypot(S.vx,S.vy)<190){S.approach+=dt;$("approachFill").style.width=clamp(S.approach/0.55*100,0,100)+"%";
      if(S.approach>=0.55){show("approachRing",false);openQuiz()}}
    else{S.approach=Math.max(0,S.approach-dt*1.6);$("approachFill").style.width=clamp(S.approach/0.55*100,0,100)+"%";
      if(near&&performance.now()-(S._approachToastAt||0)>2600){S._approachToastAt=performance.now();toast("慢下來，停留在守護者身邊",1400)}}
    if(Math.floor(S.time*4)!==Math.floor((S.time-dt)*4))updateHUD();
  }
  drawScene();
}
requestAnimationFrame(forestLoop);
/* ---------- p5.js 真實使用：落葉與螢火蟲粒子層 ---------- */
function initP5(){
  if(typeof window.p5==="undefined")return;
  try{new window.p5(p=>{
    let parts=[];
    p.setup=()=>{const c=p.createCanvas(window.innerWidth,window.innerHeight);c.parent("p5layer");p.pixelDensity(1);
      for(let i=0;i<42;i++)parts.push({x:Math.random()*p.width,y:Math.random()*p.height,s:2+Math.random()*4,ph:Math.random()*6,sp:0.3+Math.random()*0.8})};
    p.windowResized=()=>p.resizeCanvas(window.innerWidth,window.innerHeight);
    p.draw=()=>{p.clear();const night=S.chapter===2&&S.mode!=="menu";
      parts.forEach(pt=>{pt.y+=pt.sp;pt.x+=Math.sin(p.frameCount*0.02+pt.ph)*0.7;
        if(pt.y>p.height+8){pt.y=-8;pt.x=Math.random()*p.width}
        if(night){p.noStroke();p.fill(255,230,109,120+100*Math.sin(p.frameCount*0.08+pt.ph));p.circle(pt.x,pt.y,pt.s)}
        else{p.noStroke();p.fill(149,213,178,110);p.ellipse(pt.x,pt.y,pt.s*2.2,pt.s)}})};
  })}catch(e){}
}

/* ---------- 操作 ---------- */
let sprintHeld=false,sprintBufferAt=0;
let inputMode=(window.matchMedia&&matchMedia("(pointer:coarse)").matches)?"touch":"keyboard";
function renderControlHint(){const t=inputMode==="touch";$("hintKeyboard").classList.toggle("hidden",t);$("hintTouch").classList.toggle("hidden",!t);document.body.classList.toggle("touch-mode",t);document.body.classList.toggle("kb-mode",!t)}
function setInputMode(m){if(inputMode!==m){inputMode=m;renderControlHint()}}
function markKey(code,on){document.querySelectorAll(`.keycap[data-key="${code}"]`).forEach(k=>k.classList.toggle("on",on))}
renderControlHint();
/* V38 橫式推薦、直式保留：不強制轉向。直式觸控只在主選單/選角顯示可關閉建議（記住選擇），
   轉橫式自動消失；轉向後 iOS viewport 需稍等才穩定，延遲再 resize 一次避免畫布尺寸錯誤。 */
function isLandscape(){return window.innerWidth>window.innerHeight}
function syncOrientation(){
  const land=isLandscape();
  document.body.classList.toggle("landscape",land);
  document.body.classList.toggle("portrait",!land);
  const hint=$("rotateHint");
  if(hint){
    const coarse=(window.matchMedia&&matchMedia("(pointer:coarse)").matches)||inputMode==="touch";
    const preGame=S.mode==="menu"||S.mode==="char";
    hint.classList.toggle("hidden",land||!coarse||!preGame||store.get("forest-rotate-dismissed")==="1");
  }
}
$("rotateDismiss").addEventListener("click",()=>{store.set("forest-rotate-dismissed","1");syncOrientation();toast("直式也能玩，橫式視野更寬")});
window.addEventListener("resize",syncOrientation);
window.addEventListener("orientationchange",()=>{syncOrientation();setTimeout(()=>{resize();syncOrientation()},120);setTimeout(()=>{resize();syncOrientation()},420)});
syncOrientation();
window.addEventListener("keydown",e=>{keys[e.code]=true;setInputMode("keyboard");markKey(e.code,true);
  if(S.mode==="play"&&["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"].includes(e.code))e.preventDefault();
  if(e.code==="Escape"&&!$("infoModal").classList.contains("hidden")){show("infoModal",false);sfx("click")}
  else if(e.code==="Escape"&&S.mode==="play")togglePause();
  if(e.code==="KeyV"&&S.mode==="play"&&!S.quizOpen)toggleView();
  if(e.code==="KeyE"&&S.mode==="play"&&!S.quizOpen&&!S.interactOpen)openInteract();
  if(e.code==="KeyQ"&&S.mode==="play"&&!S.quizOpen)showInfo("quests");
  if(S.quizOpen&&["Digit1","Digit2","Digit3","Digit4"].includes(e.code)){const i=+e.code.slice(-1)-1;const b=$("quizOptions").children[i];if(b&&!b.disabled)answer(i,b)}
  if(S.quizOpen&&["KeyA","KeyB","KeyC","KeyD"].includes(e.code)&&e.altKey){const i="ABCD".indexOf(e.code.slice(-1));const b=$("quizOptions").children[i];if(b&&!b.disabled)answer(i,b)}
  if(S.quizOpen&&e.code==="KeyH")useHint();
});
window.addEventListener("keyup",e=>{keys[e.code]=false;markKey(e.code,false)});
window.addEventListener("blur",()=>{Object.keys(keys).forEach(c=>{keys[c]=false;markKey(c,false)})});
document.querySelectorAll("#dpad button").forEach(b=>{
  const code={up:"ArrowUp",down:"ArrowDown",left:"ArrowLeft",right:"ArrowRight"}[b.dataset.dir];
  const on=e=>{e.preventDefault();keys[code]=true;b.classList.add("pressed");haptic(6)},off=()=>{keys[code]=false;b.classList.remove("pressed")};
  b.addEventListener("pointerdown",on);b.addEventListener("pointerup",off);b.addEventListener("pointerleave",off);b.addEventListener("pointercancel",off);
});
$("sprintBtn").addEventListener("pointerdown",e=>{e.preventDefault();sprintHeld=true;sprintBufferAt=performance.now();haptic(10);$("sprintBtn").classList.add("pressed")});
["pointerup","pointerleave","pointercancel"].forEach(ev=>$("sprintBtn").addEventListener(ev,()=>{sprintHeld=false;$("sprintBtn").classList.remove("pressed")}));
canvas.addEventListener("contextmenu",e=>e.preventDefault());
canvas.addEventListener("pointerdown",e=>{
  if(e.pointerType==="touch"||e.pointerType==="pen")setInputMode("touch");
  if(S.mode!=="play"||S.quizOpen||S.paused||joy.active)return;
  // 高級手遊分工：觸控左手移動（左68%）、右手按鈕；頂部HUD區不觸發搖桿。滑鼠可全畫面拖曳。
  if(e.pointerType!=="mouse"&&(e.clientX>window.innerWidth*0.68||e.clientY<(window.innerHeight<560?64:104)))return;
  e.preventDefault();
  try{canvas.setPointerCapture(e.pointerId)}catch(err){}
  joy.active=true;joy.id=e.pointerId;joy.ox=e.clientX;joy.oy=e.clientY;joy.dx=0;joy.dy=0;joy.mag=0;joy.edge=false;
  const j=$("joystick");j.classList.remove("hidden","edge");j.style.left=(e.clientX-64)+"px";j.style.top=(e.clientY-64)+"px";
  $("joyKnob").style.transform="translate(-50%,-50%)";
});
window.addEventListener("pointermove",e=>{
  if(!joy.active||e.pointerId!==joy.id)return;
  let dx=e.clientX-joy.ox,dy=e.clientY-joy.oy;const d=Math.hypot(dx,dy),max=58;
  // 動態跟隨：拇指滑出邊緣時中心跟著走，輸入永遠不斷線
  if(d>max){joy.ox+=dx/d*(d-max);joy.oy+=dy/d*(d-max);dx=e.clientX-joy.ox;dy=e.clientY-joy.oy;
    const j=$("joystick");j.style.left=(joy.ox-64)+"px";j.style.top=(joy.oy-64)+"px"}
  const dead=8,dd=Math.hypot(dx,dy);
  if(dd<dead){joy.dx=0;joy.dy=0;joy.mag=0}else{const m=clamp((dd-dead)/(max-dead),0,1);
    const curve=m*(0.62+0.38*m); // 反應曲線：小推微調、大推全速
    joy.mag=curve;joy.dx=dx/dd*curve;joy.dy=dy/dd*curve}
  const edge=joy.mag>0.90; // 推到底＝自動衝刺
  if(edge&&!joy.edge)haptic(14);
  joy.edge=edge;$("joystick").classList.toggle("edge",edge);
  const kx=dd>0?dx/dd*Math.min(dd,max):0,ky=dd>0?dy/dd*Math.min(dd,max):0;
  $("joyKnob").style.transform=`translate(calc(-50% + ${kx}px),calc(-50% + ${ky}px)) scale(${edge?1.14:1})`;
});
function joyEnd(e){if(e.pointerId!==joy.id)return;joy.active=false;joy.dx=0;joy.dy=0;joy.mag=0;joy.edge=false;$("joystick").classList.add("hidden");$("joystick").classList.remove("edge")}
window.addEventListener("pointerup",joyEnd);window.addEventListener("pointercancel",joyEnd);
function toggleView(){S.view=S.view==="first"?"third":"first";store.set("forest-view",S.view);toast(S.view==="first"?"第一視角：寬視野看森林":"第三視角：看見夥伴");sfx("click");updateHUD()}
function togglePause(force){if(S.mode!=="play")return;S.paused=force!=null?force:!S.paused;show("pauseModal",S.paused);if(S.paused)save();sfx("click")}
function toggleSound(){S.sound=!S.sound;store.set("forest-sound",S.sound?"on":"off");if(S.sound){startMusic();sfx("click")}else stopMusic();updateHUD()}
function useHint(){
  if(!S.quizOpen||S.hintStage>=3)return;
  S.usedHint=true;S.hintStage++;
  const costs=[8,6,6];let freeHint=false;if(S.hintFree>0){S.hintFree--;freeHint=true}else{const c=Math.min(costs[S.hintStage-1],S.score);S.score-=c;S.hintPaid+=c}
  const stages=[`跳跳：「${S.current.hint}」`,
    `跳跳：「先刪掉最不可能的兩個選項，再比較剩下兩個的因果關係。」`,
    `跳跳：「把題目關鍵詞和每個選項對照，能完整解釋因果關係的那個就是答案。」`];
  $("hintText").textContent=stages[S.hintStage-1]+(freeHint?"（月光咒語：本次免費）":`（合計已扣 ${S.hintPaid}/20 分）`);
  if(S.hintStage>=3)$("hintBtn").disabled=true;
  sfx("seed");updateHUD();
}
function showInfo(kind){
  const data={
   how:["玩法與教學目標","教學目標（國中自然）：理解森林溪流、巨木苔蘚與螢火蟲棲地的生態關係，練習情境推理與證據判斷。<br>學習方式：走近動物守護者答題（每位2題共6題），答錯看解說、可用松鼠提示，錯題在結局複習。<br>移動：手機左手按住左半畫面拖曳搖桿（推到底自動衝刺），右手按衝刺鈕；電腦方向鍵／WASD 移動，空白鍵（或 Shift）衝刺。<br>碰到動物出題：走近守護者並停留一下，題目就會出現。每位守護者 2 題，共 6 題。<br>視角：右上角切換第一／第三視角（鍵盤 V）。<br>收集光種子 +20 分並回復體力；答對 +100，答錯 -30，連擊有加分。<br>開放探索：靠近發光物件或森林居民按「互動」（電腦 E 鍵），完成觀察、分類、配對、節奏與情境抉擇小遊戲，獲得經驗值、圖鑑卡與背包道具；按 Q 或「任務」看支線進度。傳送石可快速往返地圖兩端。<br>松鼠跳跳三階段提示合計 -20 分。<br>答對 4 題以上成功結局，結局可下載證書。"],
   map:["地圖（V37 大地圖）","第一章 溪流森林 — 台灣藍鵲博士<br>第二章 巨木苔蘚林 — 穿山甲爺爺<br>第三章 螢火蟲星空林 — 螢火蟲奶奶<br><br>每章地圖約 4400px：沿路有探索石碑、光種子、森林居民、互動物件與傳送石。跟著羅盤、金色光柱與小地圖走；累了就用傳送石快速移動。"],
   quests:["任務日誌",questLogHTML()],
   bag:["守護者背包",bagHTML()],
   codex:["生態圖鑑（真實照片）",`<div class="codex-grid">${[["npc0","台灣藍鵲","台灣特有種，成群合作育雛，長尾羽是招牌。"],["npc1","穿山甲","夜行性，靠嗅覺找白蟻，挖洞翻鬆土壤。"],["npc2","黑翅螢","閃光是求偶訊號，幼蟲需要乾淨潮濕棲地。"],["squirrel","赤腹松鼠","提示角色跳跳的原型，愛吃野果。"]].map(a=>`<figure><canvas class="codex-art" data-photo="${a[0]}" width="420" height="320" role="img" aria-label="${a[1]}"></canvas><figcaption><b>${a[1]}</b><br>${a[2]}</figcaption></figure>`).join("")}</div><p class="hint-text">照片來源：Wikimedia Commons（CC BY／CC BY-SA／CC0），作者與連結見素材來源檔；背景為魚路古道溪流、阿里山森林、螢火蟲夜林。</p>`]
  }[kind];
  $("infoTitle").textContent=data[0];$("infoBody").innerHTML=data[1];
  document.querySelectorAll("#infoBody canvas[data-photo]").forEach(cv=>drawArtCanvas(cv,cv.dataset.photo,0.42));
  show("infoModal",true);sfx("click");
}
/* ---------- 證書 ---------- */
function certCanvas(){
  const c=document.createElement("canvas");c.width=1200;c.height=850;const x=c.getContext("2d");
  const g=x.createLinearGradient(0,0,0,850);g.addColorStop(0,"#1b4332");g.addColorStop(1,"#081c15");x.fillStyle=g;x.fillRect(0,0,1200,850);
  x.strokeStyle="#ffd166";x.lineWidth=6;x.strokeRect(36,36,1128,778);
  x.fillStyle="#fff3b0";x.textAlign="center";x.font="900 64px 'Noto Sans TC',sans-serif";x.fillText("山海光點 · 森林守護證書",600,150);
  x.font="700 34px 'Noto Sans TC',sans-serif";x.fillStyle="#95d5b2";
  const name=($("certName").value||"森林守護者").trim();
  x.fillText(name,600,250);
  x.fillStyle="#f4f7e8";x.font="400 30px 'Noto Sans TC',sans-serif";
  x.fillText(`完成森林守護任務：答對 ${S.correct}/6 題 · 分數 ${S.score} · 鑰匙 ${S.keys}/7 · 光種子 ${S.seeds}/9`,600,340);
  x.fillText(`稱號：${S.correct===6?"森林守護大師":S.correct>=4?"光點守護者":"森林小隊長"} · ${S.playMode==="quick"?"快速通關模式":"探索模式"}`,600,410);
  x.fillText(`今日守護行動：${S.action}`,600,490);
  x.fillText(new Date().toLocaleDateString("zh-TW"),600,580);
  x.font="400 24px 'Noto Sans TC',sans-serif";x.fillStyle="#b7e4c7";
  x.fillText("國中生自然與永續教學遊戲 · p5.js",600,680);
  return c;
}
function downloadCert(){try{const a=document.createElement("a");a.download="山海光點_森林守護證書.png";a.href=certCanvas().toDataURL("image/png");a.click();toast("證書已下載")}catch(e){toast("此裝置不支援證書下載")}}
/* 自動寄證書：部署 apps-script/Code.gs 後，把 Web App /exec 網址填入下一行（見 apps-script/設定說明.md）。 */
const CERT_MAIL_ENDPOINT="";
const CERT_MAIL_TOKEN="";
let certMailSending=false;
async function mailCert(){
  const email=$("certEmail").value.trim();
  if(!email){toast("請先輸入要寄送的 Email");return}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){toast("Email 格式不正確");return}
  if(!CERT_MAIL_ENDPOINT){toast("自動寄信尚未完成設定，請先下載證書");downloadCert();return}
  if(certMailSending)return;
  certMailSending=true;const btn=$("certMail");const oldText=btn?btn.textContent:"";
  if(btn){btn.disabled=true;btn.textContent="寄送中…"}
  try{
    const imageBase64=certCanvas().toDataURL("image/png").split(",")[1];
    const res=await fetch(CERT_MAIL_ENDPOINT,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({token:CERT_MAIL_TOKEN,email,name:($("certName").value||"森林守護者").trim(),correct:S.correct,score:S.score,keys:S.keys,seeds:S.seeds,action:S.action,mode:S.playMode,imageBase64})});
    const data=await res.json().catch(()=>({}));
    if(!res.ok||data.ok!==true)throw new Error(data.error||("HTTP "+res.status));
    toast("證書已自動寄到 "+email);
  }catch(e){toast("自動寄送失敗，請改下載證書");downloadCert()}
  finally{certMailSending=false;if(btn){btn.disabled=false;btn.textContent=oldText||"自動寄送證書"}}
}
async function shareResult(){
  const text=`我在《山海光點：森林守護任務》答對 ${S.correct}/6 題，分數 ${S.score}！`;
  try{if(navigator.share){await navigator.share({title:"山海光點：森林守護任務",text})}else{await navigator.clipboard.writeText(text);toast("成果文字已複製")}}catch(e){toast("分享未完成，可以截圖成果或下載證書")}
}
/* ---------- V37 教學手遊開放探索：互動/NPC/支線/小遊戲/圖鑑/背包/等級 ----------
   設計依據：任務與即時回饋、收集徽章、情境化小遊戲、探索興趣點多樣化（見版本紀錄來源）。 */
const INTERACTS=[
 // 第一章 溪流森林
 {ch:0,f:0.14,type:"observe",icon:"觀",name:"溪畔觀察站",card:"溪流植被帶",item:"觀察筆記",xp:18,score:30,
  text:"站在溪邊觀察：哪一種做法最能保護溪流生物？",opts:["保留溪畔草木，讓根系穩住土壤","把溪邊草全除掉，比較整齊","在溪裡洗車，順便降溫"],ans:0,
  explain:"溪畔植被能減緩水流、過濾泥沙，也是許多生物的棲地與食物來源。"},
 {ch:0,f:0.30,type:"sort",icon:"分",name:"淨溪分類站",card:"垃圾分類",item:"淨溪手套",xp:22,score:40,
  text:"把溪邊撿到的東西分好類，森林才不會受傷。",explain:"分類回收能減少垃圾進入溪流；廚餘與落葉可回歸自然循環，但塑膠與金屬必須帶走處理。"},
 {ch:0,f:0.47,type:"resident",icon:"談",name:"小白鷺的煩惱",card:"白鷺棲地",item:"羽毛書籤",xp:18,score:30,
  text:"小白鷺說：「我每天在淺灘找魚吃，可是最近水變濁了。」你怎麼回應？",opts:["一起找找上游是不是有人亂倒廢水","叫牠換一條溪就好","丟麵包給牠吃飽"],ans:0,
  explain:"水變濁常和上游排放、泥沙沖刷有關。先找原因、通報與改善，比餵食更能真正幫助野生動物。"},
 {ch:0,f:0.63,type:"match",icon:"配",name:"溪流配對石",card:"溪流食物網",item:"食物網圖卡",xp:24,score:45,
  text:"把生物和牠在溪流裡的角色配起來。",explain:"落葉餵養水生昆蟲，昆蟲是魚的食物，魚再成為鳥的食物——這就是食物網。"},
 {ch:0,f:0.79,type:"plant",icon:"種",name:"護岸植栽區",card:"原生植物",item:"原生種子袋",xp:20,score:35,
  text:"要種下護岸植物，你選哪一種？",opts:["當地原生的草木","外來快速生長、會排擠別人的植物","塑膠假草，不用澆水"],ans:0,
  explain:"原生植物適應當地氣候，也提供本地昆蟲與鳥類食物；外來種可能擴散排擠原生生態。"},
 {ch:0,f:0.84,type:"portal",icon:"門",name:"月光傳送石",card:"",item:"",xp:0,score:0,
  text:"女巫師留下的傳送石，摸一下就能回到森林入口，省下走路時間。",explain:""},
 // 第二章 巨木苔蘚林
 {ch:1,f:0.14,type:"observe",icon:"觀",name:"巨木年輪站",card:"巨木年輪",item:"年輪拓印",xp:18,score:30,
  text:"巨木的年輪寬窄不一，這告訴我們什麼？",opts:["每年的雨水與生長條件不同","樹每年都會換衣服","年輪只是裝飾"],ans:0,
  explain:"年輪記錄了樹木歷年的生長速度，科學家能從中讀出過去的氣候變化。"},
 {ch:1,f:0.30,type:"resident",icon:"談",name:"樹蛙的夜話",card:"樹蛙棲地",item:"夜間觀察燈",xp:18,score:30,
  text:"樹蛙說：「我們住在潮濕的樹洞和葉片上，最怕乾燥和農藥。」你會怎麼做？",opts:["保持林下潮濕，減少農藥使用","把樹洞填起來比較乾淨","抓回家養在乾盒子裡"],ans:0,
  explain:"兩棲類皮膚會呼吸，對乾燥與污染特別敏感，保護潮濕棲地是關鍵。"},
 {ch:1,f:0.47,type:"sort",icon:"分",name:"林間清理站",card:"森林廢棄物",item:"登山夾",xp:22,score:40,
  text:"登山步道旁散落著垃圾，幫忙分類帶下山。",explain:"在山林裡「無痕山林」原則：帶走所有垃圾，連果皮也要帶走，避免改變動物覓食習慣。"},
 {ch:1,f:0.63,type:"match",icon:"配",name:"苔蘚配對石",card:"苔蘚與水分",item:"苔蘚標本卡",xp:24,score:45,
  text:"把森林角色和功能配起來。",explain:"苔蘚留水、真菌分解、倒木供養新生命——森林靠分工合作循環養分。"},
 {ch:1,f:0.79,type:"plant",icon:"種",name:"小苗復育區",card:"森林復育",item:"小苗盆栽",xp:20,score:35,
  text:"復育區要種小苗，哪個做法最好？",opts:["種原生樹種，保留周邊倒木與落葉","把地面清得乾乾淨淨再種","只種同一種長最快的樹"],ans:0,
  explain:"多樣化的原生樹種加保留倒木落葉，能重建完整的森林生態，而不是單一樹種的農場。"},
 {ch:1,f:0.84,type:"portal",icon:"門",name:"月光傳送石",card:"",item:"",xp:0,score:0,
  text:"女巫師留下的傳送石，摸一下就能回到森林入口。",explain:""},
 // 第三章 螢火蟲星空林
 {ch:2,f:0.14,type:"observe",icon:"觀",name:"星空觀察台",card:"光害與星空",item:"星圖卡",xp:18,score:30,
  text:"為什麼在森林裡比城市更容易看到星星和螢火蟲？",opts:["光害少，夜空與閃光訊號清楚","森林的星星比較大顆","城市的月亮比較亮"],ans:0,
  explain:"人工強光會遮蔽星光，也干擾螢火蟲用閃光溝通求偶，減少光害能保護夜行生態。"},
 {ch:2,f:0.30,type:"timing",icon:"光",name:"螢火蟲節奏",card:"螢火蟲閃光",item:"螢光手環",xp:24,score:45,
  text:"螢火蟲用閃光節奏找彼此。當光點進入綠色區，點擊「閃光回應」！",explain:"每種螢火蟲有獨特的閃光節奏，雄蟲與雌蟲靠節奏辨認同伴。"},
 {ch:2,f:0.47,type:"resident",icon:"談",name:"貓頭鷹的提醒",card:"夜行性動物",item:"羽毛耳飾",xp:18,score:30,
  text:"貓頭鷹說：「夜晚是我們上班的時間，強光和噪音會讓我們找不到食物。」你會怎麼做？",opts:["夜間活動降低音量、不開強光照動物","用閃光燈拍清楚一點","大聲喊牠出來"],ans:0,
  explain:"尊重夜行性動物的作息，低光低噪音觀察，才能看到最自然的行為。"},
 {ch:2,f:0.63,type:"match",icon:"配",name:"夜林配對石",card:"夜間食物網",item:"夜林圖卡",xp:24,score:45,
  text:"把夜林生物和牠的角色配起來。",explain:"夜晚的食物網同樣環環相扣，保護黑暗就是保護整個夜間生態系。"},
 {ch:2,f:0.79,type:"plant",icon:"種",name:"螢火蟲棲地復育",card:"螢火蟲棲地",item:"棲地守護徽章",xp:20,score:35,
  text:"想讓螢火蟲回來，哪個做法最有效？",opts:["保留潮濕草地、減少農藥與夜間強光","裝更多路燈照亮草地","把草地鋪成水泥停車場"],ans:0,
  explain:"螢火蟲幼蟲需要潮濕乾淨的環境，成蟲需要黑暗來溝通，三者缺一不可。"},
 {ch:2,f:0.84,type:"portal",icon:"門",name:"月光傳送石",card:"",item:"",xp:0,score:0,
  text:"女巫師留下的傳送石，摸一下就能回到森林入口。",explain:""}
];
const RESIDENTS=[
 {ch:0,f:0.22,name:"溪蝦阿吉",line:"我住在石頭下，水越乾淨我越開心。往前走有淨溪分類站，去幫忙吧！"},
 {ch:0,f:0.56,name:"翠鳥小翠",line:"我盯著水面找魚。記住，餵野生動物會害牠們失去找食物的本領喔。"},
 {ch:1,f:0.22,name:"獨角仙大壯",line:"我最愛樹液。倒木不要隨便搬走，那是我們小孩的家。"},
 {ch:1,f:0.56,name:"山羌小山",line:"噓，我膽子小。觀察動物保持距離，牠們才不會緊張逃跑。"},
 {ch:2,f:0.22,name:"黑翅螢小光",line:"我的閃光是情書。夜裡別開強光，我的情書會被蓋掉。"},
 {ch:2,f:0.56,name:"穿山甲寶寶",line:"媽媽說挖洞能幫土壤呼吸。看到我們，請不要觸摸，遠遠看就好。"}
];
const SORT_ITEMS=[["塑膠瓶","回收"],["香蕉皮","自然"],["鋁罐","回收"],["落葉","自然"],["玻璃瓶","回收"],["果核","自然"]];
const MATCH_SETS=[
 [["落葉","水生昆蟲的食物"],["水生昆蟲","魚的食物"],["小魚","翠鳥的食物"],["溪畔草木","穩住土壤"]],
 [["苔蘚","留住水分"],["真菌","分解倒木"],["倒木","新生命的家"],["巨木樹冠","攔住暴雨"]],
 [["螢火蟲幼蟲","吃蝸牛"],["貓頭鷹","夜間獵手"],["飛蛾","夜間授粉"],["月光","夜行生物的時鐘"]]
];
function levelOf(){return 1+Math.floor((S.xp||0)/100)}
function gainXP(n){if(!n)return;const before=levelOf();S.xp=(S.xp||0)+n;const after=levelOf();
  if(after>before){achieve("lv"+after,"守護者升級 Lv."+after);floatNum("升級 Lv."+after,W/2,H*0.30,"#ffe9a8");S.stamina=100;S.exhausted=false;toast("守護者升級 Lv."+after+"！體力回滿",2600)}}
function interactX(it){return worldW()*it.f}
function residentX(r){return worldW()*r.f+Math.sin(S.time*0.7+r.f*20)*36}
function chapterInteracts(){return INTERACTS.filter(i=>i.ch===S.chapter)}
function interactDoneCount(ch){return INTERACTS.filter(i=>(ch==null||i.ch===ch)&&i.type!=="portal"&&S.interactDone[i.ch+"-"+i.name]).length}
function sideQuestText(){
  const done=interactDoneCount(S.chapter),total=chapterInteracts().filter(i=>i.type!=="portal").length;
  const lm=LANDMARKS.filter((_,i)=>S.visited[S.chapter+"-"+i]).length;
  return `支線：森林互動 ${done}/${total} · 探索石碑 ${lm}/9 · 光種子 ${S.seeds}/9（完成支線拿圖鑑卡與經驗值）`;
}
function questLogHTML(){
  const rows=CHAPTERS.map((c,ch)=>{
    const done=interactDoneCount(ch),total=INTERACTS.filter(i=>i.ch===ch&&i.type!=="portal").length;
    return `<b>${c.kicker} ${c.name}</b><br>主線：走近${c.npc}答題（${ch<S.chapter?"完成":ch===S.chapter?S.qInChapter+"/2":"未開始"}）<br>支線：森林互動 ${done}/${total} · 圖鑑卡收集<br>`;
  }).join("<br>");
  return `<div class="quest-list">${rows}<br><b>總進度</b><br>鑰匙 ${S.keys}/7 · 守護者 Lv.${levelOf()}（經驗 ${S.xp||0}）· 圖鑑卡 ${Object.keys(S.cards||{}).length}/15 · 光種子 ${S.seeds}/9<br>提示：靠近發光物件或居民按「互動」（電腦 E），傳送石可快速回入口。</div>`;
}
function bagHTML(){
  const items=Object.keys(S.bag||{}),cards=Object.keys(S.cards||{});
  return `<div class="quest-list"><b>道具（${items.length}）</b><br>${items.length?items.join("、"):"還沒有道具，去完成森林互動吧。"}<br><br><b>生態圖鑑卡（${cards.length}/15）</b><br>${cards.length?cards.join("、"):"還沒有圖鑑卡。"}</div>`;
}
function drawInteractables(){
  chapterInteracts().forEach(it=>{
    const sx=screenX(interactX(it));if(sx<-120||sx>W+120)return;
    const done=S.interactDone[it.ch+"-"+it.name],gy=groundY()+40,pulse=0.5+0.5*Math.sin(S.time*3.2+it.f*30);
    ctx.save();ctx.globalAlpha=done?0.45:1;
    const glow=ctx.createRadialGradient(sx,gy,4,sx,gy,74);
    glow.addColorStop(0,`rgba(255,230,150,${done?0.10:0.30+0.16*pulse})`);glow.addColorStop(1,"rgba(255,230,150,0)");
    ctx.fillStyle=glow;ctx.beginPath();ctx.ellipse(sx,gy,74,24,0,0,7);ctx.fill();
    // 發光互動柱（手遊興趣點：遠遠看得到）
    const beam=ctx.createLinearGradient(0,gy-190,0,gy);
    beam.addColorStop(0,"rgba(255,240,190,0)");beam.addColorStop(1,`rgba(255,230,150,${done?0.05:0.20+0.10*pulse})`);
    ctx.fillStyle=beam;ctx.beginPath();ctx.moveTo(sx-9,gy-186);ctx.lineTo(sx+9,gy-186);ctx.lineTo(sx+30,gy);ctx.lineTo(sx-30,gy);ctx.closePath();ctx.fill();
    // 基座＋圖示牌
    ctx.fillStyle="rgba(14,44,28,.94)";ctx.strokeStyle=done?"rgba(160,200,170,.8)":"rgba(255,209,102,.95)";ctx.lineWidth=2;
    ctx.beginPath();ctx.roundRect(sx-30,gy-96,60,96,16);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.arc(sx,gy-66,21+2*pulse,0,7);ctx.fillStyle=done?"rgba(87,204,153,.5)":"rgba(255,209,102,.92)";ctx.fill();
    ctx.fillStyle="#17301f";ctx.font="900 19px 'Noto Sans TC',sans-serif";ctx.textAlign="center";ctx.fillText(done?"完":it.icon,sx,gy-59);
    ctx.font="800 12px 'Noto Sans TC',sans-serif";ctx.fillStyle="#fff3b0";
    const label=it.name,tw=ctx.measureText(label).width+20;
    ctx.fillStyle="rgba(6,26,16,.86)";ctx.beginPath();ctx.roundRect(sx-tw/2,gy+12,tw,23,11);ctx.fill();
    ctx.strokeStyle="rgba(255,220,150,.7)";ctx.lineWidth=1;ctx.stroke();
    ctx.fillStyle="#ffeec2";ctx.fillText(label,sx,gy+28);
    ctx.restore();
  });
}
function drawResidents(){
  RESIDENTS.filter(r=>r.ch===S.chapter).forEach(r=>{
    const sx=screenX(residentX(r));if(sx<-100||sx>W+100)return;
    const gy=groundY()+40,bob=Math.sin(S.time*2.6+r.f*40)*4;
    ctx.save();
    ctx.fillStyle="rgba(0,0,0,.35)";ctx.beginPath();ctx.ellipse(sx,gy+6,34,9,0,0,7);ctx.fill();
    ctx.beginPath();ctx.arc(sx,gy-52+bob,30,0,7);ctx.fillStyle="rgba(12,42,26,.94)";ctx.fill();
    ctx.strokeStyle="rgba(149,213,178,.95)";ctx.lineWidth=2.5;ctx.stroke();
    ctx.fillStyle="#d8f3dc";ctx.font="900 20px 'Noto Sans TC',sans-serif";ctx.textAlign="center";
    ctx.fillText(r.name[0],sx,gy-45+bob);
    ctx.font="800 12px 'Noto Sans TC',sans-serif";
    const tw=ctx.measureText(r.name).width+20;
    ctx.fillStyle="rgba(6,26,16,.86)";ctx.beginPath();ctx.roundRect(sx-tw/2,gy+12,tw,23,11);ctx.fill();
    ctx.strokeStyle="rgba(149,213,178,.7)";ctx.lineWidth=1;ctx.stroke();
    ctx.fillStyle="#d8f3dc";ctx.fillText(r.name,sx,gy+28);
    // 對話泡泡提示
    if(Math.abs(residentX(r)-S.px)<150){ctx.fillStyle="rgba(255,243,176,.96)";ctx.beginPath();ctx.roundRect(sx-13,gy-112+bob,26,22,11);ctx.fill();
      ctx.fillStyle="#17301f";ctx.font="900 14px sans-serif";ctx.fillText("!",sx,gy-96+bob)}
    ctx.restore();
  });
}
function nearestInteract(){
  let best=null,bd=150;
  chapterInteracts().forEach(it=>{const d=Math.abs(interactX(it)-S.px);if(d<bd){bd=d;best={kind:"object",it}}});
  RESIDENTS.filter(r=>r.ch===S.chapter).forEach(r=>{const d=Math.abs(residentX(r)-S.px);if(d<bd){bd=d;best={kind:"resident",r}}});
  return best;
}
function interactCheck(){
  if(S.mode!=="play"||S.quizOpen||S.interactOpen){show("interactBtn",false);return}
  S.nearInteract=nearestInteract();
  const b=$("interactBtn");
  if(S.nearInteract){b.querySelector("span").textContent=S.nearInteract.kind==="resident"?"交談":"互動";show("interactBtn",true)}
  else show("interactBtn",false);
}
let timingRAF=null;
function stopTiming(){if(timingRAF){cancelAnimationFrame(timingRAF);timingRAF=null}}
function closeInteract(){stopTiming();show("interactModal",false);S.interactOpen=false;S.quizOpen=false;updateHUD();save()}
function completeInteract(it,extra){
  const key=it.ch+"-"+it.name,first=!S.interactDone[key];
  S.interactDone[key]=true;
  let reward="";
  if(first){S.score+=it.score||0;gainXP(it.xp||0);
    if(it.card&&!S.cards[it.card]){S.cards[it.card]=true;reward+=` 圖鑑卡「${it.card}」入手！`}
    if(it.item&&!S.bag[it.item]){S.bag[it.item]=true;reward+=` 背包獲得「${it.item}」。`}
    reward+=` +${it.score} 分 · 經驗 +${it.xp}。`;
    if(interactDoneCount()>=5)achieve("interact5","森林互動家");
    if(interactDoneCount()>=15)achieve("interact15","森林全探索");
  }else reward="（已完成過，再複習一次也很好。）";
  const fb=$("interactFeedback");fb.innerHTML=`<b>完成！</b>${extra||""}<br>${it.explain}${reward}`;
  fb.classList.remove("hidden");$("interactDone").classList.remove("hidden");$("interactClose").classList.add("hidden");
  sfx("achieve");haptic(18);updateHUD();save();
}
function openInteract(){
  const near=S.nearInteract||nearestInteract();if(!near||S.mode!=="play")return;
  S.interactOpen=true;S.quizOpen=true;show("interactBtn",false);
  const body=$("interactBody");body.innerHTML="";
  $("interactFeedback").classList.add("hidden");$("interactDone").classList.add("hidden");$("interactClose").classList.remove("hidden");
  if(near.kind==="resident"){
    const r=near.r;$("interactKicker").textContent="森林居民";$("interactTitle").textContent=r.name;
    $("interactText").textContent=r.line;
    const b=document.createElement("button");b.className="option";b.textContent="謝謝你，我記住了";
    b.addEventListener("click",()=>{gainXP(5);S.score+=10;const fb=$("interactFeedback");
      fb.innerHTML="<b>交談完成</b> +10 分 · 經驗 +5。森林居民的提醒，往往就是守護生態的關鍵。";
      fb.classList.remove("hidden");$("interactDone").classList.remove("hidden");$("interactClose").classList.add("hidden");b.disabled=true;sfx("seed");updateHUD();save()});
    body.appendChild(b);show("interactModal",true);sfx("open");return;
  }
  const it=near.it;
  $("interactKicker").textContent=CHAPTERS[it.ch].kicker+" · "+CHAPTERS[it.ch].name;
  $("interactTitle").textContent=it.name;$("interactText").textContent=it.text;
  if(it.type==="portal"){
    const b=document.createElement("button");b.className="option";b.textContent="使用傳送石，回到森林入口";
    b.addEventListener("click",()=>{closeInteract();S.px=spawnX()+120;S.cam=0;toast("傳送完成：回到森林入口",2200);sfx("achieve");updateHUD();save()});
    const b2=document.createElement("button");b2.className="option";b2.textContent="傳送到守護者附近";
    b2.addEventListener("click",()=>{closeInteract();S.px=Math.max(spawnX(),npcX()-520);S.cam=clamp(S.px-W*0.42,0,Math.max(0,worldW()-W));toast("傳送完成：守護者就在前方",2200);sfx("achieve");updateHUD();save()});
    body.appendChild(b);body.appendChild(b2);
  }else if(it.type==="sort"){
    let idx=0,correct=0;const items=shuffle(SORT_ITEMS);
    const itemEl=document.createElement("div");itemEl.className="sort-item";body.appendChild(itemEl);
    const grid=document.createElement("div");grid.className="mini-grid";body.appendChild(grid);
    const render=()=>{itemEl.textContent=idx<items.length?`第 ${idx+1}/${items.length} 件：${items[idx][0]}`:"分類完成！"};
    ["回收","自然"].forEach(cat=>{
      const b=document.createElement("button");b.className="mini-card";b.textContent=cat==="回收"?"回收桶（帶走處理）":"自然循環（可分解）";
      b.addEventListener("click",()=>{if(idx>=items.length)return;
        if(items[idx][1]===cat){correct++;sfx("seed")}else sfx("wrong");
        idx++;render();
        if(idx>=items.length){grid.querySelectorAll("button").forEach(x=>x.disabled=true);
          completeInteract(it,`你分對了 ${correct}/${items.length} 件。`)}});
      grid.appendChild(b)});
    render();
  }else if(it.type==="match"){
    const pairs=MATCH_SETS[it.ch];let sel=null,matched=0;
    const grid=document.createElement("div");grid.className="mini-grid";body.appendChild(grid);
    const left=pairs.map((p,i)=>({t:p[0],i,side:"L"})),right=shuffle(pairs.map((p,i)=>({t:p[1],i,side:"R"})));
    // 交錯排列：左欄概念、右欄說明
    const cells=[];for(let i=0;i<4;i++){cells.push(left[i]);cells.push(right[i])}
    cells.forEach(c=>{
      const b=document.createElement("button");b.className="mini-card";b.textContent=c.t;b.dataset.i=c.i;b.dataset.side=c.side;
      b.addEventListener("click",()=>{
        if(b.classList.contains("done"))return;
        if(!sel){sel=b;b.classList.add("sel");return}
        if(sel===b){sel.classList.remove("sel");sel=null;return}
        if(sel.dataset.i===b.dataset.i&&sel.dataset.side!==b.dataset.side){
          sel.classList.remove("sel");sel.classList.add("done");b.classList.add("done");
          sel.disabled=true;b.disabled=true;sel=null;matched++;sfx("seed");
          if(matched>=4)completeInteract(it,"四組全部配對成功！");
        }else{b.classList.add("wrong");sfx("wrong");setTimeout(()=>b.classList.remove("wrong"),450);
          sel.classList.remove("sel");sel=null}
      });
      grid.appendChild(b)});
  }else if(it.type==="timing"){
    let hits=0,t0=performance.now();
    const track=document.createElement("div");track.className="timing-track";
    track.innerHTML='<div class="timing-zone"></div><div class="timing-dot"></div>';body.appendChild(track);
    const info=document.createElement("p");info.className="hint-text";info.textContent="成功閃光 0/3";body.appendChild(info);
    const b=document.createElement("button");b.className="option";b.textContent="閃光回應";body.appendChild(b);
    const dot=track.querySelector(".timing-dot");
    const tick=()=>{if(!S.interactOpen)return;
      const f=((performance.now()-t0)%1600)/1600,pos=f<0.5?f*2:(1-f)*2;
      dot.style.left=`calc(${(pos*100).toFixed(1)}% - 13px)`;dot.dataset.pos=pos;
      timingRAF=requestAnimationFrame(tick)};
    tick();
    b.addEventListener("click",()=>{
      const pos=parseFloat(dot.dataset.pos||0);
      if(pos>=0.42&&pos<=0.58){hits++;sfx("seed");haptic(14)}else sfx("wrong");
      info.textContent=`成功閃光 ${hits}/3`;
      if(hits>=3){stopTiming();b.disabled=true;completeInteract(it,"你跟上了螢火蟲的節奏！")}
    });
  }else{ // observe / resident / plant 情境抉擇
    it.opts.forEach((opt,i)=>{
      const b=document.createElement("button");b.className="option";b.textContent="ABC"[i]+". "+opt;
      b.addEventListener("click",()=>{
        [...body.children].forEach((x,j)=>{x.disabled=true;if(j===it.ans)x.classList.add("correct");else if(j===i)x.classList.add("wrong")});
        if(i===it.ans)completeInteract(it,"選擇正確！");
        else{const fb=$("interactFeedback");fb.innerHTML=`<b>再想想。</b><br>${it.explain}<br>正確做法已標示，記住它，下次就能完成這個互動。`;
          fb.classList.remove("hidden");$("interactDone").classList.remove("hidden");sfx("wrong");updateHUD()}
      });
      body.appendChild(b)});
  }
  show("interactModal",true);sfx("open");
}

/* ---------- 綁定 ---------- */
$("dlgBtn").addEventListener("click",nextDlg);
function setPlayMode(m){S.playMode=m==="quick"?"quick":"explore";store.set("forest-playmode",S.playMode);
  $("modeExplore").classList.toggle("selected",S.playMode==="explore");$("modeQuick").classList.toggle("selected",S.playMode==="quick");
  $("modeExplore").setAttribute("aria-checked",S.playMode==="explore");$("modeQuick").setAttribute("aria-checked",S.playMode==="quick");
  document.body.classList.toggle("quick-mode",S.playMode==="quick");
  $("startBtn").textContent=S.playMode==="quick"?"▶ 快速通關：直接答題拿證書":"▶ 點擊開始冒險"}
$("modeExplore").addEventListener("click",()=>{setPlayMode("explore");sfx("click");toast("探索模式：大地圖互動、支線與收集")});
$("modeQuick").addEventListener("click",()=>{setPlayMode("quick");sfx("click");toast("快速通關：只答 6 題，答完拿證書")});
setPlayMode(S.playMode);
$("startBtn").addEventListener("click",()=>{if(S.mode!=="menu")return;audio();if(S.playMode==="quick")showCharSelect();else showIntro()});
let lastIntroClick=0;$("introNext").addEventListener("click",()=>{const now=performance.now();if(now-lastIntroClick<350)return;lastIntroClick=now;introIdx++;if(introIdx>=INTRO.length)endIntro();else renderIntro()});
$("introSkip").addEventListener("click",endIntro);
$("introVoice").addEventListener("click",toggleVoice);updateVoiceBtn();
$("charStart").addEventListener("click",()=>startGame(false));
$("skillBtn").addEventListener("click",useSkill);
$("quizSkillBtn").addEventListener("click",useSkill);
$("continueBtn").addEventListener("click",()=>startGame(true));
$("howBtn").addEventListener("click",()=>showInfo("how"));
$("mapBtn").addEventListener("click",()=>showInfo("map"));
$("codexBtn").addEventListener("click",()=>showInfo("codex"));
$("infoClose").addEventListener("click",()=>{show("infoModal",false);sfx("click")});
$("hintBtn").addEventListener("click",useHint);
$("interactBtn").addEventListener("click",openInteract);
$("interactClose").addEventListener("click",closeInteract);
$("interactDone").addEventListener("click",closeInteract);
$("questBtn").addEventListener("click",()=>showInfo("quests"));
$("bagBtn").addEventListener("click",()=>showInfo("bag"));
$("nextBtn").addEventListener("click",nextAfterQuiz);
$("viewBtn").addEventListener("click",toggleView);
$("soundBtn").addEventListener("click",toggleSound);
$("menuSoundBtn").addEventListener("click",toggleSound);
$("pauseBtn").addEventListener("click",()=>togglePause());
$("resumeBtn").addEventListener("click",()=>togglePause(false));
$("restartBtn").addEventListener("click",()=>{show("pauseModal",false);startGame(false)});
$("homeBtn").addEventListener("click",()=>{save();show("pauseModal",false);stopMusic();setMode("menu");refreshContinue()});
$("againBtn").addEventListener("click",()=>{setMode("menu");refreshContinue()}); // 再玩一次也先回開始按鈕，再進開場動畫
$("endingHomeBtn").addEventListener("click",()=>{setMode("menu");refreshContinue()});
$("certDownload").addEventListener("click",downloadCert);
$("certMail").addEventListener("click",mailCert);
$("shareBtn").addEventListener("click",shareResult);
document.querySelectorAll(".action-btn").forEach(b=>b.addEventListener("click",()=>{
  document.querySelectorAll(".action-btn").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");S.action=b.dataset.action;sfx("click")}));
document.addEventListener("visibilitychange",()=>{if(document.hidden&&S.mode==="play"&&!S.quizOpen)togglePause(true)});
function refreshContinue(){show("continueBtn",!!store.get("forest-save"))}
window.__forest={S,HEROES,hero,INTRO:()=>INTRO,speakIntro,stopVoice,toggleVoice,voiceOn:()=>voiceOn,showIntro,endIntro,showCharSelect,startGame,openQuiz,answer,nextAfterQuiz,finishGame,toggleView,togglePause,toggleSound,useSkill,useHint,showInfo,showDialogue,nextDlg,save,collectCheck,landmarkCheck,interactCheck,openInteract,closeInteract,completeInteract,gainXP,levelOf,sideQuestText,questLogHTML,bagHTML,INTERACTS,RESIDENTS,worldW,npcX,certCanvas,downloadCert,mailCert,shareResult,setMode,setPlayMode,syncOrientation,isLandscape,viewScale,QUESTIONS:()=>QUESTIONS,loop:forestLoop,stepGame};
loadQuestions().then(()=>{refreshContinue();updateHUD();initP5()});
refreshContinue();updateHUD();makeSeeds();
