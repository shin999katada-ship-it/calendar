'use strict';
{
const $=i=>document.getElementById(i),W='月火水木金土日';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const p2=n=>String(n).padStart(2,'0');

/* ---------- 日付：'YYYY-MM-DD' と通し日数で扱う ---------- */
const num=k=>{const[a,b,c]=k.split('-').map(Number);return Date.UTC(a,b-1,c)/864e5};
const key=n=>new Date(n*864e5).toISOString().slice(0,10);
const ymd=n=>key(n).split('-').map(Number);
const MON=num('1900-01-01'),NW=Math.ceil((num('2200-01-01')-MON)/7)+1; // 1900-01-01 は月曜
let M0=MON; // 週の始まり（日曜始まりなら1日前）
const wix=n=>Math.floor((n-M0)/7),wd=n=>(((n-MON)%7)+7)%7;
const tdn=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5};
const jp=(n,y)=>{const[a,b,c]=ymd(n);return(y?a+'年':'')+b+'月'+c+'日（'+W[wd(n)]+'）'};
const mi=t=>t?+t.slice(0,2)*60+ +t.slice(3,5):0;
const hm=m=>p2(Math.floor(m/60))+':'+p2(m%60);
const st=t=>t.replace(/^0/,'');

/* ---------- 祝日（2007年以降の法律で計算） ---------- */
const hc={};
function hol(n){
 const k=key(n),y=+k.slice(0,4);if(y<2007||y>2099)return'';
 if(!hc[y]){
  const h={},s=(m,d,t)=>h[num(y+'-'+p2(m)+'-'+p2(d))]=t;
  const mon=(m,c)=>{const f=wd(num(y+'-'+p2(m)+'-01'));return 1+(7-f)%7+(c-1)*7};
  const eq=b=>Math.floor(b+.242194*(y-1980)-Math.floor((y-1980)/4));
  s(1,1,'元日');s(1,mon(1,2),'成人の日');s(2,11,'建国記念の日');s(3,eq(20.8431),'春分の日');s(4,29,'昭和の日');s(5,3,'憲法記念日');s(5,4,'みどりの日');s(5,5,'こどもの日');s(9,mon(9,3),'敬老の日');s(9,eq(23.2488),'秋分の日');s(11,3,'文化の日');s(11,23,'勤労感謝の日');
  if(y>2019)s(2,23,'天皇誕生日');if(y<2019)s(12,23,'天皇誕生日');
  if(y===2019){s(5,1,'天皇の即位の日');s(10,22,'即位礼正殿の儀')}
  if(y===2020){s(7,23,'海の日');s(7,24,'スポーツの日');s(8,10,'山の日')}
  else if(y===2021){s(7,22,'海の日');s(7,23,'スポーツの日');s(8,8,'山の日')}
  else{s(7,mon(7,3),'海の日');s(10,mon(10,2),y<2020?'体育の日':'スポーツの日');if(y>2015)s(8,11,'山の日')}
  const base=Object.keys(h).map(Number);
  for(const d of base)if(base.includes(d+2)&&!h[d+1]&&wd(d+1)!==6)h[d+1]='国民の休日';
  for(const d of base)if(wd(d)===6){let e=d;while(h[e])e++;h[e]='振替休日'}
  hc[y]=h;
 }
 return hc[y][n]||'';
}

/* ---------- 色 ---------- */
// [名前, 色相, 鮮やかさ, 濃さの倍率]。番号は保存済みの予定が使うので変えない
const BC=[['赤',27,.2],['朱',38,.18],['オレンジ',50,.18],['山吹',72,.16],['黄',98,.15],['黄緑',124,.17],['緑',146,.17],['深緑',155,.1,1.4],['エメラルド',166,.14],['青緑',195,.12],['水色',228,.14],['空色',245,.14],['青',260,.2],['紺',265,.12,1.6],['藍',278,.2],['すみれ',290,.19],['紫',304,.21],['赤紫',328,.21],['ピンク',356,.2],['ローズ',10,.19],['茶',50,.07],['ベージュ',75,.05],['グレー',260,.012],['黒',260,.005,1.8]];
const PAL=[0,2,3,4,5,6,8,9,10,12,14,16,17,18,20,22]; // 選べる16色（×明るい・ふつう・暗い＝48色）
const OLD={'#1f5bbd':'c12','#c4202b':'c0','#b85100':'c2','#8a6800':'c3','#237a43':'c6','#0b7285':'c9','#7a3fb0':'c16','#5c5c66':'c22'};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{a=rgb(a);b=rgb(b);return'#'+a.map((v,i)=>p2(Math.round(v+(b[i]-v)*t).toString(16))).join('')};
const lum=h=>{const[r,g,b]=rgb(h).map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b};
const COL={cal:['カレンダーの色','#1d86d8']};
// 白との明るさの差が ct になる色を作る（OKLCH）
function shade(h,C,ct){
 const lin=(L,c)=>{const a=c*Math.cos(h*Math.PI/180),b=c*Math.sin(h*Math.PI/180),l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s]};
 const fit=L=>{let a=0,b=C;for(let i=0;i<14;i++){const c=(a+b)/2;lin(L,c).every(v=>v>=0&&v<=1)?a=c:b=c}return lin(L,a)};
 let a=0,b=1,v;for(let i=0;i<18;i++){const L=(a+b)/2;v=fit(L);1.05/(.2126*v[0]+.7152*v[1]+.0722*v[2]+.05)>ct?a=L:b=L}
 return'#'+v.map(x=>p2(Math.round(255*Math.max(0,Math.min(1,x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055))).toString(16))).join('');
}
// 予定名は背景と同じ色なので、背景との差が十分になるように帯の色を作る
let palBg='';
function palette(bg){
 if(bg===palBg)return;palBg=bg;const L=lum(bg)+.05,dk=L<.25;
 const ct=(q,k=1)=>Math.max(1.12,Math.min(15,dk?1.05/(L*q):1.05/L*q*k));
 for(const[t,s,q]of dk?[['','',5],['l','（明るい）',8],['d','（暗い）',3.3]]:[['','',4.4],['l','（明るい）',3],['d','（暗い）',8.2]])BC.forEach(([n,h,c,k],i)=>COL['c'+i+t]=[n+s,shade(h,c,ct(q,k))]);
 COL.cal=['カレンダーの色',shade(248,.16,ct(dk?5:3.8))];
}
palette('#ffffff');
// 予定名はどの予定も背景と同じ色。自由に選んだ色が背景に近いときは、読めるところまで帯の色を濃く（暗い背景では明るく）する
const fitX=c=>{const h='#'+c.slice(1);let v=h;for(let t=0;t<1&&con(v,T.bg)<2.8;t+=.04)v=mix(h,T.ink,t);return v};
const xcol=c=>{if(/^x[0-9a-f]{6}$/.test(c)&&!COL[c])COL[c]=['選んだ色',fitX(c)];return c};
const cid=c=>COL[xcol(c)]?c:OLD[c]||'cal';
const con=(a,b)=>{a=lum(a)+.05;b=lum(b)+.05;return a>b?a/b:b/a};
const cname=c=>S.names[c]||COL[c][0];
const BG=[['クリーム','#fff8e7'],['桜','#fdeef2'],['空','#eaf4fd'],['若草','#edf6e6'],['藤','#f2eefb'],['砂','#f0ebe2'],['灰','#e4e6e9'],['紺','#17233b'],['深緑','#16302a'],['黒','#101012']];
let T={bg:'#ffffff',ink:'#1c1c1e'};
function theme(){
 const a=document.documentElement,dt=a.dataset.theme,dark=dt?dt==='dark':matchMedia('(prefers-color-scheme:dark)').matches;
 const bg=S.bg||(dark?'#141416':'#ffffff'),L=lum(bg),dk=L<.2,ink=dk?'#f5f5f7':'#1c1c1e';
 T={bg,ink};palette(bg);for(const c in COL)if(c[0]==='x')COL[c][1]=fitX(c);const v={bg,ink,num:mix(bg,ink,.62),sub:mix(bg,ink,dk?.68:.7),line:mix(bg,ink,dk?.24:.19),fill:mix(bg,ink,dk?.12:.065),head:mix(bg,ink,dk?.2:.13),red:dk?'#ff5a5f':'#d9282f',blue:dk?'#2f7cf0':'#1f6fe0',sat:dk?'#7fb2ff':'#1f6fe0'};
 for(const k in v)a.style.setProperty('--'+k,v[k]);
 a.style.colorScheme=dk?'dark':'light';
}
function paint(e){
 const c=COL[e.color][1],half=(e.fill||S.fill)==='half';
 let b=c;if(half)for(let t=.5;t<=1;t+=.05){b=mix(T.bg,c,Math.min(1,t));if(con(b,T.bg)>=2.4)break} // 半透明：文字が読める範囲で薄くする
 return`background:${b};color:${T.bg}`;
}

/* ---------- データ ---------- */
const S0={ws:'mon',bg:'',fill:'solid',names:{},hc:[],hg:[],hl:[],order:[],groups:[],used:[]};
let S=structuredClone(S0),docs=new Map(),N=new Map(),buck=new Map(),reps=[],links=[],cache=new Map();
let mode='wait',coll=null,ops=0,state='接続しています',dirty=false;
const isEv=d=>d&&!d.kind&&/^\d{4}-\d\d-\d\d$/.test(d.start)&&/^\d{4}-\d\d-\d\d$/.test(d.end);
function norm(id,d){
 const e={...d,id,color:cid(d.color)},s=num(e.start);let len=Math.max(0,Math.min(num(e.end)-s,366)),t0=0,t1=1440;
 if(!e.all){t0=mi(e.st);t1=mi(e.et);if(len&&t1===0){len--;t1=1440}}
 return{e,s,len,t0,t1,top:!!e.all||len*1440+t1-t0>=1440,u:e.until?num(e.until):Infinity,ex:e.ex||[]};
}
function rebuild(){
 const d=docs.get('_settings');if(d&&!dirty)S={...structuredClone(S0),...structuredClone(d)};
 for(const c of[...Object.keys(S.names),...S.used,...S.order,...S.groups.flatMap(g=>g.cols)])xcol(c);
 M0=MON-(S.ws==='sun'?1:0);
 N=new Map();buck=new Map();reps=[];links=[];
 for(const[id,d]of docs){
  if(d.kind==='link')links.push({...d,id});
  if(!isEv(d))continue;
  const n=norm(id,d);N.set(id,n);
  if(n.e.rep)reps.push(n);else for(let i=wix(n.s);i<=wix(n.s+n.len);i++){if(!buck.has(i))buck.set(i,[]);buck.get(i).push(n)}
 }
}
const colsUsed=()=>{const u=new Set([...S.used,...Object.keys(S.names)].filter(c=>COL[c]));for(const n of N.values())u.add(n.e.color);const o=S.order.filter(c=>u.has(c));return[...o,...Object.keys(COL).filter(c=>u.has(c)&&!o.includes(c))]};
const vis=e=>!S.hc.includes(e.color)&&!S.groups.some(g=>S.hg.includes(g.id)&&g.cols.includes(e.color));
const anyHid=()=>S.hc.length+S.hg.length+S.hl.length>0;
function starts(n,b){ // 繰り返し予定が b 日に始まるか
 if(b<n.s||b>n.u)return false;const r=n.e.rep;if(!r)return b===n.s;
 const k=key(b);if(n.ex.includes(k))return false;const d=b-n.s;
 return r==='d'||r==='w'&&d%7===0||r==='w2'&&d%14===0||r==='m'&&k.slice(8)===n.e.start.slice(8)||r==='y'&&k.slice(5)===n.e.start.slice(5);
}
const occ=(n,b)=>({n,e:n.e,s:b,l:b+n.len,k:n.e.id+'|'+key(b)});
const find=(id,o)=>{const n=N.get(id);if(!n)return null;if(!n.e.rep)return occ(n,n.s);const b=num(o);return starts(n,b)?occ(n,b):null};
const cmp=(a,b)=>(b.e.all?1:0)-(a.e.all?1:0)||a.s*1440+a.n.t0-b.s*1440-b.n.t0||a.e.title.localeCompare(b.e.title,'ja');

let H=96,vw=375;
function wk(i){ // 週 i の予定と段組み
 let c=cache.get(i);if(c)return c;
 const a=M0+i*7,z=a+6,all=(buck.get(i)||[]).map(n=>occ(n,n.s));
 for(const n of reps)for(let b=Math.max(n.s,a-n.len);b<=z;b++)if(starts(n,b))all.push(occ(n,b));
 const v=all.filter(x=>vis(x.e));
 const place=list=>{
  const ph=x=>(x.e.all?0:2)+(x.l>x.s?0:1),use=[];
  list=[...list].sort((p,q)=>ph(p)-ph(q)||(p.l>p.s?p.s-q.s||q.l-p.l:0)||cmp(p,q));
  return list.map(x=>{const f=Math.max(x.s,a)-a,t=Math.min(x.l,z)-a;let r=0;for(;;r++){let ok=true;for(let c=f;c<=t;c++)if(use[r]?.[c])ok=false;if(ok)break}
   use[r]=use[r]||[];for(let c=f;c<=t;c++)use[r][c]=1;return{x,f,t,r}});
 };
 c={a,v,m:place(v),w:place(v.filter(x=>x.n.top))};c.pos=new Map(c.m.map(o=>[o.x.k,o]));
 cache.set(i,c);if(cache.size>400)cache.delete(cache.keys().next().value);
 return c;
}
const dayOcc=n=>wk(wix(n)).v.filter(x=>x.s<=n&&n<=x.l).sort((a,b)=>{const t=x=>x.e.all?-1:x.s<n?0:x.n.t0;return t(a)-t(b)||cmp(a,b)});
function tstr(x,full){
 const e=x.e,D=x.n.len||num(e.end)>num(e.start);let t;
 if(e.all)t=x.l>x.s?`${jp(x.s,full)}〜${jp(x.l)}`:(full?jp(x.s,true)+' ':'')+'終日';
 else{const A=st(e.st),B=st(e.et);t=e.open==='from'?A+'〜':e.open==='to'?'〜'+B:D?`${jp(x.s,full)}${A}〜${jp(x.s+num(e.end)-num(e.start))}${B}`:A+'〜'+B;if(full&&(!D||e.open))t=jp(x.s,true)+' '+t}
 return t;
}

