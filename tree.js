'use strict'
const $ = id => document.getElementById(id)
const paths={
  sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
  mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5"/>',
  daily:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-12 5 2 2 4-4"/>',
  book:'<path d="M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14M6 9l3 .5M6 13l3 .5M15 9.5l3-.5M15 13.5l3-.5"/>',
  dice:'<rect x="3" y="3" width="18" height="18" rx="4"/><path stroke-width="3.3" d="M8 8h.02M16 8h.02M12 12h.02M8 16h.02M16 16h.02"/>',
  down:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  plane:'<path d="M2 11 22 3l-7 19-4-8-9-3zm9 3L22 3"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  star:'<path d="m12 2 3.1 6.6 7 .8-5.2 5.1 1.5 7.2-6.4-3.6-6.4 3.6 1.5-7.2L2 9.4l6.9-.8z"/>',
  replay:'<path d="M3 4v6h6m-6 0a9 9 0 1 1 2 8"/>',
  gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8C4 8 6 1 9 3q2 1 3 5c8 0 6-7 3-5q-2 1-3 5"/>'
}
const icon = k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+paths[k]+'</svg>'
const mkey='naiwa-tree.17.0'
const empty=()=>({mood:null,items:{},sugar:0,exchanges:0,signature:[],sigSeen:false,stamps:[],luckyBonus:0,buffs:{hidden:false,heart:false},eventsDone:[],eventsUsed:[],draws:0,dups:0,finalePending:false,won:false,best:0,bestLuck:0,luckRecord:false,trees:0,album:{},bond:{},combos:[],cpTipSeen:false,daily:null,sound:true,en:false})
const ids=deck.map(a=>a[0]), hidden=12
const POOLS=['work','work','food','food','emo','emo','social','social','night','night','chaos','chaos','hidden','hidden','hidden','hidden']
const query=new URLSearchParams(location.search)
const read=()=>{try{return JSON.parse(localStorage.getItem(mkey))||{}}catch{return {}}}
const stored=read()
let s=Object.assign(empty(),stored)
if(stored.dups===undefined)s.dups=Math.max(0,(s.draws||0)-Object.keys(s.items||{}).length+(s.exchanges||0))
s.buffs=Object.assign({hidden:false,heart:false},s.buffs||{})
for(const k of ['items','album','bond'])if(!s[k]||typeof s[k]!=='object')s[k]={}
for(const k of ['signature','stamps','eventsDone','eventsUsed','combos'])if(!Array.isArray(s[k]))s[k]=[]
let busy=false,afterClose=null,toastTimer,partyTimer,returnFocus,pendingRival=null,suppressClick=false,drag=null
if(query.get('lang')==='en')s.en=true
let en=s.en,localOnly=location.protocol==='file:',reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const T=(zh,eng)=>en?eng:zh, pad=n=>String(n).padStart(2,'0')
const today=(d=new Date())=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')
const save=()=>{try{localStorage.setItem(mkey,JSON.stringify(s))}catch{toast(T('浏览器无法保存进度，请保持页面打开','Storage unavailable. Keep this tab open.'))}}
const count=()=>Object.keys(s.items).length
const missing=()=>ids.map((_,i)=>i).filter(i=>!s.items[i])
const unownedRegular=()=>{const a=[];for(let i=0;i<12;i++)if(!s.items[i])a.push(i);return a}
const rand=n=>Math.floor(Math.random()*n)
const clampInt=(val,lo,hi,fallback=lo)=>Number.isInteger(+val)&&+val>=lo&&+val<=hi?+val:fallback
const safe=str=>String(str).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const nameOf=i=>deck[i][en?2:1],rank=i=>i>=hidden?2:[1,5,7,11].includes(i)?1:0
const grade=i=>[T('普通','Classic'),T('稀有','Rare'),T('隐藏','Secret')][rank(i)]
const tier=i=>['common','rare','secret'][rank(i)]
const revision=localOnly?'':'?motion=6'
const poster=i=>'frogs/'+ids[i]+'.webp'+revision, anim=i=>reduced?poster(i):'frogs/'+ids[i]+'-anim.webp'+revision
const charm=i=>reduced?poster(i):'charms/'+ids[i]+'.webp'+revision
const moodText=i=>moods[i][en?2:1]
const toast=message=>{clearTimeout(toastTimer);$('toast').textContent=message;$('toast').classList.add('visible');toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),2900)}
const pause=ms=>new Promise(resolve=>setTimeout(resolve,reduced?Math.min(ms,85):ms))
const baseW=()=>ids.map((_,i)=>[1,.52,i===14?.055:.106][rank(i)])
const SUGAR_LIMIT=1
const specialMap=new Map(specialCP.map(sp=>[[sp.a,sp.b].sort().join('|'),sp]))
const cpKey=(i,j)=>Math.min(i,j)+'-'+Math.max(i,j)
const roleOf=(fi,pos)=>roles[ids[fi]][en?'en':'zh'][pos]

function pickWeighted(indices,weightOf,random=Math.random){
  const ws=indices.map(i=>Math.max(0,weightOf(i)))
  let x=random()*ws.reduce((a,b)=>a+b,0)
  for(let j=0;j<indices.length;j++)if((x-=ws[j])<0)return indices[j]
  return indices[indices.length-1]
}
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1)
function cpInfo(i,j){
  const a=ids[i],b=ids[j],sp=specialMap.get([a,b].sort().join('|'))
  if(sp)return {special:true,a:i,b:j,title:sp.title,line:sp.line}
  const ta=comboTag[a],tb=comboTag[b]
  return {special:false,a:i,b:j,title:{zh:ta.zh+' × '+tb.zh,en:cap(ta.en)+' × '+cap(tb.en)},line:{zh:'一个'+ta.zh+'，一个'+tb.zh+'。',en:'One '+ta.en+'; the other '+tb.en+'.'}}
}

/* ---------- modal / base UI ---------- */
function translate(){
  document.documentElement.lang=T('zh-CN','en')
  document.title=T('奶蛙盲盒圣诞树 · 叫醒 16 只奶蛙','Milk Frog Gift Tree · Wake all 16')
  $('titleImg').hidden=en;$('titleEn').hidden=!en
  $('progressText').textContent=T('已唤醒','Awake')
  $('progress').title=T('查看奶蛙图鉴','See collection')
  $('credit').textContent=T('非商用粉丝二创 · 素材来自 naiwa.meme、naiwahub.com 及自制素材','Fan project · Noncommercial · naiwa.meme, naiwahub.com & original art')
  $('album').innerHTML=icon('book')+T('奶蛙图鉴','Album')
  $('daily').innerHTML=icon('daily')+T('每日一签','Daily')
  $('language').textContent=T('EN','中');$('language').title=T('Switch to English','切换中文')
  soundLabel()
  $('moods').innerHTML=moods.map((m,i)=>'<button data-m="'+i+'"><b aria-hidden="true">'+m[0]+'</b>'+moodText(i)+'</button>').join('')
  $('moods').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(!busy)pickMood(+b.dataset.m)})
  showMood()
}
function soundLabel(){
  $('sound').innerHTML=icon(s.sound?'sound':'mute')
  $('sound').title=s.sound?T('关闭音效','Mute sounds'):T('打开音效','Enable sounds')
  $('sound').setAttribute('aria-label',$('sound').title)
  $('sound').setAttribute('aria-pressed',s.sound)
  const b=$('stageSound')
  if(b){b.innerHTML=$('sound').innerHTML;b.setAttribute('aria-label',$('sound').title);b.setAttribute('aria-pressed',s.sound)}
}
function toolLabels(){
  $('sugar').innerHTML='<i class="ico">🍬</i>'+T('奶糖','Candy')+' <b>'+s.sugar+'</b>'
  $('pact').innerHTML='<i class="ico">🔮</i>'+(s.signature.length===3?T('三蛙签阵','My Pact'):T('签阵','Pact')+' <b>'+s.signature.length+'/3</b>')
  $('sugar').classList.toggle('ready',s.sugar>=3&&missing().length>0)
  $('pact').classList.toggle('ready',s.signature.length===3)
}
function showMood(){
  $('moods').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',s.mood===+b.dataset.m))
  const c=count(),done=c===16
  $('question').textContent=done?T('所有奶蛙都醒啦！','Everybody’s awake!'):T('你今天是什么状态？','How are you feeling?')
  $('moods').hidden=done
  $('hint').textContent=done?T('星星亮了！点奶蛙重温祝福签，或再摇一次彩蛋','Star lit! Tap a frog for its wish, or replay the finale.'):
    s.mood===null?T('树上的礼盒都睡着了——选个状态，再摇一摇叫醒它们','The gifts are dozing. Pick a mood, then shake the tree!'):
    T('收到「'+moodText(s.mood)+'」：'+moods[s.mood][3]+'点「摇一摇」，随机掉下一只神秘礼盒',moodText(s.mood)+' · '+moods[s.mood][4]+' Shake the tree for a mystery gift!')
  $('draw').innerHTML=done?icon('star')+T('再看一次彩蛋','Play the finale'):icon('dice')+T('摇一摇 · 拆盲盒','Shake & pick a box')
  toolLabels()
}
function modal(markup,cls='',closeFn){
  const d=$('dialog')
  if(!d.open){returnFocus=document.activeElement;afterClose=typeof closeFn==='function'?closeFn:null}
  else if(closeFn!==undefined){afterClose=typeof closeFn==='function'?closeFn:null}
  d.className=cls
  $('panel').innerHTML='<button id="close" aria-label="'+T('关闭','Close')+'">'+icon('close')+'</button>'+markup
  $('close').onclick=dismiss
  if(!d.open)d.showModal()
  d.scrollTop=0
  $('close').focus({preventScroll:true})
}
function dismiss(){
  if(!$('dialog').open)return
  stopShowcase()
  const cb=afterClose;afterClose=null
  $('dialog').close();$('panel').replaceChildren()
  if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true})
  if(cb)cb()
  maybeTip()
}
function maybeTip(){
  if(count()>=2&&!s.combos.length&&!s.cpTipSeen&&!$('dialog').open&&!busy){
    s.cpTipSeen=true;save();setTimeout(()=>toast(T('小提示：把两只醒着的奶蛙拖到一起碰一碰，就能凑 CP 合签！','Tip: drag two awake frogs together to bump a combo!')),650)
  }
}
$('dialog').addEventListener('cancel',e=>{e.preventDefault();dismiss()})
$('dialog').addEventListener('click',e=>{if(e.target===$('dialog'))dismiss()})
$('sound').onclick=()=>{s.sound=!s.sound;if(!s.sound){$('pop').pause();$('chorus').pause();stopShowAudio()}save();soundLabel();if(s.sound)play('pop')}
$('language').onclick=()=>{if(busy)return;en=s.en=!en;save();translate();refresh()}
$('progress').onclick=$('album').onclick=()=>{if(!busy&&!$('dialog').open)showAlbum()}
$('sugar').onclick=()=>{if(!busy&&!$('dialog').open)showSugar()}
$('pact').onclick=()=>{if(busy||$('dialog').open)return;if(s.signature.length<3){toast(T('再遇见 '+(3-s.signature.length)+' 只新奶蛙，就能生成三蛙签阵','Meet '+(3-s.signature.length)+' more new frogs to form your pact'));return}showSignature(false)}
$('draw').onclick=()=>{if(busy)return;if(count()>=16){celebrate();return}shakeTree()}
$('star').onclick=()=>{if(busy)return;if(count()===16)celebrate();else{rustle();toast(T('再叫醒 '+(16-count())+' 只奶蛙，星星就亮了！','Wake '+(16-count())+' more frogs to light the star!'))}}
function play(id){
  if(!s.sound)return
  const el=$(id);$(id==='pop'?'chorus':'pop').pause();el.currentTime=0;el.volume=id==='pop'?.66:.8;el.play().catch(()=>{})
}
function rustle(){
  $('pine').classList.remove('rustle');void $('pine').offsetWidth;$('pine').classList.add('rustle')
}
const pickMood=m=>{s.mood=m;save();showMood();rustle()}