/* ---------- 保存 ---------- */
const OFF=!!window.MYCAL_OFFLINE; // オフライン版（予定は端末の中だけに保存）
const LS='mycalendar-v2',LS1='mycalendar-v1';
function readLS(){
 const m=new Map();
 try{for(const e of JSON.parse(localStorage.getItem(LS1)||'[]')){const{id,...d}=e;if(id)m.set(id,d)}}catch{}
 try{for(const[k,d]of JSON.parse(localStorage.getItem(LS)||'[]'))m.set(k,d)}catch{}
 return m;
}
const writeLS=()=>{localStorage.setItem(LS,JSON.stringify([...docs]));localStorage.removeItem(LS1)};
const note=t=>{$('note').textContent=t;$('note').hidden=!t;setTimeout(fit)};
const why=e=>e?.code==='quota_exceeded'||e?.name==='QuotaExceededError'?'保存容量がいっぱいです。不要な予定を削除してください。':e?.code==='invalid_argument'?'このアカウントでは保存できません。':e?.code?(OFF?'保存できませんでした。':'保存できませんでした。通信状況を確認してください。'):e?.message||'保存できませんでした。';
let chain=Promise.resolve();
async function write(id,d){ // d=null で削除
 if(mode==='wait')throw Error('まだ保存先に接続中です。少し待ってからお試しください。');
 const old=docs.get(id);
 if(d)docs.set(id,d);else docs.delete(id);
 changed();
 try{
  if(mode==='db'){const p=chain.then(()=>d?coll.doc(id).set(d):coll.doc(id).delete());chain=p.catch(()=>{});await p}
  else writeLS();
  ops++;
 }catch(e){if(old)docs.set(id,old);else docs.delete(id);changed();state=why(e);throw e}
}
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,9);
const raw=e=>{const{id,...d}=e;return d};
let sT=0;
function saveS(){ // 設定は少しまとめて保存
 dirty=true;changed();clearTimeout(sT);
 sT=setTimeout(async()=>{const d={...structuredClone(S),kind:'settings'};dirty=false;try{await write('_settings',d)}catch(e){toast(why(e))}},400);
}
async function saveEv(e){
 if(!S.used.includes(e.color)&&e.color[0]!=='x'){S.used.push(e.color);saveS()}
 await write(e.id,raw(e));
}
async function connect(){
 if(OFF){mode='local';docs=readLS();state='この端末の中に保存しています';navigator.storage?.persist?.().catch(()=>{});
  note(navigator.standalone===false?'共有ボタンから「ホーム画面に追加」を選び、追加したアイコンから使ってください。ここで入れた予定は、アイコンのほうには出ません。':'');changed();return}
 window.claude?.use('downloads').then(d=>dl=d).catch(()=>{});
 const slow=setTimeout(()=>{state='接続に時間がかかっています';note('保存先に接続できていません。接続を続けています…')},10000);
 let db=null,uid=null;
 try{db=await window.claude?.use('db');const u=db&&await window.claude.use('user');uid=u&&await u.id()}catch{}
 if(!db||!uid){clearTimeout(slow);mode='local';docs=readLS();state='このブラウザの中に保存しています';note('予定はこのブラウザだけに保存されます。Claudeにログインして開くと、ほかの端末でも使えます。');changed();return}
 coll=db.collection('data/users/'+uid);let moved=false;
 coll.onSnapshot(s=>{
  ops++;docs=new Map(s.docs.map(d=>[d.id,d.data()]));
  if(!s.metadata.fromCache){clearTimeout(slow);if(mode==='wait')mode='db';state='正常に読み込めています';note('');if(!moved){moved=true;move()}}
  changed();
 },()=>{clearTimeout(slow);mode='wait';state='保存先との接続が切れました';note('保存先との接続が切れました。ページを開き直してください。')});
}
async function move(){ // ログイン前にこの端末へ保存した分を引き継ぐ
 const m=readLS();if(!m.size)return;
 try{for(const[k,d]of m)if(!docs.has(k))await write(k,d);localStorage.removeItem(LS);localStorage.removeItem(LS1)}catch{}
}

/* ---------- 書き出し・読み込み ---------- */
let dl=null,imp=null; // 保存の窓口・読み込みを確かめている内容
const EXP='mycalendar-exported';
function pack(){
 const m=new Map(docs);m.set('_settings',{...structuredClone(S),kind:'settings'});
 return JSON.stringify({app:'mycalendar',v:1,at:new Date().toISOString(),docs:[...m]});
}
const counts=m=>{let n=0,l=0;for(const d of m.values())isEv(d)?n++:d.kind==='link'&&l++;return`予定${n}件、つながり${l}本`};
const doneExp=()=>{try{localStorage.setItem(EXP,key(tdn()))}catch{}drawSet()};
async function saveFile(){
 const data=pack(),filename=`mycalendar-${key(tdn())}.json`,c=counts(docs);
 if(!OFF){
  if(!dl)return toast('この画面ではファイルに保存できません。「文字でコピー」を使ってください');
  try{await dl.save({filename,data});toast(c+'を書き出しました')}catch(e){if(e?.code!=='declined')toast('ファイルに保存できませんでした。「文字でコピー」を使ってください')}return;
 }
 const f=new File([data],filename,{type:'application/json'});
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});doneExp();return toast(c+'を書き出しました')}catch(e){if(e?.name==='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000);doneExp();toast(c+'を書き出しました');
}
async function copyAll(){try{await navigator.clipboard.writeText(pack());toast(counts(docs)+'をコピーしました。読み込む側で貼り付けてください');if(OFF)doneExp()}catch{toast('コピーできませんでした')}}
// 読み込む内容を確かめて、知っている項目だけを取り出す
function unpack(t){
 let j;try{j=JSON.parse(t)}catch{}if(j?.app!=='mycalendar'||!Array.isArray(j.docs))return null;
 const D=/^\d{4}-\d\d-\d\d$/,HM=/^\d\d:\d\d$/,str=(v,n)=>typeof v==='string'?v.slice(0,n):'',ok=v=>D.test(v)&&!isNaN(Date.parse(v)),arr=v=>Array.isArray(v)?v.filter(x=>typeof x==='string'):[],one=(v,a)=>a.includes(v)?v:a[0],m=new Map();
 for(const q of j.docs){
  if(!Array.isArray(q))continue;const[id,d]=q;if(typeof id!=='string'||!id||id.includes('|')||!d||typeof d!=='object')continue;
  if(id==='_settings'){
   const s={...structuredClone(S0),kind:'settings',ws:one(d.ws,['mon','sun']),fill:one(d.fill,['solid','half']),bg:/^#[0-9a-f]{6}$/i.test(d.bg)?d.bg:''};
   for(const k of['hc','hg','order','used'])s[k]=arr(d[k]);s.hl=arr(d.hl).filter(x=>x==='arrow'||x==='line');
   for(const[k,v]of Object.entries(d.names||{}))if(/^(cal|c\d+[ld]?|x[0-9a-f]{6})$/.test(k)&&str(v,40))s.names[k]=str(v,40);
   s.groups=(Array.isArray(d.groups)?d.groups:[]).filter(g=>g&&typeof g.id==='string').map(g=>({id:g.id,name:str(g.name,40),cols:arr(g.cols)}));m.set(id,s);
  }else if(d.kind==='link'){if(typeof d.a==='string'&&typeof d.b==='string'&&ok(d.ao)&&ok(d.bo))m.set(id,{kind:'link',a:d.a,ao:d.ao,b:d.b,bo:d.bo,t:one(d.t,['arrow','line'])})}
  else if(isEv(d)&&ok(d.start)&&ok(d.end)){
   const tm=HM.test(d.st)&&HM.test(d.et),all=!!d.all||!tm;
   m.set(id,{title:str(d.title,200)||'（名前なし）',start:d.start,end:d.end<d.start?d.start:d.end,all,st:all?'':d.st,et:all?'':d.et,open:all?'':one(d.open,['','from','to']),color:str(d.color,20)||'cal',fill:one(d.fill,['','solid','half']),rep:one(d.rep,['','d','w','w2','m','y']),until:ok(d.until)?d.until:'',loc:str(d.loc,300),memo:str(d.memo,5000),ex:arr(d.ex).filter(ok)});
  }
 }
 return[...m.values()].some(isEv)||m.has('_settings')?m:null;
}
function ask(t){imp=unpack(t);if(!imp)return toast('このカレンダーから書き出した内容ではないようです');if(![...docs.values()].some(isEv))return putAll(true);drawSet();$('imq')?.scrollIntoView({block:'center'})}
function putAll(clear){
 clearTimeout(sT);dirty=false;const old=docs,c=counts(imp),swap=m=>{const b=docs;docs=m;try{writeLS()}catch(e){docs=b;throw e}ops++;changed();drawSet()};
 const m=clear?new Map(imp):new Map([...docs,...imp]);
 try{swap(m);imp=null;drawSet();toast(c+'を読み込みました',async()=>swap(old))}catch(e){toast(why(e))}
}
const ioHTML=()=>`<section><h3>予定の書き出し${OFF?'・読み込み':''}</h3><p class="p">予定、色、グループ、つながりを1つにまとめて保存します。${OFF?'予定はこの端末の中にしかないので、ときどき書き出しておくと安心です。':'オフライン版へ移すときや、予備を取るときに使います。'}</p><div class="row"><button class="go" data-io="file">ファイルに書き出す</button><button class="gy" data-io="copy">文字でコピー</button></div>${OFF?`<p class="p">最後に書き出した日：${(()=>{let d='';try{d=localStorage.getItem(EXP)||''}catch{}return/^\d{4}-\d\d-\d\d$/.test(d)?jp(num(d),true):'まだありません'})()}</p>${imp?`<div id="imq"><p style="margin:10px 0 0">${counts(imp)}を読み込みます。今ある予定はどうしますか？</p><div class="row"><button class="go" data-io="add">残して足す</button><button class="rd" data-io="swap">入れ替える</button><button class="gy" data-io="no">やめる</button></div></div>`:`<div class="row"><label class="fb">ファイルから読み込む<input type="file" id="impf" accept=".json,application/json"></label></div><label class="lb" style="margin-top:12px">または、コピーした文字をここに貼り付ける<textarea id="impt" rows="2" style="color:var(--ink);margin-top:3px"></textarea></label><div class="row"><button class="gy" data-io="paste">貼り付けた内容を読み込む</button></div>`}`:''}</section>`;

/* ---------- 月表示 ---------- */
const ms=$('ms'),mI=$('mi'),LAB=1,rows=new Map();
let view='m',week=0,act=null,sel=tdn(),lastT=tdn(),range=[0,0];
const firstOf=(y,m)=>num(y+'-'+p2(m)+'-01');
const topI=()=>Math.max(0,Math.min(NW-1,Math.floor((ms.scrollTop+LAB+H/2)/H)));
const curYM=()=>ymd(M0+(view==='m'?topI():week)*7+6).slice(0,2);
let bigW=0; // 月の数字の大きさ（どの月も同じ。1けたがマスに収まる大きさ）
function bigZ(){if(!bigW){mcx.font='700 100px '+getComputedStyle(document.body).fontFamily;bigW=Math.max(...['4','8','9'].map(t=>mcx.measureText(t).width))/100}return Math.floor(Math.min(H*.72,(vw/7-8)/bigW))}
function rowHTML(i){
 const w=wk(i),t=tdn(),days=[...Array(7)].map((_,c)=>w.a+c),max=Math.max(1,Math.floor((H-20)/17)),more=Array(7).fill(0);
 for(const o of w.m)if(o.r>=max)for(let c=o.f;c<=o.t;c++)more[c]++;
 let h=days.map((d,c)=>{const hn=hol(d),D=ymd(d);return`<button class="c${d===t?' now':''}${act?.k==='dup'&&act.days.has(d)?' on':''}" data-d="${d}" aria-label="${jp(d,true)} ${hn}"><i class="${wd(d)===6||hn?'su':wd(d)===5?'sa':''}">${D[2]}</i>${more[c]?`<small>+${more[c]}</small>`:''}</button>`}).join('');
 // 月の境目
 const c1=days.findIndex(d=>ymd(d)[2]===1);
 if(c1>=0){
  h+=`<div class="ln" style="left:calc(100%/7*${c1});right:0;top:-.25px;height:1.5px"></div>`;
  if(c1)h+=`<div class="ln" style="left:calc(100%/7*${c1} - .25px);width:1.5px;top:-.25px;bottom:-1.25px"></div><div class="ln" style="left:0;width:calc(100%/7*${c1} + 1.25px);bottom:-1.25px;height:1.5px"></div>`;
 }
 // 月の真ん中の大きな数字（木曜のマス）
 const[ty,tm]=ymd(days[3]),f=wix(firstOf(ty,tm)),l=wix((tm===12?firstOf(ty+1,1):firstOf(ty,tm+1))-1);
 if(i===Math.floor((f+l)/2)){const z=bigZ();h+=`<div class="big" style="left:calc(100%/7*3);width:calc(100%/7);top:0;height:100%;font-size:${z}px">${tm}</div>`}
 for(const o of w.m)if(o.r<max)h+=`<div class="b${o.x.l>o.x.s?' x':''}${act?.k==='link'&&act.from.k===o.x.k?' src':''}" data-k="${esc(o.x.k)}" style="left:calc(100%/7*${o.f} + 2px);width:calc(100%/7*${o.t-o.f+1} - 3px);top:${19+o.r*17}px;${paint(o.x.e)}">${esc(o.x.e.title)}</div>`;
 return h;
}
function drawM(clear){
 if(clear){for(const r of rows.values())r.remove();rows.clear()}
 const a=Math.max(0,Math.floor(ms.scrollTop/H)-9),b=Math.min(NW-1,Math.ceil((ms.scrollTop+ms.clientHeight)/H)+9);
 let ch=clear;
 for(const[i,r]of rows)if(i<a||i>b){r.remove();rows.delete(i);ch=true}
 const fr=document.createDocumentFragment();
 for(let i=a;i<=b;i++)if(!rows.has(i)){const r=document.createElement('div');r.className='w';r.style.cssText=`top:${i*H}px;height:${H}px`;r.innerHTML=rowHTML(i);rows.set(i,r);fr.append(r);ch=true}
 mI.append(fr);range=[a,b];if(ch)linksM();title();
}
const SVG=(paths,css,w,h)=>{const cs=[...new Set(paths.map(p=>p[2]))];return`<svg class="lk" style="${css}" width="${w}" height="${h}"><defs>${cs.map((c,i)=>`<marker id="ah${view}${i}" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0 10 5 0 10z" fill="${c}"/></marker>`).join('')}</defs>${paths.map(([d,t,c])=>`<path d="${d}" stroke="${c}" stroke-width="2.2"${t==='arrow'?` marker-end="url(#ah${view}${cs.indexOf(c)})"`:''}/>`).join('')}</svg>`};
function pair(k){ // 早い予定 → 遅い予定
 if(S.hl.includes(k.t))return null;const a=find(k.a,k.ao),b=find(k.b,k.bo);
 if(!a||!b||!vis(a.e)||!vis(b.e))return null;return a.s*1440+a.n.t0<=b.s*1440+b.n.t0?[a,b]:[b,a];
}
// 予定名をよけて、ゆるく曲がる通り道をさがす。a,b：つなぐ予定の枠、ob：よけたいもの [左,右,上,下,重さ]
const mcx=document.createElement('canvas').getContext('2d'),twc=new Map();
function tw(s){let w=twc.get(s);if(w===undefined){mcx.font='600 11px '+getComputedStyle(document.body).fontFamily;w=mcx.measureText(s).width;twc.set(s,w)}return w}
function route(a,b,ob,x0,x1,hd){ // hd：矢じりの長さ
 // 真横に並び、間に何もなければ直線
 const y0=Math.max(a.t,b.t),y1=Math.min(a.b,b.b);
 if(a.R&&b.L&&y1-y0>=8&&b.l-a.r>=hd+3){const y=(y0+y1)/2,x=b.l-hd;if(!ob.some(o=>o[4]>=.6&&o[4]!==1.2&&y>o[2]&&y<o[3]&&o[1]>a.r+1&&o[0]<b.l-1))return[a.r,y,a.r+(x-a.r)/3,y,a.r+(x-a.r)*2/3,y,x,y]}
 const pts=o=>{const m=(o.t+o.b)/2,p=[];if(o.L)p.push([o.l,m,-1,0]);if(o.R)p.push([o.r,m,1,0]);for(const f of[.15,.5,.85]){const x=o.x0+(o.x1-o.x0)*f;p.push([x,o.t,0,-1],[x,o.b,0,1])}return p};
 const all=[...ob,[a.l+1,a.r-1,a.t+1,a.b-1,3],[b.l+1,b.r-1,b.t+1,b.b-1,3]];let best=null,bc=Infinity;
 const lvl=b.t-a.b>12,sA=A=>A[2]>0?0:A[3]>0?3:A[3]<0?16:10,sB=B=>B[2]<0?0:B[3]<0?(lvl?0:4):B[2]>0?14:18; // 右か下から出て、左か上から入るのを優先
 for(const A of pts(a))for(const E of pts(b)){
  const B=[E[0]+E[2]*hd,E[1]+E[3]*hd,E[2],E[3]];let c0=sA(A)+sB(E);
  if(hd)for(const f of[.35,.7,1]){const x=E[0]+E[2]*hd*f,y=E[1]+E[3]*hd*f;if(x<x0+2||x>x1-2)c0+=25;for(const o of all)if(x>o[0]&&x<o[1]&&y>o[2]&&y<o[3])c0+=o[4]===.6?16:o[4]*3}
  const D=Math.hypot(B[0]-A[0],B[1]-A[1])||1,nx=(A[1]-B[1])/D,ny=(B[0]-A[0])/D,off=Math.max(Math.abs(A[2]*nx+A[3]*ny),Math.abs(B[2]*nx+B[3]*ny)),bow=off<.2?Math.min(22,D*.16):0; // まっすぐになる組は少しふくらませる
  for(const g of new Set([18,Math.min(110,Math.max(18,D*.35)),Math.min(170,Math.max(18,D*.65))]))for(const e of bow?[bow,-bow]:[0]){
   const c=[A[0]+A[2]*g+nx*e,A[1]+A[3]*g+ny*e,B[0]+B[2]*g+nx*e,B[1]+B[3]*g+ny*e],n=Math.max(12,Math.min(90,Math.ceil((D+g)/6)));let px=A[0],py=A[1],co=c0;
   for(let i=1;i<=n&&co<bc;i++){
    const t=i/n,u=1-t,k0=u*u*u,k1=3*u*u*t,k2=3*u*t*t,k3=t*t*t,x=k0*A[0]+k1*c[0]+k2*c[2]+k3*B[0],y=k0*A[1]+k1*c[1]+k2*c[3]+k3*B[1],l=Math.hypot(x-px,y-py);let w=.3;
    if(x<x0+2||x>x1-2)w+=8;for(const o of all)if(x>o[0]&&x<o[1]&&y>o[2]&&y<o[3])w+=o[4];
    co+=w*l;px=x;py=y;
   }
   if(co<bc){bc=co;best=[A[0],A[1],...c,B[0],B[1]]}
  }
 }
 return best;
}
const curve=(p,dy=0)=>{const v=p.map((n,i)=>(n+(i%2?dy:0)).toFixed(1));return`M${v[0]} ${v[1]}C${v[2]} ${v[3]} ${v[4]} ${v[5]} ${v[6]} ${v[7]}`};
let rts=new Map();
const NAR=12,narrow=el=>{if(el&&!el.dataset.w){el.dataset.w='1';el.style.width=`calc(${el.style.width} - ${NAR}px)`}};
function linksM(){
 mI.querySelector('.lk')?.remove();if(!links.length)return;
 const[i0,i1]=range,cw=mI.clientWidth/7,P=[];
 for(const k of links){
  const q=pair(k);if(!q)continue;const[a,b]=q,lap=b.s<=a.l,ra=wix(lap?a.s:a.l),rb=wix(b.s);
  if(Math.max(ra,rb)<i0||Math.min(ra,rb)>i1)continue;
  const A0=wk(ra).pos.get(a.k),B0=wk(rb).pos.get(b.k),nx=ra===rb&&!lap&&A0.r===B0.r&&B0.f===A0.t+1&&tw(a.e.title)+4<=cw*(A0.t-A0.f+1)-3-NAR&&19+A0.r*17+16<=H;
  if(nx)narrow([...(rows.get(ra)?.children||[])].find(e=>e.dataset.k===a.k));
  const id=[k.id,a.k,b.k,H,cw,k.t].join();let p=rts.get(id);
  if(!p){ // 位置は ra の週の上端を0として覚えておく
   const A=wk(ra).pos.get(a.k),B=wk(rb).pos.get(b.k),max=Math.max(1,Math.floor((H-20)/17)),ob=[];
   const box=(o,r,c)=>{const t=(r-ra)*H+Math.min(19+o.r*17,H-16);return{l:cw*o.f+2,r:cw*(o.t+1)-1,t,b:t+16,x0:cw*c+2,x1:cw*(c+1)-1,L:c===o.f,R:c===o.t}};
   const lo=Math.min(ra,rb),hi=Math.max(ra,rb);
   for(let r=lo;r<=hi;r++){if(r>lo+6&&r<hi-6)continue;const w=wk(r),y=(r-ra)*H;
    for(const o of w.m){if(o.r>=max)continue;const l=cw*o.f+2,R=cw*(o.t+1)-1,t=y+19+o.r*17,n=Math.min(tw(o.x.e.title),R-l-4),s0=o.x.l>o.x.s?(l+R-n)/2:l+2;ob.push([s0-2,s0+n+2,t-1,t+17,9]);if(o!==A&&o!==B)ob.push([l,R,t,t+16,.6])}
    for(let c=0;c<7;c++)ob.push([cw*c+1,cw*c+20,y+1,y+17,1.2])}
   const qa=box(A,ra,lap?A.f:A.t);if(nx){qa.r-=NAR;for(const o of ob)if(o[4]===9&&A.x.l>A.x.s&&o[2]===qa.t-1&&o[0]>=qa.l-4&&o[1]<=qa.r+NAR+3){o[0]-=NAR/2;o[1]-=NAR/2}}
   p=route(qa,box(B,rb,B.f),ob,0,mI.clientWidth,k.t==='arrow'?9:0);rts.set(id,p);
  }
  const d=curve(p,(ra-i0)*H);
  P.push([d,k.t,COL[a.e.color][1]]);
 }
 if(P.length)mI.insertAdjacentHTML('beforeend',SVG(P,`top:${i0*H}px`,mI.clientWidth,(i1-i0+1)*H));
}
let fitH=0;
function fit(){
 const h=ms.clientHeight,w=ms.clientWidth;if(!h||(h===fitH&&w===vw))return;
 const at=fitH?(ms.scrollTop+LAB)/H:null;fitH=h;vw=w;H=Math.max(74,Math.floor((h-LAB)/6));
 mI.style.height=NW*H+'px';if(at!==null)ms.scrollTop=Math.round(at*H)-LAB;drawM(true);
}
ms.addEventListener('scroll',()=>drawM(),{passive:true});
function goM(y,m){y=Math.max(1900,Math.min(2199,y));const i=wix(firstOf(y,m));if(view==='m'){ms.scrollTop=i*H-LAB;drawM()}else{week=i;drawW()}}
function goDay(n){if(view==='m'){const[y,m]=ymd(n);goM(y,m)}else{week=wix(n);drawW()}}

/* ---------- 週表示 ---------- */
const HR=52;
$('hrs').innerHTML=[...Array(24)].map((_,h)=>`<div class="hr" style="top:${h*HR}px"></div>${h?`<div class="ht" style="top:${h*HR-7}px">${h}:00</div>`:''}`).join('');
const vls=[0,1,2,3,4,5,6].map(c=>`<div class="vl" style="left:calc(100%/7*${c})"></div>`).join('');
function drawW(){
 const w=wk(week),t=tdn(),mx=w.w.reduce((m,o)=>Math.max(m,o.r+1),0);
 $('adi').style.height=Math.max(24,mx*18+6)+'px';
 const src=k=>act?.k==='link'&&act.from.k===k?' src':'';
 const td=t>=w.a&&t<w.a+7?`<div class="td" style="left:calc(100%/7*${t-w.a})"></div>`:'';
 $('adi').innerHTML=vls+td+w.w.map(o=>`<div class="b${o.x.l>o.x.s?' x':''}${src(o.x.k)}" data-k="${esc(o.x.k)}" style="left:calc(100%/7*${o.f} + 2px);width:calc(100%/7*${o.t-o.f+1} - 3px);top:${3+o.r*18}px;${paint(o.x.e)}">${esc(o.x.e.title)}</div>`).join('');
 let h=vls+td;
 for(let c=0;c<7;c++){
  const n=w.a+c,a=w.v.filter(x=>!x.n.top&&x.s<=n&&n<=x.l).map(x=>{const p=n===x.s?x.n.t0:0,q=n===x.l?x.n.t1:1440;return{x,p,q:Math.min(1440,Math.max(q,p+26))}}).sort((x,y)=>x.p-y.p||y.q-x.q);
  let g=[],end=-1;const flush=()=>{const k=Math.max(0,...g.map(o=>o.c))+1;for(const o of g)h+=`<div class="t${src(o.x.k)}" data-k="${esc(o.x.k)}" style="top:${o.p/60*HR+1}px;height:${(o.q-o.p)/60*HR-2}px;left:calc(100%/7*${c+o.c/k} + 2px);width:calc(100%/7/${k} - 3px);${paint(o.x.e)}">${esc(o.x.e.title)}</div>`;g=[]};
  for(const o of a){if(o.p>=end)flush();const used=new Set(g.filter(z=>z.q>o.p).map(z=>z.c));o.c=0;while(used.has(o.c))o.c++;g.push(o);end=Math.max(g.length>1?end:-1,o.q)}
  flush();
 }
 if(t>=w.a&&t<w.a+7)h+=`<div class="nl" id="nl" style="left:calc(100%/7*${t-w.a});width:calc(100%/7);top:${nowY()}px"></div>`;
 $('wc').innerHTML=h;head();title();linksW();
}
const nowY=()=>{const d=new Date();return(d.getHours()*60+d.getMinutes())/60*HR-1};
function linksW(){ // スクロールに合わせて描き直す
 const v=$('wv');v.querySelector('.lk')?.remove();if(!links.length||v.hidden)return;
 const o=v.getBoundingClientRect(),els=[...v.querySelectorAll('[data-k]')],P=[],R=o.width;
 for(const k of links){const q=pair(k);if(!q||q[1].s!==q[0].l+1)continue;const f=x=>els.filter(e=>e.dataset.k===x.k),A=f(q[0]).at(-1),B=f(q[1])[0];if(!A||!B||A.dataset.w)continue;
  const m=A.getBoundingClientRect(),n=B.getBoundingClientRect(),g=n.left-m.right;if(g>-1&&g<8&&Math.min(m.bottom,n.bottom)-Math.max(m.top,n.top)>=8&&(tw(q[0].e.title)+6<=m.width-NAR||A.classList.contains('t')&&m.height>=32))narrow(A)}
 const G=v.querySelector('#hrs').getBoundingClientRect().left-o.left+38,ob=[];
 const rc=el=>{const r=el.getBoundingClientRect(),q=el.closest('#ws,#ad').getBoundingClientRect(),t=Math.max(q.top+2,Math.min(q.bottom-6,r.top))-o.top,b=Math.max(t+o.top+4,Math.min(q.bottom-2,r.bottom))-o.top;return{l:r.left-o.left,r:r.right-o.left,t,b,x0:r.left-o.left,x1:r.right-o.left,L:1,R:1,on:r.bottom>q.top&&r.top<q.bottom}};
 for(const el of els){const q=rc(el);if(!q.on)continue;const n=Math.min(tw(el.textContent),q.r-q.l-4),m=el.classList.contains('x'),s0=m?(q.l+q.r-n)/2:q.l+2,ln=m||el.classList.contains('b')?1:Math.ceil(tw(el.textContent)/Math.max(10,q.r-q.l-6));ob.push([s0-2,s0+n+2,q.t-1,Math.min(q.b+1,q.t+ln*14+4),9],[q.l,q.r,q.t,q.b,.6])}
 const box=(x,last)=>{const e=els.filter(e=>e.dataset.k===x.k),el=last?e.at(-1):e[0];if(!el)return null;const q=rc(el);if(el.classList.contains('x')&&el.classList.contains('b')){const f=Math.max(x.s,M0+week*7),n=Math.min(x.l,M0+week*7+6)-f+1,w=(q.r-q.l)/n;if(last){q.x0=q.r-w;q.L=n<2}else{q.x1=q.l+w;q.R=n<2}}return q};
 for(const k of links){
  const q=pair(k);if(!q)continue;let A=box(q[0],q[1].s>q[0].l),B=box(q[1]);if(!A&&!B)continue;
  const side=(z,l)=>{const m=(z.t+Math.min(z.b,z.t+24))/2;return{l:l?G-3:R-1,r:l?G:R+1,t:m-5,b:m+5,x0:l?G-3:R-1,x1:l?G:R+1,L:!l,R:l}}; // 前後の週にある相手
  if(!A)A=side(B,1);if(!B)B=side(A,0);
  P.push([curve(route(A,B,ob,G-4,R+3,k.t==='arrow'?9:0)),k.t,COL[q[0].e.color][1]]);
 }
 if(P.length)v.insertAdjacentHTML('beforeend',SVG(P,'top:0',R,o.height));
}
for(const i of['ws','ad'])$(i).addEventListener('scroll',linksW,{passive:true});
{let x0=0,y0=0,dx=0,on=null;const v=$('wv'),slide=(d,x)=>{v.style.transition='transform .16s';v.style.transform=`translateX(${x}px)`;setTimeout(()=>{if(d){week=Math.max(0,Math.min(NW-1,week+d));v.style.transition='none';v.style.transform=`translateX(${-x*.4}px)`;drawW();v.offsetWidth;v.style.transition='transform .16s'}v.style.transform='';if(d)setTimeout(linksW,180)},d?160:0)};
 v.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY;dx=0;on=null;v.style.transition='none'},{passive:true});
 v.addEventListener('touchmove',e=>{const a=e.touches[0].clientX-x0,b=e.touches[0].clientY-y0;if(on===null&&Math.hypot(a,b)>8)on=Math.abs(a)>Math.abs(b);if(on){if(e.cancelable)e.preventDefault();dx=a;v.style.transform=`translateX(${a}px)`}},{passive:false});
 const end=()=>{if(on)Math.abs(dx)>55?slide(dx<0?1:-1,(dx<0?-1:1)*v.clientWidth):slide(0,0);on=null};
 v.addEventListener('touchend',end);v.addEventListener('touchcancel',end);
 document.addEventListener('keydown',e=>{if(view==='w'&&$('sheet').hidden&&$('pop').hidden&&/^Arrow(Left|Right)$/.test(e.key)){week+=e.key==='ArrowLeft'?-1:1;drawW()}});
}

/* ---------- 共通の描画 ---------- */
function head(){
 const w=view==='w',a=M0+week*7,t=tdn();
 $('wd').innerHTML='<span></span>'+[...Array(7)].map((_,i)=>{const q=wd(M0+i),c=W[q],k=q===6||w&&hol(a+i)?'su':q===5?'sa':'';return w?`<button class="${k}${a+i===t?' now':''}${act?.k==='dup'&&act.days.has(a+i)?' go':''}" data-d="${a+i}" aria-label="${jp(a+i,true)} ${hol(a+i)}">${c}<b>${ymd(a+i)[2]}</b></button>`:`<span class="${k}">${c}</span>`}).join('');
}
function title(){
 let t;if(view==='m'){const[y,m]=curYM();t=y+'年'+m+'月'}else{const[y,m]=ymd(M0+week*7),M=ymd(M0+week*7+6)[1];t=y+'年'+m+'月'+(M===m?'':'–'+M+'月')}
 t+=' ▾';if($('ttl').textContent!==t)$('ttl').textContent=t;
}
function draw(){
 cache.clear();rts.clear();theme();const w=view==='w';
 document.documentElement.style.setProperty('--g',w?'38px':'0px');$('app').classList.toggle('wk',w);
 ms.hidden=w;$('wv').hidden=!w;$('vm').setAttribute('aria-pressed',!w);$('vw').setAttribute('aria-pressed',w);
 $('eye').classList.toggle('dot',anyHid());$('set').classList.toggle('dot',anyHid());
 head();if(w)drawW();else{fit();drawM(true)}
}
function changed(){
 const old=M0,ym=curYM(),mid=M0+week*7+3;rebuild();
 if(M0!==old)week=wix(mid);
 draw();if(M0!==old&&view==='m')goM(...ym);
}
function setView(v){
 if(v===view)return;const[y,m]=curYM(),t=tdn(),T2=ymd(t);
 if(v==='w'){week=T2[0]===y&&T2[1]===m?wix(t):wix(firstOf(y,m));view=v;draw();$('ws').scrollTop=(week===wix(t)?Math.max(0,new Date().getHours()-2):7)*HR}
 else{view=v;draw();if(week===wix(t))goDay(t);else goM(y,m)}
}
let tt=0,back=null;
function toast(t,undo){back=undo;$('toast').firstElementChild.textContent=t;$('undo').hidden=!undo;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,undo?7000:3500)}
$('undo').onclick=async()=>{$('toast').hidden=true;try{await back?.()}catch(e){toast(why(e))}};

/* ---------- 並べ替え（長押し または ≡） ---------- */
let sorting=false;
function sortable(box,sel,done){
 let it=null,y0=0,x0=0,i0=0,i1=0,h=0,tm=0,tEnd=0;const kids=()=>[...box.children];
 const begin=()=>{const k=kids();i0=i1=k.indexOf(it);h=it.offsetHeight;sorting=true;box.classList.add('sorting');it.classList.add('lift');navigator.vibrate?.(10)};
 box.addEventListener('pointerdown',e=>{if(e.button)return;const hd=sel?e.target.closest(sel):e.target;it=hd&&kids().find(k=>k.contains(hd));if(!it)return;y0=e.clientY;x0=e.clientX;if(sel){e.preventDefault();begin()}else{clearTimeout(tm);tm=setTimeout(begin,380)}
  const mv=e=>{if(!sorting){if(Math.hypot(e.clientX-x0,e.clientY-y0)>8)clearTimeout(tm);return}
   const d=e.clientY-y0,k=kids();it.style.transform=`translateY(${d}px)`;i1=Math.max(0,Math.min(k.length-1,i0+Math.round(d/h)));
   k.forEach((c,j)=>{if(c!==it)c.style.transform=j>i0&&j<=i1?`translateY(${-h}px)`:j<i0&&j>=i1?`translateY(${h}px)`:''})};
  const up=()=>{clearTimeout(tm);removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);
   if(sorting){sorting=false;tEnd=Date.now();const ids=kids().map(k=>k.dataset.s),[m]=ids.splice(i0,1);ids.splice(i1,0,m);kids().forEach(k=>{k.style.transform='';k.classList.remove('lift')});box.classList.remove('sorting');if(i0!==i1)done(ids)}};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up)});
 box.addEventListener('touchmove',e=>{if(sorting&&e.cancelable)e.preventDefault()},{passive:false});
 box.addEventListener('click',e=>{if(Date.now()-tEnd<350){e.stopPropagation();e.preventDefault()}},true);
 box.addEventListener('contextmenu',e=>e.preventDefault());
}
const orderCols=ids=>{S.order=[...ids,...S.order.filter(c=>!ids.includes(c))];saveS()};
const orderGroups=ids=>{S.groups=ids.map(i=>S.groups.find(g=>g.id===i));saveS()};
const flip=(a,v)=>{const i=a.indexOf(v);i<0?a.push(v):a.splice(i,1)};
function all(show){if(show){S.hc=[];S.hg=[];S.hl=[]}else{S.hc=colsUsed();S.hg=S.groups.map(g=>g.id);S.hl=['arrow','line']}saveS()}
const guard=()=>{if(mode==='wait'){toast('まだ保存先に接続中です');return true}};