/* ---------- tree / boxes ---------- */
const spots=[
  [50,20,0,-6],
  [41,33.5,2,-9],[59.8,34,1,8],
  [31.5,47.3,1,-8],[50,46.8,0,5],[68,47.7,2,8],
  [23,61,0,-12],[41.5,60.5,2,-3],[59,61,1,6],[77,61,0,11],
  [14.6,76.4,2,-12],[28.4,80.8,1,6],[42.6,76.2,0,-7],[57.4,80.9,2,6],[71.7,76.2,0,7],[85.4,80,1,-8]
]
const lights=[]
for(let i=0;i<54;i++){
  const y=.22+Math.random()*.658,x=.50+(Math.random()-.5)*(y*.975)
  const light=document.createElement('i')
  light.style.cssText='left:'+x*100+'%;top:'+y*100+'%;animation-delay:-'+Math.random()*4+'s'
  $('lights').append(light);lights.push(light)
}
const boxes=spots.map(([x,y,color,angle],k)=>{
  const b=document.createElement('button')
  b.className='box';b.dataset.idx=k;b.style.cssText='left:'+x+'%;top:'+y+'%;--tilt:'+angle+'deg;--wait:-'+(k*.71).toFixed(2)+'s;--laugh-delay:'+(k*.257%1.53).toFixed(2)+'s'
  b.onclick=()=>{
    if(suppressClick)return
    if(busy||$('dialog').open)return
    const r=s.items[k]
    if(r)showCard(r,'again');else shakeTree()
  }
  b.addEventListener('pointerdown',e=>startDrag(e,k,b))
  $('gifts').append(b);return b
})
function startDrag(e,k,b){
  if(e.pointerType==='mouse'&&e.button!==0)return
  if(busy||$('dialog').open||!s.items[k])return
  drag={k,b,x:e.clientX,y:e.clientY,moved:false,pid:e.pointerId,target:null}
  try{b.setPointerCapture(e.pointerId)}catch{}
}
function moveDrag(e){
  if(!drag||e.pointerId!==drag.pid)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!drag.moved&&Math.hypot(dx,dy)<8)return
  if(!drag.moved){drag.moved=true;drag.b.classList.add('dragging')}
  e.preventDefault()
  drag.b.style.setProperty('--dx',dx+'px');drag.b.style.setProperty('--dy',dy+'px')
  const el=document.elementFromPoint(e.clientX,e.clientY)
  const target=el&&el.closest?el.closest('.box.awake'):null
  boxes.forEach(x=>x.classList.toggle('drop',!!target&&x===target&&x!==drag.b))
  drag.target=target&&target!==drag.b?+target.dataset.idx:null
}
function endDrag(e){
  if(!drag||e.pointerId!==drag.pid)return
  const d=drag;drag=null
  try{d.b.releasePointerCapture(e.pointerId)}catch{}
  boxes.forEach(x=>x.classList.remove('drop'))
  d.b.classList.remove('dragging');d.b.style.removeProperty('--dx');d.b.style.removeProperty('--dy')
  if(d.moved){
    suppressClick=true;setTimeout(()=>{suppressClick=false},90)
    const j=d.target
    if(j!==null&&j!==undefined&&j!==d.k&&s.items[j])openCombo(d.k,j)
  }
}
document.addEventListener('pointermove',moveDrag,{passive:false})
document.addEventListener('pointerup',endDrag)
document.addEventListener('pointercancel',endDrag)
function refresh(){
  const c=count()
  $('scene').classList.toggle('complete',c===16)
  $('number').textContent=c;$('fill').style.width=c/16*100+'%'
  $('pine').style.setProperty('--light',.955+c*.012)
  $('stage').style.setProperty('--level',c/16)
  $('star').classList.toggle('on',c===16)
  $('star').setAttribute('aria-label',T('树顶星星','Tree star'))
  $('daily').classList.toggle('fresh',s.daily?.d!==today())
  lights.forEach((l,i)=>l.hidden=i>=6+c*3)
  boxes.forEach((b,k)=>{
    const r=s.items[k],a=r?charm(k):'art/'+['ruby','mint','gold'][spots[k][2]]+'.webp'
    b.setAttribute('aria-label',r?nameOf(k):T('拆开礼盒 ','Open gift ')+(k+1))
    b.className=r?'box awake '+tier(k):'box'
    b.innerHTML='<img alt="" src="'+a+'">'
  })
  showMood()
}

/* ---------- draw flow ---------- */
const BOXKIND={steady:{ico:'🎁',zh:'稳拿盒',en:'Sure Box'},heart:{ico:'💝',zh:'心愿盒',en:'Heart Box'},surprise:{ico:'🎲',zh:'惊喜盒',en:'Surprise Box'},free:{ico:'✨',zh:'小剧场的掉落',en:'Frog Theater drop'}}
function boxBadge(kind){
  if(kind==='free')return '✨ '+T('小剧场掉落的礼盒','A gift from the Frog Theater')
  const b=BOXKIND[kind]
  return b?b.ico+' '+T('摇到了「'+b.zh+'」','Shook out a “'+b.en+'”'):''
}
function rollBoxKind(){
  if(s.buffs.heart)return 'heart'
  if(s.buffs.hidden)return 'surprise'
  const r=Math.random()
  if(unownedRegular().length)return r<.45?'steady':r<.75?'heart':'surprise'
  return r<.4?'heart':'surprise'
}
function shakeTree(){
  if(busy||$('dialog').open)return
  if(count()>=16){celebrate();return}
  if(s.mood===null){needMood();return}
  doShake()
}
function needMood(){
  modal('<img class="helper" src="frogs/shy.webp" alt=""><h2>'+T('今天的你，怎么样？','How’s your day?')+'</h2><p>'+T('先选个状态，奶蛙就知道该把哪份祝福塞进礼盒里啦。','Pick a mood first, and the frogs will tuck the right wish into your gift.')+'</p><div class="moods" id="chooseMood">'+$('moods').innerHTML+'</div>','paper choose')
  $('chooseMood').querySelectorAll('button').forEach(b=>b.onclick=()=>{pickMood(+b.dataset.m);dismiss();setTimeout(doShake,130)})
}
function drawBox(kind){
  const w=baseW();let i
  if(kind==='steady'){
    const cand=unownedRegular();i=pickWeighted(cand,k=>w[k])
  }else if(kind==='heart'){
    const pair=[s.mood*2,s.mood*2+1]
    if(s.buffs.heart){
      s.buffs.heart=false
      let cand=pair.filter(k=>!s.items[k])
      if(!cand.length)cand=unownedRegular()
      if(!cand.length)cand=missing()
      i=pickWeighted(cand,k=>w[k])
    }else i=pickWeighted(ids.map((_,k)=>k),k=>w[k]*(pair.includes(k)?3:1))
  }else{
    let hm=4
    if(s.buffs.hidden){s.buffs.hidden=false;hm=8}
    const missHidden=ids.map((_,k)=>k).filter(k=>k>=12&&!s.items[k])
    if(!unownedRegular().length&&missHidden.length)i=pickWeighted(missHidden,k=>w[k])
    else i=pickWeighted(ids.map((_,k)=>k),k=>w[k]*(k>=12?hm:1))
  }
  s.draws++;return i
}
function encounter(i,m,source){
  const owned=!!s.items[i]
  const before=s.bond[i]||0,bond=before+1;s.bond[i]=bond
  const v=Math.min(2,bond-1)
  const r={i,m,v,l:rand(99)+1,d:today()}
  if(owned){
    s.items[i]=r;s.album[i]=r;s.sugar+=1;s.dups=(s.dups||0)+1
    return {dup:true,i,r,bond,unlocked:bond<=3&&bond>=2}
  }
  s.items[i]=r;s.album[i]=r
  if(s.signature.length<3&&!s.signature.includes(i))s.signature.push(i)
  if(count()===16&&!s.won){
    s.won=true;s.finalePending=true;s.trees=(s.trees||0)+1
    if(!s.best||s.draws<s.best)s.best=s.draws
    const lk=luckInfo()
    s.luckRecord=lk.score>(s.bestLuck||0)
    if(s.luckRecord)s.bestLuck=lk.score
  }
  return {dup:false,i,r,bond}
}
async function doShake(){
  if(busy||$('dialog').open)return
  busy=true
  play('pop');rustle()
  await pause(540)
  const kind=rollBoxKind(),i=drawBox(kind),res=encounter(i,s.mood,'draw')
  save();refresh()
  if(!res.dup){
    const b=boxes[res.i];if(b)b.classList.add('revealed')
    await pause(780)
    if(b)b.classList.remove('revealed')
    busy=false;showCard(res.r,'new',true,'',kind)
  }else{
    busy=false;showDuplicate(res,kind)
  }
}
function performFreeDraw(){
  if(busy)return
  const miss=missing()
  if(!miss.length){scheduleFlow();return}
  busy=true
  const w=baseW(),i=pickWeighted(miss,k=>w[k]);s.draws++
  const res=encounter(i,s.mood,'free');save();refresh();play('pop');rustle()
  const b=boxes[res.i];if(b&&!res.dup)b.classList.add('revealed')
  setTimeout(()=>{if(b)b.classList.remove('revealed');busy=false;showCard(res.r,'new',true,'','free')},reduced?100:720)
}
function scheduleFlow(){
  if($('dialog').open)return
  const c=count()
  if(s.signature.length===3&&!s.sigSeen){s.sigSeen=true;save();showSignature(true);return}
  if(pendingRival&&!pendingRival.shown&&s.signature.length===3){pendingRival.shown=true;showVersus(pendingRival);return}
  const ms=[3,6,9,12].find(n=>c>=n&&!s.eventsDone.includes(n))
  if(ms){const ev=nextEvent(ms);if(ev){s.eventsDone.push(ms);s.eventsUsed.push(ev.id);save();showEvent(ev);return}}
  if(s.finalePending){celebrate();return}
}
function nextEvent(ms){
  const unused=events.filter(e=>!s.eventsUsed.includes(e.id))
  const feat=unused.find(e=>e.special)
  if(feat){
    // 奶豆：第 3/6/9 个剧场各 25% 空降；如果一直没来，第 12 个固定压轴保底。
    if(ms===12)return feat
    if((ms===3||ms===6||ms===9)&&Math.random()<.25)return feat
  }
  let pool=unused.filter(e=>!e.special)
  if(!pool.length){s.eventsUsed=s.eventsUsed.filter(id=>events.some(e=>e.id===id&&e.special));pool=events.filter(e=>!e.special)}
  return pool[rand(pool.length)]
}
function showDuplicate(res,boxKind=''){
  const i=res.i,unlocked=res.unlocked,stars='★'.repeat(Math.min(3,res.bond))+'☆'.repeat(Math.max(0,3-Math.min(3,res.bond)))
  const head=unlocked?T('亲密度升级！','Bond level up!'):T('又遇见老朋友啦！','An old friend again!')
  const note=unlocked?T('解锁了 '+nameOf(i)+' 的第 '+Math.min(3,res.bond)+' 句祝福','Unlocked wish #'+Math.min(3,res.bond)+' from '+nameOf(i)):T(nameOf(i)+' 已经是你的老熟人啦','You and '+nameOf(i)+' are old pals now')
  modal('<img class="helper" src="'+anim(i)+'" alt=""><h2>'+head+'</h2>'+(boxKind?'<p class="boxGot">'+boxBadge(boxKind)+'</p>':'')+moodTagHTML(res.r)+'<p class="bondStars">'+stars+'</p><p class="sugarGet">🍬 '+T('重复的奶蛙变成奶糖 +1 · 现在有 '+s.sugar+' 颗','Duplicate melted into +1 milk candy · you now have '+s.sugar)+'</p><p class="dupNote">'+note+'</p><p>'+message(res.r)+'</p><button class="gold" id="more">'+T('继续摇树 →','Keep shaking →')+'</button>','paper dup',scheduleFlow)
  $('more').onclick=dismiss
}

/* ---------- 小剧场 ---------- */
function applyEffect(effect){
  const done=[]
  if(effect.sugar){s.sugar+=effect.sugar;done.push(T('奶糖 +'+effect.sugar,'+'+effect.sugar+' milk candy'))}
  if(effect.lucky){s.luckyBonus+=effect.lucky;done.push(T('签阵幸运数字 +'+effect.lucky,'Pact lucky number +'+effect.lucky))}
  if(effect.stamp){if(!s.stamps.includes(effect.stamp))s.stamps.push(effect.stamp);done.push(T('盖「'+stamps[effect.stamp].zh+'」章','Stamp: '+stamps[effect.stamp].en))}
  if(effect.hidden){s.buffs.hidden=true;done.push(T('下次摇一摇必出惊喜盒 · 隐藏概率翻倍','Next shake: Surprise Box with double secret odds'))}
  if(effect.heart){s.buffs.heart=true;done.push(T('下次摇一摇必出心愿盒 · 必出未拥有','Next shake: Heart Box, guaranteed new frog'))}
  if(effect.free)done.push(T('免费多拆一盒','One free extra box'))
  save();refresh();return done
}
function eventCast(){
  let owned=Object.keys(s.items).map(Number)
  if(!owned.length)owned=[0]
  const lead=owned[rand(owned.length)]
  const buds=owned.filter(i=>i!==lead)
  const buddy=buds.length?buds[rand(buds.length)]:lead
  return [lead,buddy]
}
function fmtCast(str,cast){return str.replace(/\{0\}/g,nameOf(cast[0])).replace(/\{1\}/g,nameOf(cast[1]))}
function showEvent(ev){
  if(ev.showcase)return showShowcase(ev)
  const cast=eventCast(),hi=cast[0],lang=en?'en':'zh'
  const title=fmtCast(ev.title[lang],cast),scene=fmtCast(ev.scene[lang],cast)
  const opts=ev.options.map((o,idx)=>'<button class="eventOpt" data-o="'+idx+'"><b>'+fmtCast(o.label[lang],cast)+'</b><small>'+fmtCast(o.hint[lang],cast)+'</small></button>').join('')
  modal('<p class="eventTag">'+T('奶蛙小剧场','FROG THEATER')+'</p><img class="helper" src="'+anim(hi)+'" alt=""><h2>'+title+'</h2><p class="eventDesc">'+scene+'</p><div class="eventOpts">'+opts+'</div>','paper event',scheduleFlow)
  $('panel').querySelectorAll('.eventOpt').forEach(b=>b.onclick=()=>{
    const o=ev.options[+b.dataset.o],done=applyEffect(o.effect),free=!!o.effect.free
    modal('<p class="eventTag">'+T('奶蛙小剧场','FROG THEATER')+'</p><img class="helper" src="'+anim(hi)+'" alt=""><h2>'+title+'</h2><p class="eventDesc eventEffect">'+done.join(' · ')+'</p><button class="gold" id="eventGo">'+T('收下，继续','Accept & continue')+'</button>','paper event',scheduleFlow)
    $('eventGo').onclick=()=>{if(free){afterClose=null;dismiss();performFreeDraw()}else dismiss()}
  })
}

/* ---------- 小剧场 · 特邀才艺秀（随机空降 + 取景抓拍） ---------- */
const SHOW_ART={
  naidou:{poster:'frogs/theater-naidou.webp',sheet:'frogs/theater-naidou-sheet.webp'}
}
const SHOW_SFX={show:'audio/theater-show.mp3',clap:'audio/fx-clap.mp3',shutter:'audio/fx-shutter.mp3',encore:'audio/fx-encore.mp3'}
const SHOW_SHEET={tile:360,cols:10,frames:105,fps:15}
const SHOW_STATIC_FRAME=48
const SHOW_WIG=[71,84]
const showAudio={}
let showcase=null

function showTimer(fn,ms){
  const session=showcase
  if(!session)return
  session.timers.push(setTimeout(()=>{if(session===showcase)fn()},ms))
}
function stopShowAudio(){
  for(const a of Object.values(showAudio)){a.pause();a.currentTime=0}
}
function showcaseAudio(key,vol=.85){
  if(!s.sound||!showcase)return
  try{
    const a=showAudio[key]??=new Audio(SHOW_SFX[key])
    a.pause();a.currentTime=0;a.volume=vol
    a.play().catch(()=>{}) // Mobile autoplay may require a replay or reaction tap.
  }catch{}
}
function stopShowLoop(session){
  if(session.raf){cancelAnimationFrame(session.raf);session.raf=0}
  session.running=false
}
function stopShowcase(){
  if(!showcase)return
  const {timers,url}=showcase
  stopShowLoop(showcase)
  showcase=null
  timers.forEach(clearTimeout)
  stopShowAudio()
  if(url)URL.revokeObjectURL(url)
}
function drawShowFrame(session,k){
  const img=session.sheet
  if(!img)return
  const g=session.ctx
  k=Math.max(0,Math.min(SHOW_SHEET.frames-1,k))
  if(session.fallbackPoster){
    g.drawImage(img,0,0,session.canvas.width,session.canvas.height)
  }else{
    const T=SHOW_SHEET.tile,c=k%SHOW_SHEET.cols,r=Math.floor(k/SHOW_SHEET.cols)
    g.drawImage(img,c*T,r*T,T,T,0,0,session.canvas.width,session.canvas.height)
  }
  session.frame=k
}
function loopShowFrames(session){
  if(session!==showcase||!session.running)return
  const elapsed=performance.now()-session.t0
  const k=Math.min(SHOW_SHEET.frames-1,Math.floor((elapsed%(SHOW_SHEET.frames*1000/SHOW_SHEET.fps))/(1000/SHOW_SHEET.fps)))
  if(k!==session.frame)drawShowFrame(session,k)
  session.raf=requestAnimationFrame(()=>loopShowFrames(session))
}
function restartStage(force=false){
  if(!showcase)return
  if(showcase.locked&&!force)return
  const session=showcase
  stopShowLoop(session)
  session.t0=performance.now()
  if(!session.sheet){session.pendingStart=true;return}
  session.pendingStart=false
  if(!session.live){drawShowFrame(session,SHOW_STATIC_FRAME);return}
  session.running=true
  drawShowFrame(session,0)
  showcaseAudio('show',.8)
  session.raf=requestAnimationFrame(()=>loopShowFrames(session))
}
function snapshotCaption(frame,special){
  if(special)return {zh:'《天鹅湖，只正经三秒》',en:'“Swan Lake”, Three Seconds of Grace'}
  if(frame<=6)return {zh:'《灯还没亮，手速先到》',en:'“Shot Before the Curtain Rose”'}
  if(frame<=35)return {zh:'《今日份小天鹅亮相》',en:'“A Little Swan Makes Her Entrance”'}
  if(frame<=67)return {zh:'《转圈圈练习生》',en:'“Ballerina in Training”'}
  if(frame<=101)return {zh:'《谢幕也要叉腰》',en:'“Curtain Call, Hands on Hips”'}
  return {zh:'《谢幕，顺便关灯》',en:'“Curtain Call, Lights Out”'}
}
function showShowcase(ev){
  stopShowcase()
  const lang=en?'en':'zh',art=SHOW_ART[ev.art]
  const session=showcase={ev,lang,locked:false,timers:[],url:'',mode:'stage',phase:'intro',live:!reduced,running:false,raf:0,t0:0,frame:SHOW_STATIC_FRAME,sheet:null,fallbackPoster:null,ctx:null,canvas:null,blob:null,photoFrame:SHOW_STATIC_FRAME,photoSpecial:false,busy:false,started:false,pendingStart:false}
  const options=ev.options.map((o,i)=>
    '<button class="reactBtn" type="button" data-o="'+i+'"><b aria-hidden="true">'+o.icon+'</b><span>'+o.label[lang]+'</span><small>'+o.hint[lang].replace(' · 盖','<br>盖').replace(' · Stamp: ',' · Stamp:<br>')+'</small></button>'
  ).join('')
  const markup='<div class="stageBox" id="stageBox">'
    +'<canvas class="stageArt" id="stageArt" width="'+SHOW_SHEET.tile+'" height="'+SHOW_SHEET.tile+'" role="img" aria-label="'+safe(ev.caption[lang])+'"></canvas>'
    +'<div class="stageTop"><span class="stageTag"><i class="liveDot"></i>'+T('奶蛙小剧场 · 特邀才艺秀','FROG THEATER · GUEST SHOW')+'</span>'
    +'<button id="stageSound" type="button"></button></div>'
    +'<div class="stageCap"><h2 id="showTitle">'+ev.title[lang]+'</h2><p>'+ev.caption[lang].replace(/^.*?(?=表演者|Starring)/,'')+'</p></div>'
    +'<button class="stageReplay" id="stageReplay" type="button">'+icon('replay')+T('重播','Replay')+'</button>'
    +'<div class="stageFx" id="stageFx" aria-hidden="true"></div>'
    +'<div class="stageFlash" id="stageFlash" aria-hidden="true"></div>'
    +'</div><div class="reactionBar" id="reactionBar">'+options+'</div>'
  modal(markup,'paper event showcase',scheduleFlow)
  const canvas=$('stageArt');session.canvas=canvas;session.ctx=canvas.getContext('2d')
  if(reduced)$('stageReplay').style.display='none'
  $('stageReplay').onclick=()=>{if(session.locked)return;session.live=true;restartStage(true)}
  $('stageSound').onclick=()=>$('sound').click()
  soundLabel()
  $('reactionBar').querySelectorAll('button').forEach(b=>b.onclick=()=>chooseReaction(session,+b.dataset.o))
  ensureOffline().then(()=>getArt(art.sheet)).then(img=>{
    if(session!==showcase)return
    session.sheet=img
    if(session.mode==='viewfinder'&&session.phase==='viewfinder'&&session.live){restartStage(true)}
    else if(!session.locked){session.started=true;restartStage()}
    else if(!session.locked||session.phase==='viewfinder'){if(!session.live)drawShowFrame(session,SHOW_STATIC_FRAME)}
  }).catch(()=>{
    if(session!==showcase)return
    getArt(art.poster).then(img=>{
      if(session!==showcase)return
      session.sheet=img;session.fallbackPoster=true
      if(!session.locked){session.started=true;restartStage()}
      else if(session.mode==='viewfinder'&&session.phase==='viewfinder'){if(!session.live)drawShowFrame(session,SHOW_STATIC_FRAME)}
    }).catch(()=>{})
  })
}
function startViewfinder(session){
  if(session!==showcase)return
  session.mode='viewfinder';session.phase='viewfinder';session.locked=true;session.busy=false
  if(session.url){URL.revokeObjectURL(session.url);session.url=''}
  session.blob=null;session.photoSpecial=false
  const box=$('stageBox')
  box.classList.remove('photoMode','stampHit');box.classList.add('viewfinder','cameraMode')
  box.querySelectorAll('.polaroidWrap').forEach(el=>el.remove())
  const bar=$('reactionBar')
  bar.className='reactionBar shotControls'
  bar.innerHTML='<p class="shotHint">'+T('📸 取景中：看到假发飞起就按快门！','📸 Viewfinder: hit the shutter when the wig flies!')+'</p>'
    +'<div class="shutterRow">'
    +(reduced&&!session.live?'<button class="liveBtn" id="enableLive" type="button">'+T('打开动画抓拍','Live capture')+'</button>':'')
    +'<button id="shutterBtn" class="shutterBtn" type="button" aria-label="'+T('按快门','Shutter')+'"><i></i></button></div>'
  $('shutterBtn').onclick=()=>takeSnapshot(session)
  if($('enableLive'))$('enableLive').onclick=()=>{
    session.live=true
    const b=$('enableLive');if(b)b.remove()
    restartStage(true)
  }
  if(session.live)restartStage(true)
  else{
    stopShowLoop(session);stopShowAudio();session.t0=performance.now()
    if(session.sheet)drawShowFrame(session,SHOW_STATIC_FRAME)
    else session.pendingStart=true
  }
}
function takeSnapshot(session){
  if(session!==showcase||session.phase!=='viewfinder'||session.busy)return
  session.busy=true;session.phase='processing'
  const frame=session.frame
  const special=frame>=SHOW_WIG[0]&&frame<=SHOW_WIG[1]
  stopShowLoop(session);stopShowAudio();showcaseAudio('shutter',.95)
  const flash=$('stageFlash')
  if(flash&&!reduced){flash.classList.remove('go');void flash.offsetWidth;flash.classList.add('go')}
  const finish=()=>{
    if(session!==showcase||session.phase!=='processing')return
    session.blob=null
    drawShowPhoto(frame,special,session).then(blob=>{
      if(session!==showcase||session.phase!=='processing')return
      session.blob=blob;session.photoFrame=frame;session.photoSpecial=special;session.busy=false
      showSnapshot(session)
    }).catch(()=>{
      if(session!==showcase||session.phase!=='processing')return
      session.photoFrame=frame;session.photoSpecial=special;session.busy=false
      showSnapshot(session)
    })
  }
  if(reduced)finish();else showTimer(finish,260)
}
function showSnapshot(session){
  if(session!==showcase)return
  session.phase='review'
  const box=$('stageBox'),special=session.photoSpecial
  box.classList.remove('viewfinder')
  if(session.blob){
    if(session.url)URL.revokeObjectURL(session.url)
    const wrap=document.createElement('div');wrap.className='polaroidWrap'
    const image=new Image();image.className='polaroid'
    image.alt=session.ev.caption[session.lang]+' · '+snapshotCaption(session.photoFrame,special)[session.lang]
    image.src=session.url=URL.createObjectURL(session.blob)
    wrap.append(image);box.append(wrap);box.classList.add('photoMode')
    if(special&&!reduced){box.classList.remove('stampHit');void box.offsetWidth;box.classList.add('stampHit')}
  }
  const verdict=special?T('📸 抓到了！假发飞起的名场面','📸 Got it! The flying-wig moment'):T('📸 咔嚓！拍到一张普通剧照','📸 Click! A regular stage shot')
  const sub=special?T('照片自动盖上「蚌埠住了」章','“Can’t Hold It In” stamp added automatically'):T('没抓到假发飞起的那一下，可以再拍一张','Missed the wig moment—retake if you like')
  const bar=$('reactionBar')
  bar.className='reactionBar shotControls reviewBar'
  bar.innerHTML='<p class="shotVerdict '+(special?'special':'normal')+'">'+verdict+'</p><p class="shotSub">'+sub+'</p><div class="rewardActions"><button id="retakePhoto" class="savePhoto" type="button">'+icon('replay')+T('再拍一张','Retake')+'</button><button id="keepPhoto" class="gold" type="button">'+T('收下这张','Keep this shot')+'</button></div>'
  $('retakePhoto').onclick=()=>{
    if(session!==showcase||session.phase!=='review')return
    startViewfinder(session)
  }
  $('keepPhoto').onclick=()=>acceptPhoto(session)
}
function acceptPhoto(session){
  if(session!==showcase||session.phase!=='review')return
  session.phase='reward'
  const effect={lucky:1}
  if(session.photoSpecial)effect.stamp='lol'
  const done=applyEffect(effect)
  stopShowAudio()
  showRewardBar(done)
}
function chooseReaction(session,idx){
  if(session!==showcase||session.locked)return
  session.locked=true
  const option=session.ev.options[idx]
  if(option.fx==='photo'){startViewfinder(session);return}
  const done=applyEffect(option.effect)
  stopShowAudio()
  const rp=$('stageReplay');if(rp)rp.remove()
  $('reactionBar').querySelectorAll('button').forEach(b=>b.disabled=true)
  if(option.effect.free)afterClose=performFreeDraw // A confirmed encore also survives Esc during the effect.
  if(option.fx==='clap')fxClap(option,done)
  else fxEncore(done)
}
function showRewardBar(done){
  const bar=document.createElement('div')
  bar.className='rewardBar';bar.id='rewardBar'
  bar.innerHTML='<p class="rewardDone" role="status">'+safe(done.join(' · '))+'</p><div class="rewardActions">'
    +(showcase.blob?'<button class="savePhoto" id="saveShowPhoto" type="button">'+icon('down')+T('保存照片','Save photo')+'</button>':'')
    +'<button class="gold" id="eventGo" type="button">'+T('收下，继续','Accept & continue')+'</button></div>'
  $('reactionBar').replaceWith(bar)
  if(showcase.blob)$('saveShowPhoto').onclick=saveShowPhoto
  $('eventGo').onclick=dismiss
  $('eventGo').focus({preventScroll:true})
}
function stageParticle(cls,css,txt=''){
  const el=document.createElement('span')
  el.className=cls;el.style.cssText=css;el.textContent=txt
  $('stageFx').append(el)
  return el
}
function fxClap(option,done){
  showcaseAudio('clap',.9)
  const cheer=stageParticle('fxCheer','',option.cheer[showcase.lang])
  if(!reduced){
    $('stageBox').classList.add('fx-clap')
    for(let j=0;j<16;j++){
      const x=j%2?79+rand(14):3+rand(14)
      stageParticle('clapHand','--x:'+x+'%;--y:'+(54+rand(35))+'%;--d:'+j*55+'ms;--r:'+(j%2?-1:1)*(12+rand(25))+'deg;--s:'+(0.84+Math.random()*.47),'👏')
    }
    for(let j=0;j<2;j++){
      const c=stageParticle('candyDrop','--x:'+(38+j*22)+'%;--d:'+(420+j*130)+'ms')
      c.style.backgroundImage='url("'+$('candyArt').src+'")'
      c.style.backgroundPosition=j?'100% 50%':'0 0'
    }
  }
  showTimer(()=>{cheer.remove();showRewardBar(done)},reduced?400:1500)
}
function fxEncore(done){
  const stage=$('stageBox')
  showcaseAudio('encore',.95)
  const banner=stageParticle('encoreBanner','',T('安可！再来一个','Encore! One more!'))
  if(!reduced){
    stage.classList.add('fx-encore','lightsOut')
    showTimer(()=>stage.classList.remove('lightsOut'),240)
    const colors=['#f2b544','#d9433b','#fff6e3','#ffd23f','#0e3b2e']
    for(let i=0;i<28;i++)stageParticle('confetti','--x:'+rand(100)+'%;--dx:'+(rand(141)-70)+'px;--rot:'+(rand(721)-360)+'deg;--d:'+(150+rand(130))+'ms;--dur:'+(900+rand(580))+'ms;background:'+colors[i%5])
    showTimer(()=>restartStage(true),950)
  }
  showTimer(()=>{banner.remove();showRewardBar(done)},reduced?450:1750)
}
function saveShowPhoto(){
  if(!showcase?.blob)return
  const msg=T('照片已保存','Photo saved')
  try{
    download(showcase.blob,fileNameShowPhoto(showcase.photoSpecial))
    $('saveShowPhoto').textContent=msg
    toast(msg)
  }catch{$('saveShowPhoto').textContent=T('重试保存','Retry')}
}
const fileNameShowPhoto=special=> (en?(special?'naiwa-theater-naidou-fame-shot_':'naiwa-theater-naidou-snapshot_'):(special?'奶蛙小剧场_奶豆名场面_':'奶蛙小剧场_奶豆抓拍_'))+today()+'.png'
async function drawShowPhoto(frame,special,sessionArg){
  await ensureOffline()
  const session=sessionArg||showcase
  let source=session?.sheet
  if(!source)source=await getArt(SHOW_ART.naidou.sheet)
  const fb=session?.fallbackPoster
  const c=document.createElement('canvas');c.width=1080;c.height=1350
  const g=c.getContext('2d'),{rect,line,fit}=cvKit(g,en?'Arial,sans-serif':undefined)
  g.fillStyle='#fff8e8';g.fillRect(0,0,1080,1350)
  g.strokeStyle='#ecd6ae';g.lineWidth=3;g.strokeRect(10,10,1060,1330)
  const x=42,y=42,w=996,h=1110
  g.save();g.beginPath();g.roundRect(x,y,w,h,20);g.clip()
  if(fb){
    g.drawImage(fb,x,y,w,h)
  }else if(source){
    const T=SHOW_SHEET.tile,col=frame%SHOW_SHEET.cols,row=Math.floor(frame/SHOW_SHEET.cols)
    const k=Math.max(w/T,h/T),dw=T*k,dh=T*k
    g.drawImage(source,col*T,row*T,T,T,x+(w-dw)/2,y+(h-dh)/2,dw,dh)
  }
  g.restore()
  const cap=snapshotCaption(frame,special)[en?'en':'zh']
  line(cap,66,1202,fit(cap,en?34:40,820,900),'#2f2218',820,900,'left')
  line(T('表演者：奶豆','Starring: Naidou'),68,1256,28,'#8a6a4d',700,700,'left')
  line(today().replaceAll('-','.'),1014,1202,26,'#a95523',700,800,'right')
  line(T('奶蛙小剧场 · 特邀才艺秀','Frog Theater · Guest Show'),1014,1252,22,'#99341f',700,700,'right')
  line(en&&localOnly?'Milk Frog Gift Tree · Offline':watermark(),540,1310,20,'#a58a6a',960,500)
  if(special){
    g.save();g.translate(884,1064);g.rotate(-11*Math.PI/180)
    rect(-104,-50,208,100,16,'#c7352b');rect(-92,-38,184,76,10,null,'#fff3df',4)
    const seal=en?stamps.lol.en:stamps.lol.zh
    line(seal,0,2,fit(seal,en?34:42,168,900),'#fff8e8',176,900)
    g.restore()
  }
  return drawPng(c)
}