/* ---------- 年月えらび・目のアイコン ---------- */
const pop=$('pop'),ov=$('ov');let popK='',ymT=0;
function openPop(k){popK=k;pop.hidden=ov.hidden=false;pop.scrollTop=0;k==='ym'?drawYM():drawEye()}
const closePop=()=>{if(popK==='ym')settle();pop.hidden=true;popK=''};
ov.addEventListener('pointerdown',closePop);
ov.addEventListener('click',()=>{closePop();ov.hidden=true});
for(const t of['pointerup','pointercancel'])ov.addEventListener(t,()=>setTimeout(()=>ov.hidden=true,400));
ov.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
ov.addEventListener('wheel',()=>{closePop();ov.hidden=true},{passive:true});
const IH=44; // ドラムの1行の高さ
const picked=()=>[1900+Math.max(0,Math.min(299,Math.round($('dy').scrollTop/IH))),1+Math.max(0,Math.min(11,Math.round($('dm').scrollTop/IH)))];
function mark(){const[y,m]=picked();for(const[i,n]of[['dy',y-1900],['dm',m-1]]){const k=$(i).querySelector('.cur');if(k!==$(i).children[n]){k?.classList.remove('cur');$(i).children[n].classList.add('cur')}}}
function settle(){clearTimeout(ymT);if(pop.hidden||!$('dy'))return;const p=picked(),c=curYM();if(p[0]!==c[0]||p[1]!==c[1])goM(...p)}
function drawYM(){
 const[y,m]=curYM(),t=ymd(tdn());pop.setAttribute('aria-label','年月を選ぶ');
 const col=(id,n,f,u,td,l)=>`<div class="dr" id="${id}" tabindex="0" aria-label="${l}">${[...Array(n)].map((_,i)=>`<button tabindex="-1" data-i="${i}" class="${f+i===td?'tod':''}">${f+i}${u}</button>`).join('')}</div>`;
 pop.innerHTML=`<div class="drs">${col('dy',300,1900,'年',t[0],'年')}${col('dm',12,1,'月',t[1],'月')}</div><button class="gy w100" data-t="1">今日へ</button>`;
 $('dy').scrollTop=(y-1900)*IH;$('dm').scrollTop=(m-1)*IH;mark();
 for(const i of['dy','dm'])$(i).addEventListener('scroll',()=>{mark();clearTimeout(ymT);ymT=setTimeout(settle,160)},{passive:true});
}
const dots=g=>`<span class="ds">${g.cols.slice(0,4).map(c=>`<span class="d" style="--c:${COL[c][1]}"></span>`).join('')}</span>`;
function drawEye(){
 const y=pop.scrollTop,L={arrow:'矢印',line:'線'},cs=colsUsed();pop.setAttribute('aria-label','表示・非表示');
 const r=(k,id,on,d,n)=>`<button class="r" data-${k}="${esc(id)}" data-s="${esc(id)}" aria-pressed="${on}">${d}<span class="n">${esc(n)}</span><em>${on?'表示中':'非表示'}</em></button>`;
 pop.innerHTML=`<div class="two"><button class="gy" data-a="1">すべて表示</button><button class="gy" data-a="0">すべて非表示</button></div>${S.groups.length?`<h3>グループ</h3><div id="eg">${S.groups.map(g=>r('g',g.id,!S.hg.includes(g.id),dots(g),g.name)).join('')}</div>`:''}<h3>色</h3><div id="ec">${cs.map(c=>r('c',c,!S.hc.includes(c),`<span class="d" style="--c:${COL[c][1]}"></span>`,cname(c))).join('')||'<p class="p" style="margin-left:4px">予定に色を使うと、ここに出ます。</p>'}</div><h3>つながり</h3>${r('l','all',!S.hl.length,'<svg class="i" viewBox="0 0 24 24"><circle cx="5" cy="17" r="2.5"/><circle cx="19" cy="7" r="2.5"/><path d="M7.5 17C14 17 10 7 16.5 7"/></svg>','つながり全体')}${['arrow','line'].map(t=>r('l',t,!S.hl.includes(t),`<svg class="i" viewBox="0 0 24 24"><path d="M3 12h17${t==='arrow'?'m-6-6 6 6-6 6':''}"/></svg>`,L[t])).join('')}`;
 pop.scrollTop=y;if($('eg'))sortable($('eg'),'',i=>{orderGroups(i);drawEye()});sortable($('ec'),'',i=>{orderCols(i);drawEye()});
}
pop.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(popK==='ym'){if(d.i)b.parentElement.scrollTo({top:d.i*IH,behavior:'smooth'});else{clearTimeout(ymT);popK='';closePop();ov.hidden=true;goDay(tdn())}return}
 if(guard())return;
 if(d.a)all(d.a==='1');else{if(d.l==='all')S.hl=S.hl.length?[]:['arrow','line'];else flip(d.g?S.hg:d.c?S.hc:S.hl,d.g||d.c||d.l);saveS()}drawEye();
};