/* ---------- 三蛙签阵 ---------- */
function pactReading(sig=s.signature){const r=sig.map(i=>roles[ids[i]][en?'en':'zh']);if(!en)return '嘴上'+r[0][0]+'，心里'+r[1][1]+'，实际'+r[2][2]+'。';const q=s=>/[!?]$/.test(s)?'” ':',” ';return 'You say “'+r[0][0]+q(r[0][0])+'feel “'+r[1][1]+q(r[1][1])+'but actually '+r[2][2]+'.'}
function pactReadingHTML(sig=s.signature){const r=sig.map(i=>roles[ids[i]][en?'en':'zh']);if(!en)return '嘴上<em>'+r[0][0]+'</em>，心里<em>'+r[1][1]+'</em>，实际<em>'+r[2][2]+'</em>。';const q=s=>/[!?]$/.test(s)?'” ':',” ';return 'You say “<em>'+r[0][0]+'</em>'+q(r[0][0])+'feel “<em>'+r[1][1]+'</em>'+q(r[1][1])+'but actually <em>'+r[2][2]+'</em>.'}
function luckyNumber(){
  // One snapshot per tree. All other events keep the original bonus weighting.
  const snapshot=s.stamps.includes('lol')&&s.luckyBonus>0?1:0
  const base=Math.abs((s.signature[0]||0)*31+(s.signature[1]||0)*17+(s.signature[2]||0)*13+Number(today().replaceAll('-',''))+(s.luckyBonus-snapshot)*37+snapshot)
  return pad(base%99+1)
}
function pactCard(sig,opt={}){
  const labels=[T('表面上的你','On the surface'),T('内心里的你','Deep down'),T('行动上的你','In action')],lang=en?'en':'zh'
  const rows=sig.map((i,k)=>'<div class="pactRow"><img src="'+poster(i)+'" alt=""><div><small>'+labels[k]+'</small><b>'+nameOf(i)+'</b><span>「'+roles[ids[i]][lang][k]+'」</span></div></div>').join('')
  const st=opt.stamps===false?'':'<div class="pactStamps">'+s.stamps.map(id=>'<span>'+T('『'+stamps[id].zh+'』','“'+stamps[id].en+'”')+'</span>').join('')+'</div>'
  const meta=opt.lucky===false?'':'<div class="pactMeta"><span>'+T('幸运数字','Lucky number')+' '+luckyNumber()+'</span></div>'
  return '<div class="pactList">'+rows+'</div><p class="pactRead">'+pactReadingHTML(sig)+'</p>'+meta+st
}
function showSignature(flow){
  if(s.signature.length<3){toast(T('再遇见 '+(3-s.signature.length)+' 只新奶蛙，就能生成三蛙签阵','Meet '+(3-s.signature.length)+' more new frogs to form your pact'));return}
  const sig=s.signature.slice(0,3)
  const vsBtn=pendingRival?'<button id="pactVs">'+T('和 '+safe(pendingRival.from)+' 合盘','Match with '+safe(pendingRival.from))+'</button>':''
  const html='<h2>'+T('今日三蛙签阵','Today’s Frog Pact')+'<em>'+today().replaceAll('-',' · ')+'</em></h2><p class="sub">'+T('最先上树的三只奶蛙，替你算好了今天','The first three frogs on your tree read your day')+'</p>'+pactCard(sig)+'<div class="pactFoot"><span>'+T('再遇见同一只奶蛙，会解锁它的下一句祝福','Meet a same frog again to unlock its next wish')+'</span><span>'+safe(watermark())+'</span></div><div class="actions"><button id="savePact">'+icon('down')+T('保存签阵','Save pact')+'</button><button id="relayPact">'+icon('plane')+T('派去合盘','Send to a friend')+'</button></div><div class="extras">'+vsBtn+'<button id="more">'+(flow?T('继续摇树 →','Keep shaking →'):T('回到圣诞树 →','Back to the tree →'))+'</button></div>'
  modal(html,'paper pact',scheduleFlow)
  $('savePact').onclick=async e=>{
    const b=e.currentTarget;b.disabled=true
    try{const blob=await exportPact();download(blob,fileNamePact());b.innerHTML=icon('down')+T('已生成','Saved')}
    catch{b.textContent=T('重试保存','Retry')}
    finally{b.disabled=false}
  }
  $('relayPact').onclick=sendPactPanel
  $('more').onclick=dismiss
  if($('pactVs'))$('pactVs').onclick=()=>{pendingRival.shown=true;showVersus(pendingRival)}
}

/* ---------- 奶糖兑换 ---------- */
function showSugar(){
  const miss=missing(),used=s.exchanges||0,left=Math.max(0,SUGAR_LIMIT-used),can=!!miss.length&&s.sugar>=3&&left>0
  const rule=T('每棵树最多用 3 颗奶糖随机换 1 次；多余的奶糖会留在战绩里，不会一直换到把没开到的奶蛙都补齐。','Up to 1 random exchange per tree (3 candies). Extra candies stay on your tree record—candy can no longer buy the whole collection.'),
    status=left>0?T('本棵树还可兑换 '+left+' / '+SUGAR_LIMIT+' 次','Exchanges left this tree: '+left+' / '+SUGAR_LIMIT):T('本棵树已经兑换过啦，再种一棵可以再换','You already exchanged on this tree. Grow a new tree to exchange again.'),
    btnTxt=left>0?T('3 颗 · 随机换一只未拥有','3 candies · Random unowned frog'):T('本棵树已兑换过（1 / 1）','Already exchanged this tree (1 / 1)')
  modal('<img class="helper" src="'+anim(2)+'" alt=""><h2>'+T('奶糖兑换','Milk Candy Exchange')+'</h2><p>'+T('重复遇见的奶蛙会变成奶糖。你现在有 <b>'+s.sugar+'</b> 颗奶糖，还有 <b>'+miss.length+'</b> 只奶蛙没醒。','Duplicates melt into milk candy. You have <b>'+s.sugar+'</b> candies and <b>'+miss.length+'</b> frogs still asleep.')+'</p><p class="sugarRule">'+safe(rule)+'</p><button class="gold" id="sugarRandom" '+(can?'':'disabled')+'>'+safe(btnTxt)+'</button><p class="sugarUsed">'+safe(status)+'</p><button class="textBtn" id="back">'+T('回到圣诞树','Back to the tree')+'</button>','paper sugar')
  $('back').onclick=dismiss
  $('sugarRandom').onclick=()=>{
    if(s.sugar<3||!missing().length||(s.exchanges||0)>=SUGAR_LIMIT)return
    busy=true;const m=missing(),w=baseW(),i=pickWeighted(m,k=>w[k])
    s.sugar-=3;s.exchanges=(s.exchanges||0)+1
    const res=encounter(i,Math.floor(i/2),'exchange');save();refresh();dismiss();busy=false;showCard(res.r,'exchange',true)
  }
}

/* ---------- 碰一碰 CP 合签 ---------- */
function openCombo(i,j){
  if(i===j)return
  const info=cpInfo(i,j),key=cpKey(i,j),isNew=!s.combos.includes(key)
  if(isNew){s.combos.push(key);save()}
  const badge=info.special?T('✦ 天选 CP ✦','✦ DESTINED PAIR ✦'):T('圣诞搭档','Holiday Duo')
  modal('<h2>'+T('碰一碰！','Bump!')+'</h2><p class="comboBadge '+(info.special?'':'normal')+'">'+badge+'</p><div class="comboPair"><div><img src="'+poster(i)+'" alt=""><b>'+nameOf(i)+'</b></div><i>×</i><div><img src="'+poster(j)+'" alt=""><b>'+nameOf(j)+'</b></div></div><h3 class="comboTitle">'+T(info.title.zh,info.title.en)+'</h3><p class="comboLine">'+T(info.line.zh,info.line.en)+'</p>'+(isNew?'<p class="newTag">'+T('新合签！已收进合签收藏','New combo! Saved to your collection')+'</p>':'')+'<div class="actions"><button id="saveCombo">'+icon('down')+T('保存合签','Save combo')+'</button><button id="shareCombo">'+icon('plane')+T('复制文案','Copy caption')+'</button></div><button class="textBtn" id="more">'+T('回到圣诞树 →','Back to the tree →')+'</button>','paper combo')
  $('more').onclick=dismiss
  $('saveCombo').onclick=async e=>{
    const b=e.currentTarget;b.disabled=true
    try{const blob=await exportCombo(i,j,info);download(blob,fileNameCombo(i,j));b.innerHTML=icon('down')+T('已生成','Saved')}
    catch{b.textContent=T('重试保存','Retry')}
    finally{b.disabled=false}
  }
  $('shareCombo').onclick=async e=>{
    const b=e.currentTarget,url=siteURL().href
    const text=en?('I bumped '+nameOf(i)+' × '+nameOf(j)+' and got '+(info.special?'a Destined Pair':'a Holiday Duo')+' “'+info.title.en+'”: '+info.line.en+' Who will your frogs spark with? '+url):('我和'+nameOf(i)+'×'+nameOf(j)+'碰出了'+(info.special?'天选 CP':'圣诞搭档')+'「'+info.title.zh+'」：'+info.line.zh+' 你的奶蛙会和谁来电？'+url)
    const ok=await copyText(text);b.textContent=ok?T('已复制！','Copied!'):T('复制失败','Copy failed')
  }
}
function comboText(i,j,info){return T('碰一碰解锁合签「'+info.title.zh+'」：'+info.line.zh,'Bump combo “'+info.title.en+'”: '+info.line.en)}

/* ---------- 好友合盘 ---------- */
function versusResult(A,B){
  let score=62
  for(let k=0;k<3;k++)if(A[k]===B[k])score+=10
  const setB=new Set(B);score+=[...new Set(A)].filter(x=>setB.has(x)).length*5
  for(let k=0;k<3;k++)if(POOLS[A[k]]===POOLS[B[k]])score+=3
  let best=null,bestRank=-1
  for(const x of A)for(const y of B){
    if(x===y)continue
    const info=cpInfo(x,y),r=info.special?100:(POOLS[x]===POOLS[y]?20:10)
    if(r>bestRank){bestRank=r;best={info,fromA:x,fromB:y}}
  }
  if(best.info.special)score+=10;else if(POOLS[best.fromA]===POOLS[best.fromB])score+=5;else score+=2
  score+=Math.min([...A,...B].filter(x=>x>=12).length*2,8)
  let h=7;for(const x of [...A].sort((a,b)=>a-b))h=(h*31+x*17+5)%101
  for(const x of [...B].sort((a,b)=>a-b))h=(h*31+x*17+5)%101
  score+=h%6
  return {score:Math.max(61,Math.min(99,score)),best}
}
function showRivalInvite(rival){
  const sender=safe(rival.from)
  modal('<img class="helper" src="'+anim(rival.ids[0])+'" alt=""><h2>'+sender+T(' 派来了一份合盘邀请',' sent a Frog Pact invite')+'</h2><p class="sub">'+T('这是 TA 的三蛙签阵：','This is their Frog Pact:')+'</p>'+pactCard(rival.ids,{stamps:false,lucky:false})+'<p>'+T('拆到你的前三只新奶蛙，就能和 TA 合盘。','Wake your first three frogs to match pacts with them.')+'</p><button class="gold" id="rivalGo">'+T('去拆我的三只','Wake my first three')+'</button>','paper pact invite')
  $('rivalGo').onclick=dismiss
}
function showVersus(rival){
  const A=s.signature.slice(0,3),B=rival.ids,res=versusResult(A,B),sender=T('朋友','Friend'),fromLabel=safe(rival.from)
  const side=(label,arr)=>'<div class="vsSide"><h4>'+label+'</h4><div class="vsFrogs">'+arr.map(i=>'<span><img src="'+poster(i)+'" alt="">'+nameOf(i)+'</span>').join('')+'</div></div>'
  const best=res.best
  const vsText=T('最来电：你的 '+nameOf(best.fromA)+' × TA 的 '+nameOf(best.fromB)+(best.info.special?' · 天选 CP':'')+' —— “'+best.info.line.zh+'”','Best spark: your '+nameOf(best.fromA)+' × their '+nameOf(best.fromB)+(best.info.special?' · Destined Pair':'')+' — “'+best.info.line.en+'”')
  modal('<h2>'+T('好友合盘','Frog Match')+'<em>'+res.score+'%</em></h2><p class="sub">'+T('你的三蛙签阵 × '+fromLabel+' 的三蛙签阵','Your pact × '+fromLabel+'’s pact')+'</p><div class="vsSides">'+side(T('你','You'),A)+'<i class="vsX">×</i>'+side(fromLabel,B)+'</div><div class="vsResultBox"><small>'+T('合拍度','Match score')+'</small><div class="vsScoreNum">'+res.score+'%</div><div class="vsBar"><i style="width:'+res.score+'%"></i></div><h3>'+T('双人称号 · 「'+best.info.title.zh+'」','Duo title · “'+best.info.title.en+'”')+'</h3><p>'+vsText+'</p></div><div class="actions"><button id="saveVs">'+icon('down')+T('保存合盘卡','Save match card')+'</button><button id="shareVs">'+icon('plane')+T('复制分享文案','Copy caption')+'</button></div><button class="textBtn" id="more">'+T('继续摇树 →','Keep shaking →')+'</button>','paper versus',scheduleFlow)
  $('more').onclick=dismiss
  $('saveVs').onclick=async e=>{
    const b=e.currentTarget;b.disabled=true
    try{const blob=await exportVersus(rival,res);download(blob,fileNameVersus());b.innerHTML=icon('down')+T('已生成','Saved')}
    catch{b.textContent=T('重试保存','Retry')}
    finally{b.disabled=false}
  }
  $('shareVs').onclick=async e=>{
    const b=e.currentTarget,url=siteURL().href
    const text=T('我和 '+rival.from+' 的奶蛙合盘合拍度 '+res.score+'%！双人称号「'+best.info.title.zh+'」，最来电：'+nameOf(best.fromA)+' × '+nameOf(best.fromB)+'——“'+best.info.line.zh+'” 来测测你的三蛙签阵：'+url,'My Frog Match with '+rival.from+': '+res.score+'%! Duo title “'+best.info.title.en+'”, best spark: '+nameOf(best.fromA)+' × '+nameOf(best.fromB)+' — “'+best.info.line.en+'” Try your own pact: '+url)
    const ok=await copyText(text);b.textContent=ok?T('已复制！','Copied!'):T('复制失败','Copy failed')
  }
}
function parseRival(){
  const raw=query.get('vs');if(!raw)return null
  const parts=raw.split(',')
  if(parts.length!==3||new Set(parts).size!==3)return null
  const arr=parts.map(x=>ids.indexOf(x));if(arr.some(x=>x<0))return null
  const sender=Array.from(query.get('from')||T('你的朋友','Your friend')).slice(0,18).join('')
  return {ids:arr,from:sender,shown:false}
}