/* ---------- 下から出る画面 ---------- */
const sh=$('sheet'),sb=$('sb');let full=false,sk='',ctx=null,shT=0;
const peekY=()=>Math.max(0,sh.offsetHeight-Math.max(270,innerHeight*.38));
const sf=$('sf'),setY=(y,an=true)=>{const d=Math.max(0,y-peekY());sf.style.transition=an?'':'none';sf.style.transform=`translateY(${d}px)`;sh.style.transition=an?'':'none';sh.style.transform=`translateY(${y}px)`};
function rest(f){full=f;sh.classList.toggle('peek',!f);setY(f?0:peekY())}
function openSheet(k,t,html,f,foot='',now){ // now：動かさずにすぐ開く（続けて文字を打つとき）
 clearTimeout(shT);const was=!sh.hidden;sk=k;$('sht').innerHTML=t;sb.innerHTML=html;sh.hidden=$('bd').hidden=false;sf.hidden=!foot;sf.innerHTML=foot||'';sh.classList.toggle('ft',!!foot);sb.scrollTop=0;
 if(!was&&!now){setY(sh.offsetHeight,false);sh.offsetWidth}rest(f);if(now)setY(0,false);
}
function closeSheet(){if(sh.hidden)return;document.activeElement?.blur?.();$('bd').hidden=true;sk='';ctx=null;setY(sh.offsetHeight);shT=setTimeout(()=>{sh.hidden=sf.hidden=true;sb.innerHTML=sf.innerHTML='';sb.classList.remove('kb')},260)}
$('bd').onclick=$('shx').onclick=closeSheet;
$('gr').onclick=()=>rest(!full);
// キーボード：入力欄が画面の外や下のほうにあるままだと、iPhoneが画面全体を押し上げてしまう。
// 先に画面を開ききり、入力欄を上のほうへ寄せておく
const TY='input:not([type=date],[type=time],[type=checkbox],[type=color],[type=file]),textarea',vv=window.visualViewport;let kbT=0,kbTop=0;
const lift=el=>{
 if(!sb.contains(el)){kbTop=sb.scrollTop;return}
 const q=el.getBoundingClientRect(),t=sb.getBoundingClientRect().top,touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
 const bot=Math.max(t+70,!touch||innerHeight<520?innerHeight-70:Math.min(innerHeight*.42,vv?vv.height-70:9999)); // 520未満：キーボードの分だけ画面が縮んでいる
 if(q.bottom>bot)sb.scrollTop+=Math.min(q.bottom-bot,q.top-t-30);else if(q.top<t+8)sb.scrollTop+=q.top-t-30;
 kbTop=sb.scrollTop;
};
const kbSize=()=>{const h=vv?Math.round(innerHeight-vv.height*vv.scale):0;document.documentElement.style.setProperty('--kb',(h>80&&!sh.hidden?h:0)+'px')};
// 画面と入力欄の位置を決めてからキーボードを出す。一瞬だけ透明にすると、iPhoneは画面を押し上げない
const typeIn=el=>{rest(true);setY(0,false);clearTimeout(kbT);sb.classList.add('kb');lift(el);el.style.opacity='0';el.focus({preventScroll:true});setTimeout(()=>{el.style.opacity='';unpush()},60);lift(el)};
{let x=0,y=0,t=null; // 入力欄を触ったとき、iPhoneに任せず上の順番で開く
 sh.addEventListener('touchstart',e=>{t=e.touches.length===1&&e.target.matches(TY)?e.target:null;x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
 sh.addEventListener('touchend',e=>{const c=e.changedTouches[0];if(!t||t===document.activeElement||!e.cancelable||Math.hypot(c.clientX-x,c.clientY-y)>8)return;e.preventDefault();typeIn(t);const n=t.value.length;try{t.setSelectionRange(n,n)}catch{}},{passive:false});
}
sh.addEventListener('focusin',e=>{
 if(e.target.matches(TY)){rest(true);setY(0,false);clearTimeout(kbT);sb.classList.add('kb');lift(e.target)}
});
sh.addEventListener('focusout',()=>{clearTimeout(kbT);kbT=setTimeout(()=>{if(!document.activeElement?.matches(TY)){sb.classList.remove('kb');scrollTo(0,0)}},300)});
const unpush=()=>{kbSize();if(!sh.hidden&&(scrollY||document.body.scrollTop)){scrollTo(0,0);document.body.scrollTop=0}};
vv?.addEventListener('resize',()=>{unpush();const a=document.activeElement;if(!sh.hidden&&sb.contains(a)&&a.matches(TY))lift(a)});
vv?.addEventListener('scroll',unpush);addEventListener('scroll',unpush,{passive:true});
sh.addEventListener('wheel',e=>{if(!full&&e.deltaY>0)rest(true)},{passive:true});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!pop.hidden){closePop();ov.hidden=true}else closeSheet()}});
{let y0=0,x0=0,b=0,md=null,dy=0,inSb=false;
 sh.addEventListener('touchstart',e=>{inSb=sb.contains(e.target);y0=e.touches[0].clientY;x0=e.touches[0].clientX;md=null;dy=0;b=full?0:peekY()},{passive:true});
 sh.addEventListener('touchmove',e=>{
  if(sorting||md==='no')return;const Y=e.touches[0].clientY-y0,X=e.touches[0].clientX-x0;
  if(!md){if(Math.hypot(X,Y)<5)return;md=Math.abs(X)>Math.abs(Y)?'no':!full||Y>0&&(!sb.contains(e.target)||sb.scrollTop<=(sk==='day'&&sb.classList.contains('kb')?kbTop+2:0)&&!(e.target.tagName==='TEXTAREA'&&e.target.scrollTop>0))?'drag':'no';if(md==='no')return}
  if(e.cancelable)e.preventDefault();dy=Y;setY(Math.max(0,b+Y),false)},{passive:false});
 const end=()=>{if(md==='drag'){const kb=sb.classList.contains('kb');
  if(dy>(full&&!kb?90:50)){if(kb&&sk==='day'&&inSb&&$('title')?.value.trim()){document.activeElement?.blur?.();sb.classList.remove('kb');rest(true);sb.scrollTop=0} // 書きかけがあれば、まずキーボードだけ閉じて上へ戻る
   else closeSheet()}else rest(full||dy<-30)}md=null};
 sh.addEventListener('touchend',end);sh.addEventListener('touchcancel',end);
}

/* ---------- 題名から時刻を読み取る ---------- */
function parse(src){
 const s=[...src].map(c=>{const n=c.normalize('NFKC');return n.length===c.length?n:c}).join('');
 const TT='(午前|午後|翌日?)?\\s*(\\d{1,2})(?::(\\d{2})|時(?!間)(?:(\\d{1,2})分|(半))?)(?!\\d)',d='[-ー―‐–—−~〜]',D=`\\s*(?:${d}|から|より)\\s*`,P='(^|[^\\d:])';
 const cv=(m,i)=>{let h=+m[i+1];const x=m[i+4]?30:+(m[i+2]||m[i+3]||0),p=m[i];if(h>30||x>59)return null;if(p==='午後'&&h<12)h+=12;if(p==='午前'&&h===12)h=0;return h*60+x+(p?.[0]==='翌'&&h<24?1440:0)};
 let m,a=null,b=null,open='';
 // 「7-」「-12」「7-12」のように「時」や「:00」を省いた書き方（前後が空白か端のときだけ）
 const U='(午前|午後|翌日?)?\\s*(\\d{1,2})(?::(\\d{2})|時(?!間)(?:(\\d{1,2})分|(半))?)?(?![\\d:時])',Q='(^|\\s)',Z='(?=\\s|$)';
 const h24=(m,...i)=>m&&i.every(j=>+m[j+1]<=(m[j+2]||s.slice(m.index,m.index+m[0].length).includes('時')?30:24))?m:null;
 const both=x=>{a=cv(x,2);b=cv(x,7);if(a===null||b===null)return;if(x[2]==='午後'&&!x[7]&&b<720&&b+720>a)b+=720;if(b<=a)b+=1440};
 if(m=h24(s.match(new RegExp(Q+U+D+U+'(?:\\s*まで)?'+Z)),2,7)){both(m);if(a===null||b===null)return null}
 else if(m=h24(s.match(new RegExp(Q+d+'\\s*'+U+Z)),2)){b=cv(m,2);if(b===null)return null;a=b-60;open='to'}
 else if(m=h24(s.match(new RegExp(Q+U+`\\s*(?:${d}|から)(?!\\s*\\d|${d})`)),2)){a=cv(m,2);open='from'}
 else if(m=s.match(new RegExp(P+TT+D+TT+'(?:\\s*まで)?'))){both(m);if(a===null||b===null)return null}
 else if((m=s.match(new RegExp(P+TT+'\\s*まで')))||(m=s.match(new RegExp('(^|\\s)'+d+'\\s*'+TT)))){b=cv(m,2);if(b===null)return null;a=b-60;open='to'}
 else if(m=s.match(new RegExp(P+TT+D))){a=cv(m,2);open='from'}
 else if(m=s.match(new RegExp(P+TT)))a=cv(m,2);
 if(a===null)return null;
 const at=m.index+m[1].length;let rest=src.slice(0,at)+' '+src.slice(m.index+m[0].length);
 const q=rest.normalize('NFKC').match(/\(\s*(?:(\d+(?:\.\d+)?)時間(?:(半)|(\d+)分)?|(\d+)分間?)\s*\)/);
 if(b===null){if(q){b=a+Math.round((+q[1]||0)*60)+(q[2]?30:0)+ +(q[3]||0)+ +(q[4]||0);open=''}else b=a+60}
 if(q)rest=rest.replace(/[(（]\s*[\d０-９.．]+\s*(時間|分)[^)）]*[)）]/,' ');
 rest=rest.replace(/[(（]\s*翌[^)）]*[)）]/,' ').replace(/[\s　]+/g,' ').trim();
 return{a,b,open,title:rest||src.trim()};
}

/* ---------- 入力欄 ---------- */
let fs={};
const fld=v=>`<label>予定名<input id="title" placeholder="例：7:00-12:00 実験" maxlength="200" autocomplete="off" value="${esc(v.title)}"></label><p id="err" role="alert" hidden></p><label class="sw">終日<input type="checkbox" role="switch" id="allday" ${v.all?'checked':''}></label>
<div class="dt" id="d1"><label>開始の日付<input type="date" id="start" value="${esc(v.start)}"></label><label id="l1">時刻<input type="time" id="st" value="${esc(v.st)}"></label></div>
<div class="dt" id="d2"><label>終了の日付<input type="date" id="end" value="${esc(v.end)}"></label><label id="l2">時刻<input type="time" id="et" value="${esc(v.et)}"></label></div>
`;
// 予定の詳細：日付と時刻は、文字をタップするとその場で選べる（透明な入力欄を重ねている）
const dpill=(id,t,v,l)=>`<span class="pl"${t==='time'?` id="${id==='st'?'l1':'l2'}"`:''}><b id="${id}T"></b><input type="${t}" id="${id}" aria-label="${l}" value="${esc(v)}"></span>`;
const dform=v=>`<p id="err" role="alert" hidden></p><div class="dr2" id="d1"><em>開始</em>${dpill('start','date',v.start,'開始の日付')}${dpill('st','time',v.st,'開始の時刻')}</div><div class="dr2" id="d2"><em>終了</em>${dpill('end','date',v.end,'終了の日付')}${dpill('et','time',v.et,'終了の時刻')}</div>`;
const rform=v=>`<label class="sw">終日<input type="checkbox" role="switch" id="allday" ${v.all?'checked':''}></label>`;
const mform=v=>`<label>繰り返し<select id="rep">${[['','なし'],['d','毎日'],['w','毎週'],['w2','2週間ごと'],['m','毎月'],['y','毎年']].map(o=>`<option value="${o[0]}" ${o[0]===(v.rep||'')?'selected':''}>${o[1]}</option>`).join('')}</select></label><label id="lu">繰り返しの終了日（空欄なら無期限）<input type="date" id="until" value="${esc(v.until)}"></label><label>場所<input id="loc" maxlength="300" autocomplete="off" value="${esc(v.loc)}"></label><label>メモ<textarea id="memo" rows="3" maxlength="5000">${esc(v.memo)}</textarea></label>`;
function lbl(){if(!$('startT'))return;for(const i of['start','end'])$(i+'T').textContent=$(i).value?jp(num($(i).value),true):'日付を選ぶ';for(const i of['st','et'])$(i+'T').textContent=$(i).value?st($(i).value):'時刻'}
sh.addEventListener('change',lbl);sh.addEventListener('input',lbl);
sh.addEventListener('click',e=>{if(e.target.matches('.pl input')&&matchMedia('(pointer:fine)').matches)try{e.target.showPicker()}catch{}});
function syncF(){const a=$('allday').checked;$('l1').hidden=$('l2').hidden=a;$('d1').classList.toggle('one',a);$('d2').classList.toggle('one',a);if($('lu'))$('lu').hidden=!$('rep').value;lbl()}
const abs=(d,t)=>num($(d).value)*1440+($('allday').checked?0:mi($(t).value));
const setT=(d,t,x)=>{$(d).value=key(Math.floor(x/1440));$(t).value=hm(((x%1440)+1440)%1440)};
function bindF(v,touched){
 fs={touched,endM:false,auto:false,clean:null,open:v.open||'',d0:v.start};syncF();
 const later=()=>{const h=Math.min(new Date().getHours()+1,22);if(!$('st').value)$('st').value=p2(h)+':00';if(!$('et').value)$('et').value=hm(Math.min(mi($('st').value)+60,1439))};
 $('title').oninput=()=>{
  const p=parse($('title').value);
  if(p){const b=num(fs.d0)*1440,e0=$('end').value;$('allday').checked=false;setT('start','st',b+p.a);setT('end','et',b+p.b);if(fs.endM&&e0>$('end').value)$('end').value=e0;fs.auto=true;fs.clean=p.title;fs.open=p.open}
  else if(fs.auto){fs.auto=false;fs.clean=null;fs.open='';if(!fs.touched){$('allday').checked=true;$('start').value=fs.d0;if(!fs.endM)$('end').value=fs.d0}}
  syncF();
 };
 $('allday').onchange=()=>{fs.touched=true;fs.open='';if(!$('allday').checked)later();chk(true);syncF()};
 const chk=s=>{if(!$('start').value||!$('end').value||!$('allday').checked&&(!$('st').value||!$('et').value))return;const a=abs('start','st'),b=abs('end','et');if(a<=b)return;const A=$('allday').checked;if(s)A?$('end').value=$('start').value:setT('end','et',a+60);else A?$('start').value=$('end').value:setT('start','st',b-60)};
 $('start').onchange=()=>{fs.touched=true;if($('start').value)fs.d0=$('start').value;chk(true)};
 $('st').onchange=()=>{fs.touched=true;if(fs.open==='to')fs.open='';if(fs.open==='from'&&$('st').value)setT('end','et',abs('start','st')+60);chk(true)};
 $('end').onchange=()=>{fs.touched=fs.endM=true;fs.open='';chk(false)};
 $('et').onchange=()=>{fs.touched=true;if(fs.open==='from')fs.open='';if(fs.open==='to'&&$('et').value)setT('start','st',abs('end','et')-60);chk(false)};
 if($('rep'))$('rep').onchange=syncF;
}
function readF(){
 const v={all:$('allday').checked};for(const i of['title','start','st','end','et','rep','until','loc','memo'])if($(i))v[i]=$(i).value;return v;
}
function valF(){
 const v=readF(),bad=t=>{$('err').textContent=t;$('err').hidden=false;if(!full)rest(true);$('err').scrollIntoView({block:'center'});return null};
 v.title=(fs.clean??v.title).trim();if(!v.title)return bad('予定名を入力してください。');
 if(!v.start||!v.end)return bad('開始と終了の日付を入力してください。');
 if(v.start<'1900-01-01'||v.end>'2199-12-31')return bad('1900年から2199年までの日付を入力してください。');
 if(!v.all&&(!v.st||!v.et))return bad('時刻を入力するか、「終日」をオンにしてください。');
 if(num(v.end)-num(v.start)>366)return bad('1つの予定は1年以内にしてください。');
 if(v.rep&&v.until&&v.until<v.start)return bad('繰り返しの終了日は開始日以降にしてください。');
 if(v.all){v.st=v.et='';v.open=''}else v.open=fs.open;
 return v;
}
let busy=false;
async function run(b,f){if(busy)return;busy=true;if(b)b.disabled=true;try{await f()}catch(e){const m=why(e);if($('err')){$('err').textContent=m;$('err').hidden=false}toast(m)}busy=false;if(b)b.disabled=false}

/* ---------- 日付をタップ：一覧と追加 ---------- */
const evRow=(x,ex='')=>`<button class="ev" data-k="${esc(x.k)}" style="--c:${COL[x.e.color][1]}"><u></u><span>${esc(x.e.title)}<small>${esc(tstr(x,!!ex))}${x.e.loc?'　'+esc(x.e.loc):''}${ex&&!vis(x.e)?'　非表示中':''}</small></span></button>`;
function openDay(n,o={}){
 sel=n;const lk=act?.k==='link',v={title:'',start:key(n),end:key(n),st:'',et:'',all:true,...o.v};
 openSheet('day',jp(n,true)+(hol(n)?`<small>${hol(n)}</small>`:''),`<section id="dl"></section>`+(lk?'':`<section><h3>予定を追加</h3><div id="cs" style="margin:0 0 6px"></div><form class="f" id="ff" novalidate style="margin-bottom:14px">${fld(v)}</form><button class="go w100" id="fs" form="ff">追加する</button></section>`),!!o.full);
 ctx={n};drawDL();if(lk)return;bindF(v,!!o.touched);nc={color:'cal',fill:'',...o.c};adv=false;tone=toneOf(nc.color);drawCS();
 $('ff').onsubmit=e=>{e.preventDefault();const v=valF();if(v)run($('fs'),async()=>{await saveEv({...v,id:newId(),color:nc.color,fill:nc.fill,rep:'',until:'',loc:'',memo:'',ex:[]});const d=num(v.start);document.activeElement?.blur?.();if(sk==='day')openDay(d);toast('予定を追加しました')})};
}

// その日の一覧。左へスワイプすると「削除する」が出る
function drawDL(){
 if(sk!=='day'||!$('dl'))return;const lk=act?.k==='link';
 const L=dayOcc(ctx.n);$('dl').hidden=!L.length&&!lk;
 $('dl').innerHTML=L.map(x=>lk?evRow(x):`<div class="sr"><div class="swd">${x.e.rep?`<button data-sd="1" data-x="${esc(x.k)}">この日を<br>削除</button><button data-sd="a" data-x="${esc(x.k)}">すべて<br>削除</button>`:`<button data-sd="a" data-x="${esc(x.k)}">削除する</button>`}</div>${evRow(x)}</div>`).join('')||'<p class="p">予定はありません</p>';
}
{let r=null,x0=0,y0=0,b=0,dx=0,md=null,op=null;
 const wOf=r=>r.firstElementChild.offsetWidth,put=(r,x,an)=>{const e=r.lastElementChild;e.style.transition=an?'transform .18s':'none';e.style.transform=x?`translateX(${x}px)`:''};
 const shut=()=>{if(op?.isConnected){const o=op;put(o,0,true);setTimeout(()=>{if(op!==o)o.classList.remove('op')},180)}op=null};
 sb.addEventListener('touchstart',e=>{const q=e.target.closest('.sr');if(op&&op!==q)shut();r=q&&!e.target.closest(".swd")?q:null;if(!r)return;x0=e.touches[0].clientX;y0=e.touches[0].clientY;b=op===r?-wOf(r):0;dx=b;md=null},{passive:true});
 sb.addEventListener('touchmove',e=>{if(!r||md==='no')return;const X=e.touches[0].clientX-x0,Y=e.touches[0].clientY-y0;
  if(!md){if(Math.hypot(X,Y)<5)return;md=Math.abs(X)>Math.abs(Y)?'x':'no';if(md==='no')return;r.classList.add('op')}
  if(e.cancelable)e.preventDefault();dx=Math.max(-wOf(r)-24,Math.min(0,b+X));put(r,dx)},{passive:false});
 const end=()=>{if(r&&md==='x'){const w=wOf(r);if(dx<(b?-w*.7:-w*.35)){put(r,-w,true);op=r}else{op=r;shut()}}r=null};
 sb.addEventListener('touchend',end);sb.addEventListener('touchcancel',end);
 sb.addEventListener('click',e=>{ // 開いている行を触ったら、詳細を開かずに戻す
  const d=e.target.closest('[data-sd]');
  if(d){e.stopImmediatePropagation();if(guard())return;const x=xOf(d.dataset.x);if(!x)return drawDL();op=null;run(d,()=>d.dataset.sd==='1'?delDay(x,drawDL):delAll(x.e,drawDL))}
  else if(op&&op.contains(e.target)){e.stopImmediatePropagation();shut()}
 });
}

/* ---------- 削除（直後なら元に戻せる） ---------- */
async function delAll(e,f){const d=docs.get(e.id),ks=links.filter(k=>k.a===e.id||k.b===e.id).map(k=>[k.id,docs.get(k.id)]);await write(e.id,null);f();toast('予定を削除しました',async()=>{await write(e.id,d);for(const[i,k]of ks)await write(i,k);drawDL()});for(const[i]of ks)await write(i,null)}
async function delDay(x,f){const id=x.e.id,d=docs.get(id);await write(id,{...d,ex:[...(d.ex||[]),key(x.s)]});f();toast(jp(x.s)+'だけ削除しました',async()=>{await write(id,d);drawDL()})}