/* ---------- 图鉴 / 结局 / 重开 ---------- */
function showAlbum(){
  const total=Object.keys(s.album).length,lang=en?'en':'zh'
  const entries=deck.map((_,i)=>{
    const owned=!!s.album[i],bond=Math.min(3,s.bond[i]||0)
    const stars=owned?('★'.repeat(bond)+'☆'.repeat(3-bond)):''
    return '<button class="tile '+(owned?tier(i):'sealed')+'" data-id="'+i+'" '+(owned?'':'disabled')+'><span>'+(owned?grade(i):pad(i+1))+'</span><img src="'+(owned?poster(i):'art/gold.webp')+'" alt=""><b>'+(owned?nameOf(i):'???')+'</b><i class="stars">'+stars+'</i></button>'
  }).join('')
  const specialKeys=specialCP.map(sp=>cpKey(ids.indexOf(sp.a),ids.indexOf(sp.b)))
  const foundSpecial=specialKeys.filter(k=>s.combos.includes(k)).length,normalFound=s.combos.length-foundSpecial,totalNormal=120-specialCP.length
  const chips=specialCP.map(sp=>{
    const ia=ids.indexOf(sp.a),ib=ids.indexOf(sp.b),key=cpKey(ia,ib),on=s.combos.includes(key)
    return '<button class="cpChip '+(on?'special':'locked')+'" '+(on?'data-a="'+ia+'" data-b="'+ib+'"':'disabled')+'>'+(on?T(sp.title.zh,sp.title.en):T('？？？','???'))+'</button>'
  }).join('')
  const cpBox='<div class="cpBox"><h4>'+T('合签收藏','Combo Collection')+'<em>'+T('天选 CP '+foundSpecial+'/'+specialCP.length+' · 搭档 '+normalFound+'/'+totalNormal,'Destined '+foundSpecial+'/'+specialCP.length+' · Duos '+normalFound+'/'+totalNormal)+'</em></h4><div class="cpChips">'+chips+'</div><p class="cpHint">'+T('在树上把两只醒着的奶蛙拖到一起碰一碰，就能解锁合签。','Drag two awake frogs together on the tree to bump and unlock a combo.')+'</p></div>'
  modal('<h2>'+T('奶蛙图鉴','Frog Album')+' <em>'+total+' / 16</em></h2><p>'+T('点亮的奶蛙可以重看祝福签，换一棵树也会保留；重复遇见会点亮亲密度并解锁下一句祝福。','Tap a collected frog for its card. Your album stays between rounds. Meet a frog again to raise its bond and unlock its next wish.')+'</p><div class="shelf">'+entries+'</div>'+cpBox+(count()===16?'<button class="gold" id="again">'+icon('replay')+T('再种一棵树','Grow a new tree')+'</button>':''),'paper album')
  $('panel').querySelectorAll('[data-id]:enabled').forEach(b=>b.onclick=()=>showCard(s.album[+b.dataset.id]))
  $('panel').querySelectorAll('.cpChip[data-a]').forEach(b=>b.onclick=()=>openCombo(+b.dataset.a,+b.dataset.b))
  if($('again'))$('again').onclick=restart
}
function gradeOf(score){return score>=90?'S':score>=70?'A':score>=50?'B':'C'}
function luckGradeMeta(g){const m=luckGrades[g];return {title:T(m.title.zh,m.title.en),desc:T(m.desc.zh,m.desc.en)}}
function luckInfo(){
  const draws=s.draws||0,sugar=s.sugar||0,ex=s.exchanges||0
  const dups=Number.isFinite(s.dups)?s.dups:Math.max(0,draws-count()+ex)
  const score=Math.min(100,Math.max(0,100-Math.max(0,draws-16)*5-sugar*2))
  const grade=gradeOf(score),meta=luckGradeMeta(grade)
  return {score,grade,draws,dups,sugar,exchanges:ex,hidden:Object.keys(s.items).filter(k=>+k>=12).length,title:meta.title,desc:meta.desc}
}
function luckCardHTML(lk,record){
  const bestScore=Math.max(s.bestLuck||0,lk.score),bestG=gradeOf(bestScore),bestTitle=luckGradeMeta(bestG).title
  const recLine=record?T('🎉 新纪录！历史最佳：'+bestG+' · '+bestTitle+'（'+bestScore+' 分）','🎉 New personal best! Best: '+bestG+' · '+bestTitle+' ('+bestScore+' pts)'):T('历史最佳：'+bestG+' · '+bestTitle+'（'+bestScore+' 分）','Personal best: '+bestG+' · '+bestTitle+' ('+bestScore+' pts)')
  return '<div class="luckCard luck-'+lk.grade+'"><div class="luckHead"><span class="luckGrade">'+lk.grade+'</span><div><small>'+T('欧气评级','LUCK RATING')+'</small><strong>'+safe(lk.title)+'</strong></div><b class="luckScore">'+lk.score+'<small>'+T('分','pts')+'</small></b></div><p class="luckDesc">“'+safe(lk.desc)+'”</p><div class="luckStats"><span>'+T('共拆 <b>'+lk.draws+'</b> 抽','Shook <b>'+lk.draws+'</b> times')+'</span><span>'+T('重复 <b>'+lk.dups+'</b> 次','Dupes <b>'+lk.dups+'</b>')+'</span><span>'+T('剩奶糖 <b>'+lk.sugar+'</b> 颗','Candy left <b>'+lk.sugar+'</b>')+'</span><span>'+T('隐藏 <b>'+lk.hidden+'</b> 只','Secrets <b>'+lk.hidden+'</b>')+'</span></div><p class="luckRecord">'+safe(recLine)+'</p></div>'
}
function luckShareText(lk){
  const url=siteURL().href
  return en?('I lit up my Naiwa Christmas tree in '+lk.draws+' shakes — '+lk.dups+' dupes, '+lk.sugar+' candies left. Luck Rating: '+lk.grade+' · '+lk.title+' ('+lk.score+' pts)! What grade will you get? '+url):('我在奶蛙圣诞树上 '+lk.draws+' 抽点亮整棵树，重复 '+lk.dups+' 次、剩 '+lk.sugar+' 颗奶糖，欧气评级 '+lk.grade+' · '+lk.title+'（'+lk.score+' 分）！你是哪一档？ '+url)
}
function fileNameLuck(lk){return (en?'naiwa-luck-report_':'奶蛙欧气战绩_')+lk.grade+'_'+today()+'.png'}
async function celebrate(){
  if(busy)return
  busy=true;s.finalePending=false;save();play('chorus')
  $('scene').classList.add('party');snowCandy();rustle()
  await pause(4350)
  $('scene').classList.remove('party');busy=false
  const lk=luckInfo()
  let record=!!s.luckRecord
  if(lk.score>(s.bestLuck||0)){s.bestLuck=lk.score;record=true}
  s.luckRecord=record;save()
  modal('<img class="helper" src="'+anim(10)+'" alt=""><h2>'+T('16 只，全笑醒啦！','All 16 are awake!')+'</h2><p>'+T('星星亮了，奶糖也下完了。你把这棵树哄得这么开心，明年的好运先分你一大把。','The star is shining and it’s raining candy. You get first dibs on next year’s good luck.')+'</p>'+luckCardHTML(lk,record)+'<div class="actions"><button id="shareLuck">'+icon('plane')+T('复制分享文案','Copy caption')+'</button><button id="saveLuck">'+icon('down')+T('保存战绩卡','Save report card')+'</button></div><div class="extras"><button id="all">'+icon('book')+T('看我的图鉴','View album')+'</button><button id="allPact">'+T('我的三蛙签阵','My Frog Pact')+'</button></div><button class="textBtn" id="restart">'+T('再种一棵，刷新评级','New tree, beat your grade')+'</button>','paper finale')
  $('all').onclick=showAlbum
  $('allPact').onclick=()=>showSignature(false)
  $('restart').onclick=restart
  $('shareLuck').onclick=async e=>{
    const b=e.currentTarget,ok=await copyText(luckShareText(lk))
    b.textContent=ok?T('已复制！','Copied!'):T('复制失败','Copy failed')
  }
  $('saveLuck').onclick=async e=>{
    const b=e.currentTarget;b.disabled=true
    try{const blob=await exportLuck(lk,record);download(blob,fileNameLuck(lk));b.innerHTML=icon('down')+T('已生成','Saved')}
    catch{b.textContent=T('重试保存','Retry')}
    finally{b.disabled=false}
  }
}
function restart(){
  Object.assign(s,{items:{},mood:null,sugar:0,exchanges:0,dups:0,luckRecord:false,signature:[],sigSeen:false,stamps:[],luckyBonus:0,buffs:{hidden:false,heart:false},eventsDone:[],eventsUsed:[],draws:0,finalePending:false,won:false})
  save();dismiss();refresh();rustle()
}

/* ---------- 单卡（保留：祝福签 / 每日 / 接力） ---------- */
function showCard(r,kind='again',flow=false,sender='',boxKind=''){
  const i=r.i,owner=kind==='friend',daily=kind==='daily',done=count()===16
  const head=owner?T(sender+' 派我来给你送祝福！',sender+' sent me with a wish!'):daily?T('今日奶蛙签','Today’s fortune'):kind==='exchange'?T('奶糖兑换成功','Sweet exchange'):T('奶蛙祝福签','Your frog wish')
  const label=owner?T('去拆我的礼盒','Open my own gifts'):daily?T('回到圣诞树 →','Back to the tree →'):done?T('点亮整棵树 →','Light up the tree →'):kind==='again'?T('回到圣诞树 →','Back to the tree →'):T('继续摇树 →','Keep shaking →')
  const meta=facts(r).map(([l,v])=>'<div><small>'+l+'</small><b>'+v+'</b></div>').join('')
  modal('<article class="ticket '+tier(i)+(owner?' greeting':'')+'"><h3>'+safe(head)+'</h3>'+(boxKind?'<p class="boxGot">'+boxBadge(boxKind)+'</p>':'')+'<div class="portrait"><img alt="'+nameOf(i)+'" src="'+anim(i)+'"></div><div class="who"><h2>'+nameOf(i)+'</h2><span>'+grade(i)+'</span></div>'+moodTagHTML(r)+'<p>'+message(r)+'</p><div class="facts">'+meta+'</div><div class="stamp"><span>'+r.d.replaceAll('-',' · ')+'</span><span>'+safe(watermark())+'</span></div></article>'+
    '<div class="actions"><button id="saveCard">'+icon('down')+T('保存签卡','Save card')+'</button><button id="relay">'+icon('plane')+T('派给朋友','Send to a friend')+'</button></div>'+
    '<div class="extras"><a id="gif" download="'+pad(i+1)+'_'+deck[i][1]+'.gif" href="gif/'+ids[i]+'.gif'+revision+'">'+T('下载 GIF','Get GIF')+'</a><button id="more">'+label+'</button></div>','card '+tier(i),flow?scheduleFlow:undefined)
  $('more').onclick=dismiss
  $('saveCard').onclick=async e=>{
    const b=e.currentTarget;b.disabled=true
    try{const blob=await exportCard(r);download(blob,fileName(r));b.innerHTML=icon('down')+T('已生成','Saved')}
    catch{b.textContent=T('重试保存','Retry')}
    finally{b.disabled=false}
  }
  $('relay').onclick=()=>sendPanel(r)
}
function message(r){
  return deck[r.i][(en?10:7)+Math.min(2,Math.max(0,r.v||0))]
}
function moodTagInfo(r){
  if(!Number.isInteger(r.m)||r.m<0||r.m>=moods.length)return null
  const cross=Math.floor(r.i/2)!==r.m
  return {cross,text:T('今日状态：'+moodText(r.m),'Today’s mood: '+moodText(r.m)),crossText:T('跨组惊喜 · 今日状态：'+moodText(r.m),'Cross-group surprise · Today’s mood: '+moodText(r.m))}
}
function moodTagHTML(r){
  const m=moodTagInfo(r);if(!m)return ''
  return '<p class="moodTag'+(m.cross?' cross':'')+'">'+safe(m.cross?m.crossText:m.text)+'</p>'
}
function facts(r){const d=deck[r.i];return [[T('宜','Do'),d[en?5:3]],[T('忌','Skip'),d[en?6:4]],[T('幸运数字','Lucky'),pad(r.l)]]}
function ticket(i,m=s.mood){
  let v=rand(3)
  if(s.album[i]?.v===v)v=(v+1+rand(2))%3
  return {i,m,v,l:rand(99)+1,d:today()}
}
$('daily').onclick=()=>{
  if(busy)return
  if(s.daily?.d!==today()){
    const w=baseW(),pair=s.mood===null?[]:[s.mood*2,s.mood*2+1]
    const i=pickWeighted(ids.map((_,k)=>k),k=>w[k]*(pair.includes(k)?3:1))
    s.daily=ticket(i,s.mood);save();play('pop');refresh()
  }
  showCard(s.daily,'daily')
}
async function copyText(text){
  try{await navigator.clipboard.writeText(text);return true}catch{}
  try{const ta=document.createElement('textarea');ta.value=text;ta.style.cssText='position:fixed;opacity:0';document.body.append(ta);ta.select();const ok=document.execCommand('copy');ta.remove();return ok}catch{return false}
}