/* ---------- 予定の詳細 ---------- */
const xOf=k=>{const i=k.lastIndexOf('|');return find(k.slice(0,i),k.slice(i+1))};
let tone='',adv=false,nc={color:'cal',fill:''};
const toneOf=c=>/^c\d+[ld]$/.test(c)?c.slice(-1):'';
function openDetail(x,o={}){
 const e=x.e;tone=toneOf(e.color);adv=false;
 const v0=o.v||e;
 openSheet('ev',`<input id="title" form="ff" aria-label="予定名" maxlength="200" autocomplete="off" value="${esc(v0.title)}">`,`<form id="ff" novalidate></form><section>${dform(v0)}<p class="p" id="inf" hidden></p></section><section id="cs"></section><section class="f">${rform(v0)}</section><section class="two"><button class="gy" id="bdup">複数日に複製</button><button class="gy" id="blink">線でつなぐ</button></section><section id="ks"></section><section class="f">${mform(v0)}</section>`,!!o.full,`${e.rep?'<button type="button" class="rd" id="d1b">この日を削除</button>':''}<button type="button" class="rd" id="del">${e.rep?'すべて削除':'予定を削除'}</button><button class="go" id="fs" form="ff">変更を保存</button>`);
 ctx={k:x.k,id:e.id};bindF(e,true);
 if(e.rep||e.open){$('inf').textContent=(e.rep?'この回：':'')+tstr(x,true)+(e.rep?'。変更は、すべての繰り返しに反映されます。':'');$('inf').hidden=false}
 drawCS();drawKS();
 $('bdup').onclick=()=>{if(guard())return;closeSheet();act={k:'dup',x:xOf(x.k)||x,days:new Set()};bar();draw()};
 $('blink').onclick=()=>{if(guard())return;closeSheet();act={k:'link',from:xOf(x.k)||x,t:'arrow'};bar();draw()};
 $('ff').onsubmit=ev=>{ev.preventDefault();const v=valF();if(v)run($('fs'),async()=>{const c=N.get(e.id)?.e||e;await saveEv({...c,...v,until:v.rep?v.until:'',ex:v.rep?c.ex||[]:[]});closeSheet();toast('変更を保存しました')})};
 const two=(b,f)=>{let arm=0;const t0=b.textContent;b.onclick=()=>{if(!arm){arm=1;b.textContent='もう一度押す';b.style.cssText='background:var(--red);color:#fff';setTimeout(()=>{arm=0;b.textContent=t0;b.style.cssText=''},4000)}else run(b,f)}};
 two($('del'),()=>delAll(e,closeSheet));
 if($('d1b'))two($('d1b'),()=>delDay(x,closeSheet));
}
const cur=()=>N.get(ctx?.id)?.e;
const seg=(a,v,k)=>`<div class="seg">${a.map(o=>`<button type="button" data-${k}="${o[0]}" aria-pressed="${o[0]===v}">${o[1]}</button>`).join('')}</div>`;
const pk=()=>sk==='day'?nc:cur(); // 色を選んでいる相手（新しい予定か、開いている予定）
const named=()=>{const a=Object.keys(S.names).filter(c=>COL[c]),o=S.order.filter(c=>a.includes(c));return[...o,...Object.keys(COL).filter(c=>a.includes(c)&&!o.includes(c))]};
function drawChips(){
 let e=pk();if(!e||!$('ch'))return;if(xP&&xP.id===e.id)e={...e,color:xP.c};const a=named();if(!a.includes('cal'))a.unshift('cal');if(!a.includes(e.color))a.push(e.color);
 $('ct').textContent='色：'+cname(e.color);
 $('ch').innerHTML=a.map(c=>`<button type="button" class="chip" data-c="${c}" aria-pressed="${e.color===c}"><span class="d" style="--c:${COL[c][1]}"></span>${esc(cname(c))}</button>`).join('');
}
const cpick=(id,c)=>`<label class="${c[0]==='x'?'sel':''}" style="--c:${COL[c][1]}"><i></i><input type="color" id="${id}" aria-label="好きな色を選ぶ" value="${c[0]==='x'?'#'+c.slice(1):COL[c][1]}"></label>`;
const PT='<p class="p">虹色の丸を押すと、グリッドやスペクトラムから好きな色を選べます。</p>';
// 選んでいる途中で画面を作り直すと色選びが閉じるので、印だけを付け替える
let xT=0,xP=null;
function xmark(t,c){const g=t.closest('.cg');g.querySelectorAll('[aria-pressed=true]').forEach(b=>b.setAttribute('aria-pressed','false'));t.parentElement.className='sel';t.parentElement.style.setProperty('--c',COL[c][1])}
function xflush(){clearTimeout(xT);const q=xP;xP=null;if(!q)return;const e=N.get(q.id)?.e;if(e&&e.color!==q.c)saveEv({...e,color:q.c}).catch(x=>toast(why(x)))}
function pickX(t){
 const c=xcol('x'+t.value.slice(1).toLowerCase());
 if(t.id==='xn'){ce.x=c;return xmark(t,c)}
 if(sk==='day')nc.color=c;else{if(guard())return;clearTimeout(xT);xP={id:ctx.id,c};xT=setTimeout(xflush,500)}
 xmark(t,c);const m=$('cnm');if(m){m.dataset.nm=c;m.placeholder=COL[c][0];m.value=S.names[c]||''}drawChips();
}
function drawCS(){
 const e=pk();if(!e||!$('cs'))return;
 $('cs').innerHTML=`<h3 id="ct"></h3><div id="ch" class="row" style="margin-top:0"></div><button type="button" class="more" data-adv="1" aria-expanded="${adv}">詳細設定 ${adv?'▴':'▾'}</button>`+(adv?`<div class="row" style="margin-top:0">${seg([['l','明るい'],['','ふつう'],['d','暗い']],tone,'tone')}${seg([['solid','塗りつぶし'],['half','半透明']],e.fill||S.fill,'fill')}</div><div class="cg"><button type="button" class="cal" data-c="cal" aria-label="カレンダーの色" aria-pressed="${e.color==='cal'}"><i style="--c:${COL.cal[1]}"></i></button>${PAL.map(i=>{const c='c'+i+tone;return`<button type="button" data-c="${c}" aria-label="${esc(cname(c))}" aria-pressed="${e.color===c}"><i style="--c:${COL[c][1]}"></i></button>`}).join('')}${cpick('xc',e.color)}</div>${PT}<label class="lb">この色の名前（付けると候補に出ます）<input id="cnm" data-nm="${e.color}" placeholder="${esc(COL[e.color][0])}" maxlength="40" autocomplete="off" value="${esc(S.names[e.color]||'')}" style="color:var(--ink)"></label>`:'');
 drawChips();
}
function drawKS(){
 const id=ctx?.id,o=ctx?.k?.split('|').pop();if(!$('ks'))return;
 const a=links.filter(k=>{const n=N.get(id);return k.a===id&&(!n?.e.rep||k.ao===o)||k.b===id&&(!n?.e.rep||k.bo===o)});
 $('ks').innerHTML='<h3>つながり</h3>'+(a.map(k=>{const y=k.a===id?find(k.b,k.bo):find(k.a,k.ao);return y?`<div class="r" style="padding:0"><span class="n">${esc(y.e.title)}<br><em>${esc(jp(y.s))}</em></span><button class="st" data-kt="${esc(k.id)}">${k.t==='arrow'?'矢印':'線'}</button><button class="st rd" data-kd="${esc(k.id)}">解除</button></div>`:''}).join('')||'<p class="p">つながっている予定はありません</p>');
}
const unhide=t=>{if(S.hl.includes(t)){S.hl=S.hl.filter(x=>x!==t);saveS()}};

/* ---------- 複製・線でつなぐ ---------- */
function bar(){
 const b=$('mb');b.hidden=!act;$('ft').hidden=!!act;if(!act){fit();return}
 b.innerHTML=act.k==='dup'?`<p>「${esc(act.x.e.title)}」を入れる日付をタップ</p><button class="gy" data-x="end">やめる</button><span class="sp"></span><button class="go" data-x="dup" ${act.days.size?'':'disabled'}>${act.days.size}日に複製する</button>`:`<p>「${esc(act.from.e.title)}」とつなぐ予定をタップ</p><span class="lb">種類</span>${seg([['arrow','矢印'],['line','線']],act.t,'t')}<span class="sp"></span><button class="go" data-x="end">完了</button>`;
 fit();
}
$('mb').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.t){act.t=b.dataset.t;return bar()}
 if(b.dataset.x==='end'){act=null;bar();return draw()}
 run(b,async()=>{const{x,days}=act,e=x.e,len=num(e.end)-num(e.start);for(const d of[...days].sort((a,b)=>a-b)){await write(newId(),{...raw(e),start:key(d),end:key(d+len),rep:'',until:'',ex:[]});days.delete(d)}toast('複製しました');act=null;bar();draw()});
};
function linkTo(y){
 const a=act.from;if(y.k===a.k)return toast('別の予定をタップしてください');
 const same=links.find(k=>{const p=k.a+'|'+k.ao,q=k.b+'|'+k.bo;const f=find(k.a,k.ao)?.k||p,g=find(k.b,k.bo)?.k||q;return f===a.k&&g===y.k||f===y.k&&g===a.k});
 const t=act.t;act.from=y;unhide(t);
 run(null,async()=>{await write(same?.id||'k'+newId(),{kind:'link',a:a.e.id,ao:key(a.s),b:y.e.id,bo:key(y.s),t});toast('つなぎました。続けてタップできます')});bar();draw();
}
function pickEv(k,f){const x=xOf(k);if(!x)return;if(act?.k==='link'){if(!sh.hidden)closeSheet();linkTo(x)}else openDetail(x,{full:f})}
function pickDay(n,o){if(act?.k==='dup'){act.days.has(n)?act.days.delete(n):act.days.add(n);bar();draw()}else openDay(n,o)}
mI.onclick=e=>{const r=e.target.closest('.w');if(!r)return;const b=e.target.closest('.b');if(b&&act?.k!=='dup')return pickEv(b.dataset.k);
 const c=e.target.closest('.c');if(c)return pickDay(+c.dataset.d);const q=r.getBoundingClientRect(),i=[...rows].find(z=>z[1]===r)[0];pickDay(M0+i*7+Math.max(0,Math.min(6,Math.floor((e.clientX-q.left)/q.width*7))))};
$('wd').onclick=e=>{const b=e.target.closest('[data-d]');if(b)pickDay(+b.dataset.d)};
$('wv').onclick=e=>{const b=e.target.closest('[data-k]');if(b&&act?.k!=='dup')return pickEv(b.dataset.k);
 const q=$('wc').getBoundingClientRect(),c=Math.floor((e.clientX-q.left)/q.width*7);if(c<0||c>6)return;const n=M0+week*7+c;
 if(act||!$('wg').contains(e.target))return pickDay(n);
 const m=Math.max(0,Math.min(1410,Math.floor((e.clientY-q.top)/HR*2)*30)),z=n*1440+m+60;
 openDay(n,{touched:true,full:true,v:{all:false,st:hm(m),end:key(Math.floor(z/1440)),et:hm(z%1440)}})};

/* ---------- 検索 ---------- */
const nq=s=>String(s).normalize('NFKC').toLowerCase();
function openFind(q=''){
 openSheet('find','予定を検索',`<input id="q" type="search" placeholder="予定の名前" aria-label="予定の名前" autocomplete="off" value="${esc(q)}"><div id="res"></div>`,true,'',true);
 $('q').oninput=hits;hits();typeIn($('q'));
}
function hits(){
 const q=nq($('q').value.trim()),t=tdn(),r=[];if(!q){$('res').innerHTML='<p class="p">名前の一部を入れると、前後2年の予定から探します。</p>';return}
 for(const n of N.values())if(nq(n.e.title).includes(q)){if(!n.e.rep){if(n.s+n.len>=t-731&&n.s<=t+731)r.push(occ(n,n.s))}else for(let b=Math.max(n.s,t-731);b<=t+731;b++)if(starts(n,b))r.push(occ(n,b))}
 r.sort((a,b)=>a.s-b.s||cmp(a,b));
 $('res').innerHTML=`<p class="p">${r.length>200?`${r.length}件のうち、先の200件を表示`:r.length+'件'}</p>`+r.slice(0,200).map(x=>evRow(x,'1')).join('');
}