/* ---------- 导出 / 接力面板 ---------- */
function watermark(){return localOnly?'奶蛙盲盒圣诞树 · '+T('本地版','Offline'):location.host+location.pathname.replace(/index\.html$/,'')}
function fileName(r){return '奶蛙祝福签_'+deck[r.i][1]+'_'+r.d+'.png'}
function fileNamePact(){return '奶蛙三蛙签阵_'+today()+'.png'}
function fileNameCombo(i,j){return '奶蛙合签_'+deck[i][1]+'x'+deck[j][1]+'_'+today()+'.png'}
function fileNameVersus(){return '奶蛙好友合盘_'+today()+'.png'}
function download(blob,name){
  const url=URL.createObjectURL(blob),link=document.createElement('a')
  link.href=url;link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
let offlineAssets
async function ensureOffline(){
  if(localOnly){
    if(!offlineAssets)offlineAssets=new Promise((ok,fail)=>{const el=document.createElement('script');el.src='offline-art.js';el.onload=ok;el.onerror=fail;document.head.append(el)})
    await offlineAssets
  }
}
function getArt(src){
  return new Promise((ok,fail)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=fail;im.src=localOnly?window.offlineArt[src]:src})
}
function cvKit(g,family='"PingFang SC","Microsoft YaHei",sans-serif'){
  const rect=(x,y,w,h,rad,fill,stroke,size=3)=>{g.beginPath();g.roundRect(x,y,w,h,rad);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=size;g.stroke()}}
  const font=(h,w=700)=>{g.font=w+' '+h+'px '+family;g.textAlign='center';g.textBaseline='middle'}
  const line=(str,x,y,h,color,width,w=700,align='center')=>{font(h,w);g.textAlign=align;g.fillStyle=color;g.fillText(str,x,y,width===undefined?undefined:width);g.textAlign='center';g.textBaseline='middle'}
  const wrap=(str,size,maxW,weight=600)=>{font(size,weight);const a=en?str.split(' '):Array.from(str);const ls=[];let row='';for(const t of a){const q=row+(en&&row?' ':'')+t;if(g.measureText(q).width>maxW&&!/^[。，？！、…：；”]/.test(t)&&row){ls.push(row);row=t}else row=q}if(row)ls.push(row);return ls}
  const fit=(str,size,maxW,weight=700)=>{let z=size;while(z>16){font(z,weight);if(g.measureText(str).width<=maxW)break;z--}return z}
  return {rect,font,line,wrap,fit}
}
function canvas1080(c1,c2){
  const c=document.createElement('canvas');c.width=1080;c.height=1620
  const g=c.getContext('2d'),grad=g.createLinearGradient(0,0,1080,1620)
  grad.addColorStop(0,c1);grad.addColorStop(1,c2);g.fillStyle=grad;g.fillRect(0,0,1080,1620)
  const H=cvKit(g)
  H.rect(29,29,1022,1562,65,null,'#f5cd7c',5);H.rect(54,54,972,1512,49,'#fffaeb');H.rect(75,75,930,1470,40,null,'#ebc88e',3)
  return {c,g,H}
}
function drawPng(c){return new Promise((ok,fail)=>c.toBlob(b=>b?ok(b):fail(),'image/png'))}
async function exportCard(r){
  await ensureOffline()
  const i=r.i,[pic,logo,star]=await Promise.all([getArt(poster(i)),getArt('art/title.webp'),getArt('art/star.webp')])
  const c=document.createElement('canvas');c.width=1080;c.height=1620
  const g=c.getContext('2d')
  const gradient=g.createLinearGradient(0,0,1080,1620)
  gradient.addColorStop(0,['#073a4c','#192f6c','#622033'][rank(i)])
  gradient.addColorStop(1,['#166657','#276c8c','#a94424'][rank(i)])
  g.fillStyle=gradient;g.fillRect(0,0,1080,1620)
  const {rect,font,line,wrap}=cvKit(g)
  rect(29,29,1022,1562,65,null,'#f5cd7c',5)
  rect(54,54,972,1512,49,'#fffaeb')
  rect(75,75,930,1470,40,null,'#ebc88e',3)
  if(en)line('Milk Frog Gift Tree',540,175,62,'#952c1b',780,780)
  else g.drawImage(logo,364,94,352,191)
  for(let a of [160,822])g.drawImage(star,a,148,98,98)
  line(T('奶 蛙 祝 福 签','YOUR FROG WISH')+'   ·   '+grade(i),540,320,32,'#9b5126',750,700)
  g.save();rect(275,360,530,530,56,'#fff0cb');g.clip()
  const k=Math.min(530/pic.width,530/pic.height);g.drawImage(pic,540-pic.width*k/2,625-pic.height*k/2,pic.width*k,pic.height*k);g.restore()
  const mt=moodTagInfo(r)
  if(mt)line(mt.cross?mt.crossText:mt.text,540,912,26,'#8b5b21',840,800)
  line(nameOf(i),540,970,73,'#14473f',840,900)
  let size=en?41:46,ls=wrap(message(r),size,824,600)
  while(ls.length>4&&size>25){size--;ls=wrap(message(r),size,824,600)}
  ls.forEach((l,j)=>line(l,540,1142+(j-(ls.length-1)/2)*size*1.38,size,'#482e21',850,600))
  rect(119,1290,842,145,28,'#f7ebd4')
  facts(r).forEach(([key,val],j)=>{line(key,266+j*274,1333,30,j===1?'#ba4228':'#886127',240,700);line(val,266+j*274,1392,38,'#18493e',245,700)})
  line(r.d+'    ✦    '+watermark(),540,1492,28,'#85603d',840,500)
  return drawPng(c)
}
async function exportPact(){
  const sig=s.signature.slice(0,3)
  if(sig.length<3)throw Error('no pact')
  await ensureOffline()
  const [logo,pics]=await Promise.all([getArt('art/title.webp'),Promise.all(sig.map(i=>getArt(poster(i))))])
  const {c,g,H}=canvas1080('#0a2b57','#12594e'),{rect,line,wrap,fit}=H
  if(en)line('Milk Frog Gift Tree',540,170,58,'#952c1b',780,800);else g.drawImage(logo,372,88,336,182)
  line(T('今 日 三 蛙 签 阵','YOUR FROG PACT')+'   ·   '+today().replaceAll('-',' · '),540,338,30,'#9b5126',760,700)
  const labels=[T('表面上的你','ON THE SURFACE'),T('内心里的你','DEEP DOWN'),T('行动上的你','IN ACTION')],lang=en?'en':'zh'
  sig.forEach((fi,k)=>{
    const y=392+k*236
    rect(118,y,844,214,34,'#fff3d6','#e6c48e',3)
    g.save();rect(138,y+24,166,166,42,'#ffe7b0');g.clip()
    const im=pics[k],sc=Math.min(146/im.width,146/im.height)
    g.drawImage(im,138+83-im.width*sc/2,y+24+83-im.height*sc/2,im.width*sc,im.height*sc);g.restore()
    line(labels[k],344,y+48,25,'#99672f',640,800,'left')
    line(nameOf(fi),344,y+98,46,'#134a40',650,850,'left')
    const trait='「'+roles[ids[fi]][lang][k]+'」'
    line(trait,344,y+160,fit(trait,32,580,650),'#8a2c1a',590,650,'left')
  })
  const ls=wrap(pactReading(sig),en?34:40,850,600).slice(0,3),sy=1178-(ls.length-1)*25
  ls.forEach((row,j)=>line(row,540,sy+j*50,en?32:38,'#3f2a1b',850,600))
  line('✦  '+T('幸运数字','Lucky number')+' '+luckyNumber()+'  ✦',540,1338,36,'#8a2c1a',700,800)
  if(s.stamps.length){
    const st=s.stamps.map(id=>'#'+(en?stamps[id].en:stamps[id].zh)).join('   ')
    line(st,540,1398,fit(st,28,840,700),'#99672f',840,700)
  }
  line(today().replaceAll('-',' · ')+'    ✦    '+watermark(),540,1492,28,'#85603d',840,500)
  return drawPng(c)
}
async function exportCombo(i,j,info){
  await ensureOffline()
  const [logo,pa,pb]=await Promise.all([getArt('art/title.webp'),getArt(poster(i)),getArt(poster(j))])
  const {c,g,H}=canvas1080(info.special?'#4a285c':'#11386b','#0f5a4e'),{rect,line,wrap,fit}=H
  if(en)line('Milk Frog Gift Tree',540,170,58,'#952c1b',780,800);else g.drawImage(logo,372,88,336,182)
  line(T('奶 蛙 合 签','FROG COMBO')+'   ·   '+(info.special?T('天 选 CP','DESTINED PAIR'):T('圣 诞 搭 档','HOLIDAY DUO')),540,338,30,'#9b5126',800,800)
  const frame=(img,x)=>{
    rect(x,440,324,324,54,'#fff3d6','#e6c48e',3)
    g.save();rect(x+12,452,300,300,44,'#ffe7b0');g.clip()
    const sc=Math.min(262/img.width,262/img.height);g.drawImage(img,x+162-img.width*sc/2,602-img.height*sc/2,img.width*sc,img.height*sc);g.restore()
  }
  frame(pa,166);frame(pb,590)
  line('×',540,602,64,'#b8661e',700,800)
  line(nameOf(i),328,816,fit(nameOf(i),38,300,850),'#134a40',300,850)
  line(nameOf(j),752,816,fit(nameOf(j),38,300,850),'#134a40',300,850)
  rect(96,880,888,430,40,'#fffaeb','#f5cd7c',5)
  line(T('双 人 合 签','DUO COMBO'),540,940,25,'#99672f',700,800)
  const title=T(info.title.zh,info.title.en)
  line(title,540,1005,fit(title,54,800,850),'#134a40',800,850)
  const ls=wrap(T(info.line.zh,info.line.en),en?35:40,780,600),sy=1100-(ls.length-1)*24
  ls.forEach((row,k)=>line(row,540,sy+k*48,en?33:38,'#5b3d2a',790,600))
  line(info.special?T('✦ 天选 CP · 碰一碰才能遇见 ✦','✦ Destined Pair · found by bumping two frogs ✦'):T('✦ 圣诞搭档 · 碰一碰解锁 ✦','✦ Holiday Duo · unlocked by bumping ✦'),540,1242,26,'#a05a1e',780,700)
  line(today().replaceAll('-',' · ')+'    ✦    '+watermark(),540,1492,28,'#85603d',840,500)
  return drawPng(c)
}
async function exportVersus(rival,res){
  const A=s.signature.slice(0,3),B=rival.ids
  await ensureOffline()
  const all=await Promise.all([getArt('art/title.webp'),...A.map(i=>getArt(poster(i))),...B.map(i=>getArt(poster(i)))])
  const logo=all[0],pics=all.slice(1)
  const {c,g,H}=canvas1080('#17306b','#0f5a4e'),{rect,line,wrap,fit}=H
  if(en)line('Milk Frog Gift Tree',540,170,58,'#952c1b',780,800);else g.drawImage(logo,372,88,336,182)
  line(T('好 友 合 盘','FROG MATCH')+'   ·   '+T('合 拍 度','MATCH SCORE'),540,338,30,'#9b5126',780,700)
  rect(110,392,860,790,44,'#fff3d6','#e6c48e',3)
  line(res.score+'%',540,478,104,'#b4391f',700,900)
  const best=res.best
  rect(150,548,780,96,26,'#fffaeb','#e6c48e',2)
  line(T('双人称号 · 「'+best.info.title.zh+'」','Duo title · “'+best.info.title.en+'”'),540,596,fit(T('双人称号 · 「'+best.info.title.zh+'」','Duo title · “'+best.info.title.en+'”'),40,700,800),'#134a40',710,800)
  const names=n=>n.map(i=>nameOf(i)).join(' · ')
  line(T('你：','You: ')+names(A),540,684,fit(T('你：','You: ')+names(A),30,780,700),'#15473f',780,700)
  line(rival.from+T('：',' : ')+names(B),540,732,fit(rival.from+T('：',' : ')+names(B),30,780,700),'#15473f',780,700)
  rect(150,780,780,360,28,'#fffaeb','#e6c48e',2)
  const ai=A.indexOf(best.fromA),bi=B.indexOf(best.fromB)
  const pa=pics[ai],pb=pics[3+bi]
  const drawMini=(img,cx)=>{rect(cx-76,804,152,152,34,'#ffe7b0');g.save();rect(cx-68,812,136,136,28,'#ffe7b0');g.clip();const sc=Math.min(120/img.width,120/img.height);g.drawImage(img,cx-img.width*sc/2,880-img.height*sc/2,img.width*sc,img.height*sc);g.restore()}
  drawMini(pa,330);drawMini(pb,750)
  line('×',540,880,50,'#b8661e',700,800)
  line(nameOf(best.fromA),330,990,fit(nameOf(best.fromA),30,240,800),'#134a40',240,800)
  line(nameOf(best.fromB),750,990,fit(nameOf(best.fromB),30,240,800),'#134a40',240,800)
  line((best.info.special?T('✦ 最来电 · 天选 CP ✦','✦ Best Spark · Destined Pair ✦'):T('✦ 最来电的一对 ✦','✦ Best Spark ✦')),540,1030,25,'#a05a1e',700,800)
  const ls=wrap(T(best.info.line.zh,best.info.line.en),en?29:33,680,600),sy=1090-(ls.length-1)*22
  ls.forEach((row,k)=>line(row,540,sy+k*42,en?28:32,'#5b3d2a',690,600))
  line(today().replaceAll('-',' · ')+'    ✦    '+watermark(),540,1492,28,'#85603d',840,500)
  return drawPng(c)
}
function canvasReport(c1,c2){
  const c=document.createElement('canvas');c.width=1080;c.height=1350
  const g=c.getContext('2d'),grad=g.createLinearGradient(0,0,1080,1350)
  grad.addColorStop(0,c1);grad.addColorStop(1,c2);g.fillStyle=grad;g.fillRect(0,0,1080,1350)
  const H=cvKit(g)
  H.rect(29,29,1022,1292,65,null,'#f5cd7c',5);H.rect(54,54,972,1242,49,'#fffaeb');H.rect(75,75,930,1200,40,null,'#ebc88e',3)
  return {c,g,H}
}
async function exportLuck(lk,record){
  await ensureOffline()
  const [logo,star]=await Promise.all([getArt('art/title.webp'),getArt('art/star.webp')])
  const palette={S:['#3f230f','#9a6420','#c9871f'],A:['#132a60','#2f5a9e','#3b67ad'],B:['#0d3837','#1c6a5c','#237a68'],C:['#3f182e','#7a2b47','#8c3a55']}[lk.grade]
  const {c,g,H}=canvasReport(palette[0],palette[1]),{rect,line,wrap,fit}=H
  if(en)line('Milk Frog Gift Tree',540,160,56,'#952c1b',780,800);else g.drawImage(logo,386,80,308,167)
  line(T('欧 气 战 绩','LUCK REPORT'),540,314,29,'#9b5126',760,800)
  g.save();g.beginPath();g.roundRect(400,342,280,280,68);g.fillStyle=palette[2];g.fill();g.lineWidth=8;g.strokeStyle='#fff5d6';g.stroke();g.restore()
  line(lk.grade,540,486,168,'#fffdf5',200,900)
  g.drawImage(star,312,454,52,52);g.drawImage(star,716,454,52,52)
  line(lk.title,540,692,fit(lk.title,60,820,900),'#134a40',820,900)
  line(en?('Luck score '+lk.score+' / 100'):('欧气值 '+lk.score+' / 100 分'),540,748,31,'#8a4d1e',760,800)
  const cols=[[lk.draws,T('共拆抽数','Shakes')],[lk.dups,T('重复次数','Dupes')],[lk.sugar,T('剩奶糖','Candy left')],[lk.hidden,T('隐藏款','Secrets')]]
  cols.forEach(([val,lab],j)=>{
    const cx=168+j*248
    line(String(val),cx,846,58,'#134a40',220,900)
    line(lab,cx,896,fit(lab,en?22:27,220,800),'#99672f',220,800)
  })
  const ls=wrap('“'+lk.desc+'”',en?32:35,810,600).slice(0,2),sy=966-(ls.length-1)*22
  ls.forEach((row,j)=>line(row,540,sy+j*44,en?30:34,'#5b3d2a',820,600))
  const bestScore=Math.max(s.bestLuck||0,lk.score),bestG=gradeOf(bestScore),bestTitle=luckGradeMeta(bestG).title
  const rec=record?T('新纪录！历史最佳：'+bestG+' · '+bestTitle+'（'+bestScore+' 分）','New personal best! Best: '+bestG+' · '+bestTitle+' ('+bestScore+' pts)'):T('历史最佳：'+bestG+' · '+bestTitle+'（'+bestScore+' 分）','Personal best: '+bestG+' · '+bestTitle+' ('+bestScore+' pts)')
  line(rec,540,1088,fit(rec,en?26:29,840,800),'#99672f',840,800)
  line(today().replaceAll('-','.'),540,1214,24,'#8a6a4d',900,500)
  return drawPng(c)
}
const siteURL=()=>{const u=new URL(location.href);u.search='';u.hash='';return u}
function sendPanel(r){
  const isLoopback=localOnly||/^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname)
  const label=T('派'+nameOf(r.i)+'去送祝福','Send '+nameOf(r.i))
  modal('<img class="helper" src="'+anim(r.i)+'" alt=""><h2>'+label+'</h2><p>'+T('朋友打开链接会先收到这张签，再拆自己的礼盒。','Your friend will see your wish before opening their own gifts.')+'</p><label for="nickname">'+T('你的昵称（可选）','Your name (optional)')+'</label><input id="nickname" maxlength="18" autocomplete="off" placeholder="'+T('一位神秘好友','A mystery friend')+'"><output id="copyText"></output><input id="relayURL" readonly aria-label="'+T('接力链接','Gift link')+'">'+(isLoopback?'<p class="localWarn">'+T('当前是本机预览。链接只能在本机测试，公开部署后就能发给朋友。','Local preview. Publish the site to share links across devices.')+'</p>':'')+'<div class="actions"><button id="copy">'+T('复制链接','Copy link')+'</button><button id="send">'+icon('plane')+T('系统分享','Share')+'</button></div><button class="textBtn" id="back">'+T('返回祝福签','Back to card')+'</button>','paper relay')
  const field=$('nickname'),url=$('relayURL'),caption=$('copyText')
  const update=()=>{
    const u=siteURL()
    const nickname=field.value.trim()||T('一位神秘好友','A mystery friend')
    u.search=new URLSearchParams({from:nickname,frog:ids[r.i],v:r.v,m:r.m??-1,luck:r.l,lang:T('zh','en')})
    url.value=u.href
    caption.textContent=T('我抽到了'+(rank(r.i)===2?'隐藏款「':'「')+nameOf(r.i)+'」！派它来给你送个祝福。','I drew '+(rank(r.i)===2?'a secret ':'')+nameOf(r.i)+'! Here’s a wish for you.')
  }
  field.oninput=update;update()
  let file
  if(navigator.share){
    exportCard(r).then(blob=>{file=new File([blob],fileName(r),{type:'image/png'})}).catch(()=>{})
  }else $('send').hidden=true
  $('copy').onclick=async e=>{
    let b=e.currentTarget,ok=false
    try{await navigator.clipboard.writeText(url.value);ok=true}catch{url.select();try{ok=document.execCommand('copy')}catch{}}
    b.textContent=ok?T('已复制！','Copied!'):T('请长按复制','Select & copy')
  }
  $('send').onclick=async()=>{
    const info={title:document.title,text:caption.textContent}
    if(!isLoopback)info.url=url.value
    if(file&&navigator.canShare?.({files:[file]}))info.files=[file]
    if(isLoopback&&!info.files){$('send').textContent=T('请先保存签卡','Save card first');return}
    try{await navigator.share(info)}catch(e){if(e.name!=='AbortError')$('send').textContent=T('请复制链接','Copy instead')}
  }
  $('back').onclick=()=>showCard(r,'again')
}
function sendPactPanel(){
  const sig=s.signature.slice(0,3);if(sig.length<3)return
  const isLoopback=localOnly||/^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname)
  modal('<div class="pactMini">'+sig.map(i=>'<figure><img src="'+poster(i)+'" alt=""><figcaption>'+nameOf(i)+'</figcaption></figure>').join('')+'</div><h2>'+T('派三蛙签阵去合盘','Send your pact to match')+'</h2><p>'+T('朋友打开链接会先看到你的签阵，拆出 TA 的前三只奶蛙就能和你合盘。','Your friend sees your pact first. Their first three frogs unlock your matchup.')+'</p><label for="nickname">'+T('你的昵称（可选）','Your name (optional)')+'</label><input id="nickname" maxlength="18" autocomplete="off" placeholder="'+T('一位神秘好友','A mystery friend')+'"><output id="copyText"></output><input id="relayURL" readonly aria-label="'+T('合盘链接','Match link')+'">'+(isLoopback?'<p class="localWarn">'+T('当前是本机预览。链接只能在本机测试，公开部署后就能发给朋友。','Local preview. Publish the site to share links across devices.')+'</p>':'')+'<div class="actions"><button id="copy">'+T('复制链接','Copy link')+'</button><button id="send">'+icon('plane')+T('系统分享','Share')+'</button></div><button class="textBtn" id="back">'+T('返回签阵','Back to pact')+'</button>','paper relay pactRelay')
  const field=$('nickname'),url=$('relayURL'),caption=$('copyText')
  const update=()=>{
    const u=siteURL()
    const nickname=field.value.trim()||T('一位神秘好友','A mystery friend')
    u.search=new URLSearchParams({vs:sig.map(i=>ids[i]).join(','),from:nickname,lang:T('zh','en')})
    url.value=u.href
    caption.textContent=T('我的今日三蛙签阵：'+pactReading(sig)+' 来和我合盘看看合拍度！','My Frog Pact: '+pactReading(sig)+' Match with me and see how alike we are!')
  }
  field.oninput=update;update()
  let file
  if(navigator.share){
    exportPact().then(blob=>{file=new File([blob],fileNamePact(),{type:'image/png'})}).catch(()=>{})
  }else $('send').hidden=true
  $('copy').onclick=async e=>{
    let b=e.currentTarget,ok=false
    try{await navigator.clipboard.writeText(url.value);ok=true}catch{url.select();try{ok=document.execCommand('copy')}catch{}}
    b.textContent=ok?T('已复制！','Copied!'):T('请长按复制','Select & copy')
  }
  $('send').onclick=async()=>{
    const info={title:document.title,text:caption.textContent}
    if(!isLoopback)info.url=url.value
    if(file&&navigator.canShare?.({files:[file]}))info.files=[file]
    if(isLoopback&&!info.files){$('send').textContent=T('请先保存签阵','Save pact first');return}
    try{await navigator.share(info)}catch(e){if(e.name!=='AbortError')$('send').textContent=T('请复制链接','Copy instead')}
  }
  $('back').onclick=()=>showSignature(false)
}
function receive(){
  pendingRival=parseRival()
  if(pendingRival){
    setTimeout(()=>{
      if(s.signature.length===3){pendingRival.shown=true;showVersus(pendingRival)}
      else showRivalInvite(pendingRival)
    },reduced?80:420)
    return
  }
  const i=ids.indexOf(query.get('frog'))
  if(i<0)return
  const m=clampInt(query.get('m')??-1,-1,5)
  const r={i,v:clampInt(query.get('v'),0,2),m:m<0?null:m,l:clampInt(query.get('luck'),1,99,8),d:today()}
  const sender=Array.from(query.get('from')||T('你的朋友','Your friend')).slice(0,18).join('')
  showCard(r,'friend',false,sender)
}