/* ---------- 設定 ---------- */
let ge=null,ce=null,dc=''; // 編集中のグループ・追加中の色・削除を確かめている色
function holdDel(box){
 let tm=0,x=0,y=0;const off=()=>clearTimeout(tm);
 box.addEventListener('pointerdown',e=>{off();const q=e.target.closest('[data-s]');if(e.button||!q||e.target.closest('.h,.st'))return;x=e.clientX;y=e.clientY;
  tm=setTimeout(()=>{const c=q.dataset.s;if(!q.isConnected||dc===c)return;navigator.vibrate?.(10);if(c==='cal')return toast('「カレンダーの色」は削除や変更ができません');document.activeElement?.blur?.();if(ce?.from)ce=null;dc=c;drawSet()},480)});
 box.addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-x,e.clientY-y)>8)off()});
 for(const t of['pointerup','pointercancel','pointerleave'])box.addEventListener(t,off);
}
async function delCol(c){
 const o=structuredClone(S),ids=[...N.values()].filter(n=>n.e.color===c).map(n=>n.e.id),nm=cname(c),no=a=>a.filter(v=>v!==c);
 const put=col=>Promise.all(ids.filter(i=>N.has(i)).map(i=>write(i,{...raw(N.get(i).e),color:col})));
 delete S.names[c];S.used=no(S.used);S.order=no(S.order);S.hc=no(S.hc);S.groups=S.groups.map(g=>({...g,cols:no(g.cols)}));if(ge)ge.cols=no(ge.cols);saveS();
 await put('cal');drawSet();
 toast(`「${nm}」を削除しました`,async()=>{if(o.names[c])S.names[c]=o.names[c];S.used=o.used;S.order=o.order;S.hc=o.hc;S.groups=S.groups.map(g=>{const b=o.groups.find(q=>q.id===g.id);return b?{...g,cols:b.cols}:g});saveS();await put(c);drawSet()});
}
async function moveCol(c,n,nm){ // 色 c を n に変える。その色の予定・グループ・並び・表示の設定も引き継ぐ
 const o=structuredClone(S),to=a=>a.map(v=>v===c?n:v),old=cname(c);
 const ids=n===c?[]:[...N.values()].filter(q=>q.e.color===c).map(q=>q.e.id),put=(a,b)=>Promise.all(ids.filter(i=>N.get(i)?.e.color===a).map(i=>write(i,{...raw(N.get(i).e),color:b})));
 S.order=to(colsUsed());S.used=to(S.used);if(!S.used.includes(n))S.used.push(n);S.hc=to(S.hc);S.groups=S.groups.map(g=>({...g,cols:to(g.cols)}));if(ge)ge.cols=to(ge.cols);
 delete S.names[c];if(nm)S.names[n]=nm;saveS();await put(c,n);drawSet();
 toast(`「${old}」を変更しました`,async()=>{delete S.names[n];if(o.names[c])S.names[c]=o.names[c];S.used=o.used;S.order=o.order;S.hc=o.hc;S.groups=S.groups.map(g=>{const b=o.groups.find(q=>q.id===g.id);return b?{...g,cols:b.cols}:g});saveS();await put(n,c);drawSet()});
}
const ceHTML=()=>`<div style="margin-top:12px"><label class="lb">色の名前<input id="cn" placeholder="例：実験" maxlength="40" autocomplete="off" value="${esc(ce.name)}" style="color:var(--ink);margin-top:3px"></label><div class="row">${seg([['l','明るい'],['','ふつう'],['d','暗い']],ce.t,'nt')}</div><div class="cg">${PAL.map(i=>{const c='c'+i+ce.t;return`<button data-nc="${i}" aria-label="${esc(cname(c))}" aria-pressed="${!ce.x&&ce.i===i}"><i style="--c:${COL[c][1]}"></i></button>`}).join('')}${cpick('xn',ce.x||'c'+ce.i+ce.t)}</div>${PT}${!ce.from&&!ce.x&&S.names['c'+ce.i+ce.t]?`<p class="p">この色には「${esc(S.names['c'+ce.i+ce.t])}」という名前が付いています。追加すると新しい名前に変わります。</p>`:''}<div class="row"><button class="go" data-ns="1">${ce.from?'変更する':'追加'}</button><button class="gy" data-ns="0">やめる</button></div></div>`;
const delRow=c=>{if(ce?.from===c)return`<div data-s="${c}">${ceHTML()}</div>`;const n=[...N.values()].filter(n=>n.e.color===c).length;return`<div data-s="${c}"><div class="r" style="padding:0"><span class="d" style="--c:${COL[c][1]}"></span><span class="n">「${esc(cname(c))}」<br><em>${n?`予定${n}件。削除しても予定は残り、「カレンダーの色」に変わります`:'この色の予定はありません'}</em></span></div><div class="row" style="margin:0 0 10px"><button class="st" data-dc="e">色を変える</button><button class="st rd" data-dc="1">削除</button><button class="st" data-dc="0">やめる</button></div></div>`};
function openSet(){ge=ce=imp=null;dc='';openSheet('set','設定','',true);drawSet()}
function drawSet(){
 if(sk!=='set')return;const y=sb.scrollTop,cs=colsUsed(),cust=S.bg&&!BG.some(b=>b[1]===S.bg),hd='<span class="h" role="img" aria-label="並べ替え">≡</span>';
 sb.innerHTML=`<section><h3>色の名前と表示・非表示</h3><div id="sc">${cs.map(c=>c===dc?delRow(c):`<div class="r" style="padding:0" data-s="${c}">${hd}<span class="d" style="--c:${COL[c][1]}"></span><span class="n"><input data-nm="${c}" aria-label="${esc(COL[c][0])}の名前" placeholder="${esc(COL[c][0])}" maxlength="40" value="${esc(S.names[c]||'')}"></span><button class="st" data-hc="${c}" aria-pressed="${!S.hc.includes(c)}">${S.hc.includes(c)?'非表示':'表示中'}</button></div>`).join('')||'<p class="p">予定に使った色と、名前を付けた色が、ここに出ます。</p>'}</div>${cs.length?'<p class="p">色を長押しすると、色の変更と削除ができます。</p>':''}${ce&&!ce.from?ceHTML():'<div class="row"><button class="gy" data-na="1">＋ 色を追加</button></div>'}</section>
<section><h3>グループ</h3><div id="sg">${S.groups.map(g=>`<div class="r" style="padding:0" data-s="${esc(g.id)}">${hd}${dots(g)}<button class="n" style="text-align:left;padding:0" data-ge="${esc(g.id)}">${esc(g.name)}<br><em>編集</em></button><button class="st" data-hg="${esc(g.id)}" aria-pressed="${!S.hg.includes(g.id)}">${S.hg.includes(g.id)?'非表示':'表示中'}</button></div>`).join('')}</div>${ge?`<div class="f" style="margin-top:8px"><input id="gn" placeholder="グループの名前" aria-label="グループの名前" maxlength="40" value="${esc(ge.name)}"><div>${cs.map(c=>`<button class="r" data-gc="${c}" aria-pressed="${ge.cols.includes(c)}"><span class="d" style="--c:${COL[c][1]}"></span><span class="n">${esc(cname(c))}</span><em>${ge.cols.includes(c)?'✓ 入れる':'入れない'}</em></button>`).join('')||'<p class="p">先に予定へ色を付けてください。</p>'}</div><div class="row"><button class="go" data-gs="1">保存</button><button class="gy" data-gs="0">やめる</button>${ge.id?'<button class="rd" data-gs="d">グループを削除</button>':''}</div></div>`:'<div class="row"><button class="gy" data-ge="">＋ グループを作る</button><button class="gy" data-a="1">すべて表示</button></div>'}</section>
<section><h3>背景の色</h3><div class="cg"><button data-bg="" aria-label="標準" aria-pressed="${!S.bg}"><i style="background:linear-gradient(135deg,#fff 50%,#141416 50%)"></i></button>${BG.map(b=>`<button data-bg="${b[1]}" aria-label="${b[0]}" aria-pressed="${S.bg===b[1]}"><i style="--c:${b[1]}"></i></button>`).join('')}<label class="${cust?'sel':''}" style="--c:${S.bg||'#ffffff'}"><i></i><input type="color" id="bgc" aria-label="好きな色" value="${cust?S.bg:'#ffffff'}"></label></div><p class="p">左端が標準、虹色の丸でグリッドやスペクトラムから好きな色を選べます。</p></section>
<section><h3>週の始まり</h3>${seg([['mon','月曜日'],['sun','日曜日']],S.ws,'ws')}</section>
<section><h3>予定の塗り方</h3>${seg([['solid','塗りつぶし'],['half','半透明']],S.fill,'sf')}</section>
${ioHTML()}
<section><h3>カレンダーと保存の状態</h3><div class="r" style="padding:0"><span class="d" style="--c:${COL.cal[1]}"></span><span class="n">マイカレンダー</span><em>${mode==='wait'?'読み取り専用':'書き込める'}</em></div><p class="p">読み込んでいる予定：${N.size}件</p><p class="p">読み込みの状態：${esc(state)}</p><p class="p">やりとり ${ops}回</p><p class="p">${OFF?'オフライン版です。':''}iPhone標準のカレンダーとは連動しません。予定は${OFF?'この端末の中だけ':mode==='db'?'あなたのClaudeアカウント':'このブラウザ'}に保存されます。</p></section>`;
 sb.scrollTop=y;sortable($('sc'),'.h',i=>{orderCols(i);drawSet()});sortable($('sg'),'.h',i=>{orderGroups(i);drawSet()});
 $('bgc').oninput=e=>{if(guard())return;const t=e.target;S.bg=t.value;saveS();t.closest('.cg').querySelectorAll('[aria-pressed=true]').forEach(b=>b.setAttribute('aria-pressed','false'));t.parentElement.className='sel';t.parentElement.style.setProperty('--c',t.value)};
 holdDel($('sc'));
}
sb.addEventListener('input',e=>{const t=e.target;if(t.id==='xc'||t.id==='xn')return pickX(t);if(t.dataset.nm){if(mode==='wait')return;const v=t.value.trim();if(v)S.names[t.dataset.nm]=v;else delete S.names[t.dataset.nm];saveS();if(sk!=='set')drawChips()}else if(t.id==='gn')ge.name=t.value;else if(t.id==='cn')ce.name=t.value});
sb.addEventListener('change',async e=>{if(e.target.id==='impf'&&e.target.files[0])try{ask(await e.target.files[0].text())}catch{toast('ファイルを読めませんでした')}});
sb.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.k){const x=xOf(d.k);if(!x)return;if(sk==='find')goDay(x.s);return pickEv(d.k,sk==='day')}
 if(sk==='ev'||sk==='day'){
  if(d.adv){adv=!adv;if(adv)rest(true);drawCS()}
  else if('tone'in d){tone=d.tone;const c=pk();if(c&&/^c\d/.test(c.color)){upd({color:c.color.replace(/[ld]$/,'')+tone})}else drawCS()}
  else if(d.fill)upd({fill:d.fill});else if(d.c){tone=d.c==='cal'?tone:toneOf(d.c);upd({color:d.c})}
  else if(d.kt){const k=docs.get(d.kt),t=k.t==='arrow'?'line':'arrow';unhide(t);run(b,async()=>{await write(d.kt,{...k,t});drawKS()})}
  else if(d.kd)run(b,async()=>{await write(d.kd,null);drawKS()});
  return;
 }
 if(sk!=='set')return;
 if(d.io){if(guard())return;const k=d.io;if(k==='file')return saveFile();if(k==='copy')return copyAll();if(k==='paste')return ask($('impt').value.trim());if(k==='no'){imp=null;return drawSet()}return putAll(k==='swap')}
 if(d.na){ce={i:PAL.find(i=>!S.names['c'+i])??0,t:'',name:'',x:''};drawSet();typeIn($('cn'));return}
 if('nt'in d){ce.t=d.nt;ce.x='';return drawSet()}
 if(d.nc){ce.i=+d.nc;ce.x='';return drawSet()}
 if(d.ns==='0'){ce=null;dc='';return drawSet()}
 if('ge'in d){const g=S.groups.find(g=>g.id===d.ge);ge=g?structuredClone(g):{id:'',name:'',cols:[]};drawSet();typeIn($('gn'));return}
 if(d.gc){flip(ge.cols,d.gc);return drawSet()}
 if(d.gs==='0'){ge=null;return drawSet()}
 if(d.dc==='0'){dc='';return drawSet()}
 if(d.dc==='e'){const m=/^c(\d+)([ld]?)$/.exec(dc);ce={from:dc,i:m?+m[1]:PAL[0],t:m?m[2]:'',x:m?'':dc,name:S.names[dc]||''};return drawSet()}
 if(guard())return;
 if(d.dc){const c=dc;dc='';return run(b,()=>delCol(c))}
 if(d.ns&&ce.from){const c=ce.from,n=ce.x||'c'+ce.i+ce.t,nm=ce.name.trim();if(n!==c&&colsUsed().includes(n))return toast(`この色は「${cname(n)}」で使っています。別の色を選んでください`);ce=null;dc='';return run(b,()=>moveCol(c,n,nm))}
 if(d.ns){const n=ce.name.trim();if(!n)return toast('色の名前を入れてください');S.names[ce.x||'c'+ce.i+ce.t]=n;ce=null}
 else if('bg'in d)S.bg=d.bg;else if(d.ws)S.ws=d.ws;else if(d.sf)S.fill=d.sf;else if(d.hc)flip(S.hc,d.hc);else if(d.hg)flip(S.hg,d.hg);else if(d.a)all(true);
 else if(d.gs==='d'){S.groups=S.groups.filter(g=>g.id!==ge.id);S.hg=S.hg.filter(i=>i!==ge.id);ge=null}
 else if(d.gs){if(!ge.name.trim()||!ge.cols.length)return toast('名前を入れて、色を1つ以上選んでください');ge.name=ge.name.trim();const i=S.groups.findIndex(g=>g.id===ge.id);if(i<0)S.groups.push({...ge,id:newId()});else S.groups[i]=ge;ge=null}
 else return;
 saveS();drawSet();
});
function upd(p){xflush();if(sk==='day'){Object.assign(nc,p);return drawCS()}const e=cur();if(!e||guard())return;const n={...e,...p};saveEv(n).catch(x=>{toast(why(x));drawCS()});drawCS()}

/* ---------- ボタンと起動 ---------- */
$('ttl').onclick=()=>openPop('ym');$('eye').onclick=()=>openPop('eye');$('find').onclick=()=>openFind();$('set').onclick=openSet;
$('vm').onclick=()=>setView('m');$('vw').onclick=()=>setView('w');
$('today').onclick=()=>{sel=tdn();goDay(sel);if(view==='w')$('ws').scrollTop=Math.max(0,new Date().getHours()-2)*HR};
$('add').onclick=()=>{const[y,m]=curYM(),s=ymd(sel),t=tdn(),T2=ymd(t);openDay(view==='w'?(wix(sel)===week?sel:wix(t)===week?t:M0+week*7):s[0]===y&&s[1]===m?sel:T2[0]===y&&T2[1]===m?t:firstOf(y,m),{full:true})};
const tick=()=>{const t=tdn();if(t!==lastT){if(sel===lastT)sel=t;lastT=t;draw()}else if($('nl'))$('nl').style.top=nowY()+'px'};
setInterval(tick,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
new ResizeObserver(()=>{if(view==='m')fit();else linksW();if(!sh.hidden&&!full)setY(peekY(),false)}).observe(document.querySelector('main'));
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',draw);
new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
const boot=async d=>{
 draw();goDay(tdn());connect();
 if(d?.sk==='day'){openDay(d.n,{v:d.v,touched:d.touched,full:true,c:d.c});$('title').oninput()}
 else if(d?.sk==='ev'){for(let i=0;i<50&&!N.has(d.k.split('|')[0]);i++)await new Promise(r=>setTimeout(r,200));const x=xOf(d.k);if(x&&sh.hidden)openDetail(x,{v:d.v,full:true})}
};
const hot=window.claude?.hot;
hot?.snapshot?.(()=>!sh.hidden&&$('ff')?{sk,n:ctx?.n,k:ctx?.k,v:readF(),touched:fs.touched,c:nc}:{});
hot?.ready?hot.ready(boot):boot(hot?.data);
if(/^(localhost|127\.0\.0\.1)$/.test(location.hostname))window.__t={parse,hol,num,key,wk,goM,S:()=>S,docs:()=>docs,links:()=>links}; // 手元の動作確認用
}