/* ---------- 雪 / 奶糖雨 / 日历 ---------- */
function snowCandy(density=1){
  const layer=$('candy'),art=$('candyArt')
  if(reduced||!layer.animate||!art.naturalWidth)return
  const w=layer.clientWidth,h=layer.clientHeight
  const amount=Math.round(Math.min(54,Math.max(19,w/29))*density)
  const unit=Math.min(96,Math.max(56,w*.074)),random=Math.random
  layer.replaceChildren()
  layer.style.setProperty('--foil','url("'+art.src+'")')
  const seed=random(),first=rand(6)
  for(let i=0;i<amount;i++){
    const drop=document.createElement('i'),tile=(i+first)%6
    const depth=random(),size=unit*(.47+.57*depth)
    const x=((seed+i*.618034)%1)*(w-size),wind=(random()-.5)*Math.min(w*.24,206)
    const phase=random()*Math.PI*2,turn=(random()>.5?1:-1)*(145+random()*275)
    const duration=3000-depth*990+random()*260,delay=(i/amount)*(4230-duration)
    drop.style.width=size+'px'
    drop.style.zIndex=Math.round(100*depth)
    drop.style.opacity=.88+.12*depth
    drop.style.setProperty('--tile',(tile%2)*100+'% '+Math.floor(tile/2)*50+'%')
    drop.style.setProperty('--glint',(1.1+random()*1.5)+'s')
    layer.append(drop)
    const frames=Array.from({length:21},(_,j)=>{
      const t=j/20,lean=Math.sin(phase+t*8)
      const dx=x+wind*(t-.4)+lean*size*.33
      const dy=-size+(h+size*1.55)*(.52*t+.48*t*t)
      const angle=phase*57.296+turn*t+lean*13
      return {transform:'translate3d('+dx+'px,'+dy+'px,0) rotate('+angle+'deg) rotateY('+(lean*39)+'deg)'}
    })
    drop.animate(frames,{duration,delay,fill:'both'})
  }
  clearTimeout(partyTimer);partyTimer=setTimeout(()=>layer.replaceChildren(),4300)
}
function runSnow(){
  const c=$('snow'),g=c.getContext('2d')
  let w,h,flakes
  const resize=()=>{
    w=c.width=c.offsetWidth;h=c.height=c.offsetHeight
    flakes=Array.from({length:Math.min(135,w*.11)},()=>({x:Math.random()*w,y:Math.random()*h,r:.6+Math.random()*1.8,v:.21+Math.random()*.66,a:Math.random()*6.28}))
  }
  resize();window.addEventListener('resize',resize)
  let prev=0
  function tick(ms){
    if(ms-prev>32||!prev){
      prev=ms;g.clearRect(0,0,w,h)
      for(const f of flakes){
        f.y=(f.y+f.v)%h;f.x+=Math.sin(ms*.00072+f.a)*.31
        g.fillStyle='rgba(252,252,255,'+(.36+.27*Math.cos(f.a+ms*.0013))+')';g.beginPath();g.arc(f.x,f.y,f.r,0,Math.PI*2);g.fill()
      }
    }
    if(!reduced)requestAnimationFrame(tick)
  }tick(0)
}
let seenDate=today(),lastHour=''
function calendar(){
  const now=new Date(),date=today(now),hour=date+'-'+now.getHours()
  if(seenDate!==date){seenDate=date;refresh();if($('breath'))dismiss()}
  if(now.getMonth()===11&&[24,25].includes(now.getDate())&&now.getMinutes()===0&&lastHour!==hour&&!document.hidden&&!busy&&!$('dialog').open){
    lastHour=hour;rustle();snowCandy(.6);toast(T('圣诞整点！接住这一树奶糖','Christmas hour! Catch some candy!'))
  }
}
window.addEventListener('focus',calendar)
setInterval(calendar,10000)
function previewCandy(){
  if(location.hash==='#candy-rain')snowCandy()
}
window.addEventListener('load',previewCandy,{once:true})
window.addEventListener('hashchange',previewCandy)
translate();refresh();runSnow();receive();calendar()
setTimeout(()=>{if(!pendingRival&&!$('dialog').open&&!busy)scheduleFlow();maybeTip()},420)
