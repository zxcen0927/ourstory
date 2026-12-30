import {library,recommended,templateById,previewGroup,thumbnail,specs,cardType,cardCount,matches} from './library.js'
import {designs,scenes,prefs,kinds,question,captions} from './store.js'
import {titleArt,wordmark} from './lettering.js'
import {board,fontChoices} from './post-decorate.js'
export const s={unsaved:new Set(),items:[],page:'home',query:'',filter:'推荐',format:'全部',work:'全部',example:0,feature:0,expanded:false,origin:'home',editing:false}
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const icon=(name,size=21)=>`<svg aria-hidden="true" width="${size}" height="${size}"><use href="#${name}"/></svg>`
export const btn=(action,inner,cls='',label='',attrs='')=>`<button type="button" data-act="${action}" class="${cls}" ${attrs} ${label?'aria-label="'+esc(label)+'"':''}>${inner}</button>`
export const ib=(a,i,label,cls='circle',size=21)=>btn(a,icon(i,size),cls,label)
export const pill=(a,t,cls='')=>btn(a,t,'pill '+cls,'',/^(filter|fit|work):/.test(a)?'aria-pressed="'+(cls==='solid')+'"':'')
const yi=(n,cls='')=>`<img class="yi ${cls}" src="assets/yi${n}.png" alt="小忆">`
const logo=n=>`<img class="logo" src="assets/logo${n}.png" alt="OurStory">`
const arrow=()=>`<span class="circle cut">${icon('ArrowUpRight',25)}</span>`
const tiny=()=>`<span class="tiny">${icon('ArrowUpRight',16)}</span>`
const tileInfo=(title,detail='',action='')=>
  `<span class="tileInfo"><span><b>${title}</b>${detail?'<small>'+detail+'</small>':''}</span>${action?'<span class="tileAction">'+action+icon('ArrowUpRight',16)+'</span>':tiny()}</span>`
const play=()=>`<span class="circle cut play">${icon('Play',19)}</span>`
const disk=()=>`<span class="tiny play">${icon('Play',13)}</span>`
const heart=t=>btn('fav:'+t.id,icon('Heart',19),'heart '+(prefs.favs.includes(t.id)?'liked':''),'收藏'+t.name,'aria-pressed="'+prefs.favs.includes(t.id)+'"')
const avatar=()=>`<span class="avatar">${prefs.name?esc(Array.from(prefs.name)[0]):yi(5)}</span>`
export const pic=(i,c='')=>`<span class="pic atlas ${c}" style="--x:${i%3*50}%;--y:${Math.floor(i/3)*100}%"></span>`
let urls=new Map()
export function source(b){if(!urls.has(b))urls.set(b,URL.createObjectURL(b));return urls.get(b)}
export function dispose(){urls.forEach(url=>URL.revokeObjectURL(url));urls.clear()}
export const photo=(p,i=0,c='')=>p?.photos[i]?`<img class="pic ${c}" src="${source(p.photos[i])}" alt="照片 ${i+1}">`:pic(designs[p.template].pic,c)
function fan(array=[1,0,2],p){
  return `<span class="fan">${array.map((v,i)=>`<span class="print">${p?photo(p,v):pic(v)}${i===1?disk():''}</span>`).join('')}<i>✦</i><i>✦</i></span>`
}
const mail=()=>'<span class="mail" aria-hidden="true"><i></i><b>✦</b></span>'
function watermark(title){
  const graphic=s.page==='finished'&&title==='预览贺卡'?'Gift':{create:'Clapperboard',generating:'Clapperboard',card:'Gift',chat:'BookOpen',summary:'BookOpen'}[s.page]
  return graphic?`<span class="watermark" aria-hidden="true">${icon(graphic,260)}</span>`:''
}
export const header=(title,action='',back='back')=>`${watermark(title)}<header class="sub">${ib(back,'ChevronLeft','返回')}<h1>${title}</h1><div>${action}</div></header>`
const head=(title,a='')=>`${watermark(title)}<header class="mainhead"><h1>${titleArt(title)}</h1>${a}</header>`
const foot=inner=>`<footer>${inner}</footer>`
const navs=[['home','TabHome','首页'],['templates','TabTemplates','模板'],['create','TabCreate','创作'],['works','TabWorks','作品'],['me','TabMe','我的']]
export function navigation(){
  if(!navs.some(([page])=>page===s.page))return ''
  return `<nav aria-label="主导航">${navs.map(([page,glyph,label])=>{
    const current=page===s.page?'aria-current="page"':''
    return `<button type="button" data-act="go:${page}" ${current}><span>${icon(glyph,page==='create'?43:31)}</span>${label}</button>`
  }).join('')}</nav>`
}
const empty=(title,sub,act='go:create',cta='去创作')=>`<section class="empty">${s.page==='works'?pocket('waiting'):yi(4)}<h3>${title}</h3><p>${sub}</p>${act?pill(act,cta,'solid'):''}</section>`
const drafts=()=>s.items.filter(x=>!x.output)
function changed(x){
  const d=new Date(x.time),now=new Date()
  if(!Number.isFinite(+d))return ''
  const two=v=>String(v).padStart(2,'0')
  const date=d.toDateString()===now.toDateString()?'今天':(now.getFullYear()!==d.getFullYear()?d.getFullYear()+'/':'')+(d.getMonth()+1)+'/'+d.getDate()
  return date+' '+two(d.getHours())+':'+two(d.getMinutes())
}
const draftCover=x=>x.photos.length?photo(x):'<span class="pic blankCover">'+icon(x.kind==='film'?'Clapperboard':'Mail',24)+'</span>'
const progressText=x=>x.kind!=='film'?'贺卡':!x.photos.length?'待选照片':({photos:'已选 '+x.photos.length+' 张',chat:'第 '+(x.turn+1)+' 幕',summary:'回忆整理',board:'分镜预览'})[x.step]||'短片'
const resume=x=>`<div class="recent">${draftCover(x)}<div><b>${esc(x.name)}</b><small>${progressText(x)} · ${changed(x)}</small></div>${pill('open:'+x.id,'继续创作 '+icon('ChevronRight',14))}</div>`
export const examples=[
  {id:0,title:'幸好坐错了车',tag:'生日短片',cover:'scene4',from:'林小夏',to:'阿晴',photos:[1,2,0],
    lines:['那天下午，我们坐错了车。','赶上海边的日落，你说，幸好坐错了。','阿晴，生日快乐。下次还一起去看海。']},
  {id:3,title:'海风替我捎封信',tag:'旅行短片',cover:'mail17',from:'小北',to:'南南',photos:[3,1,2],
    lines:['还记得那张被风吹跑的车票吗？','你追了半条街，我在后面笑得跑不动。','南南，等你有空，我们再去看海。']},
  {id:1,title:'从今天起，叫我们',tag:'婚礼短片',cover:5,from:'阿远',to:'小满',photos:[5,0,4],
    lines:['你把捧花递给我，说手心全是汗。','我悄悄握住你的手，原来我也一样。','往后的每一天，都一起走吧。']},
  {id:6,title:'毕业照以外',tag:'毕业短片',cover:'album17',from:'阿宁',to:'小雨',photos:[1,3,5],
    lines:['毕业那天，大家都在找镜头。','只有我们俩，看着对方笑出了声。','小雨，这张没拍好的，我最喜欢。']},
  {id:8,title:'靠窗的位子',tag:'感谢短片',cover:1,from:'安安',to:'妈妈',photos:[1,2,5],
    lines:['每次坐车，你总把靠窗的位置留给我。','后来我才知道，你也喜欢看落日。','妈妈，下次换你坐窗边。']}
]
function showcase(){
  const selected=examples[s.example]
  return `<div class="showcase" aria-label="经典样片" role="region" aria-roledescription="轮播">
    ${btn('sample','<span class="reelPhotos">'+examples.map((item,i)=>`<span class="still" data-example="${i}" aria-hidden="${i!==s.example}">
      ${typeof item.cover==='number'?pic(item.cover):`<img src="assets/${item.cover}.webp" alt="" draggable="false">`}
      ${play()}
      <span class="heroText"><small>把那天，送给你。　/　3 张照片</small><b>${item.title}</b>
      <span class="tags"><em>${item.tag}</em><em>00:12</em></span></span>
    </span>`).join('')+'</span>','tile hero','播放样片 '+selected.title)}
    <div class="reelNav">
      ${ib('reel:-1','ChevronLeft','上一部样片','reelArrow',17)}
      ${examples.map(({title},i)=>btn('reelTo:'+i,'','reelDot',title)).join('')}
      ${ib('reel:1','ChevronRight','下一部样片','reelArrow',17)}
    </div>
  </div>
  <div id="chapters" aria-hidden="${!s.expanded}" ${s.expanded?'':'inert'}>
    <div class="clipInfo"></div>
  </div>
  <button type="button" class="pull" data-act="pull" aria-controls="chapters" aria-expanded="${s.expanded}" aria-label="展开或收起样片分镜"><span></span><b class="seeShots">看分镜</b><b class="foldShots">收起分镜</b>${icon("ChevronRight",15)}</button>`
}
export function clipInfo(item){
  return `<div class="clipTitle"><b>${designs[item.id].name}</b> · 3 幕分镜 ${pill('imitate','做同款 '+icon('ArrowUpRight',15),'white')}</div>
  <div class="clipFrames">${item.photos.map((n,i)=>btn('chapter:'+i,pic(n)+`<span>00:0${4*i}</span>`,'frameLink','从第 '+(i+1)+' 幕播放，'+item.lines[i])).join('')}</div>`
}
// The translucent front is a separate layer, so the image behind it stays editable.
const disc=()=>'<span class="record"></span>'
const camera=()=>'<span class="compactCamera"><i></i></span>'
const printOf=image=>'<span class="snapshot">'+image+'</span>'
function pocket(kind,item){
  let contents
  if(item){
    const cover=item.post!=null&&item.output?'<img class="pic" alt="" src="'+source(item.output)+'">':draftCover(item)
    contents=printOf(cover)+(item.kind==='film'?disc():mail())
  }else{
    switch(kind){
      case 'film':contents=printOf(pic(0))+disc();break
      case 'letter':contents=printOf(pic(4))+mail();break
      case 'talk':contents=yi(5);break
      case 'album':contents=printOf(pic(2))+camera();break
      case 'waiting':contents=printOf(pic(1))+yi(4);break
    }
  }
  return `<span class="pocket pocket-${kind}" aria-hidden="true">${contents}<span class="frostLip"></span></span>`
}
function home(){
  const d=drafts()[0]
  return `<div class="homegrid"><section class="top">
  <header class="brand"><div class="logodisk"><span aria-hidden="true">${logo(1)}</span></div><strong role="heading" aria-level="1">${wordmark}</strong>
    ${ib('find','Search','搜索') }${ib('tips','MessageCircleHeart','小忆的来信','circle') }${btn('go:me',avatar(),'','我的资料')}</header>
  ${showcase()}
  </section><section class="bottom notch">
  <div class="startLine"><h2>今天，想送点什么？</h2>${btn("go:templates","挑个模板"+icon("ChevronRight",15),"allLooks")}</div>
  <div class="quick">
    ${btn('start:0',disc()+fan([1,0])+tileInfo('做短片','1–3 张照片 · 12 秒'),'tile dark film')}
    ${btn('go:occasions',mail()+tileInfo('写贺卡','选纸寄信'),'tile pink')}
    ${btn('chatstart','<span class="miniPaper"></span>'+yi(5)+tileInfo('聊回忆','先写一句'),'tile lilac chatTile','聊回忆')}
  </div>
  <div class="chips">${scenes.slice(0,5).map(n=>pill('scene:'+n,n)).join('')}</div>
  ${d?resume(d):`<div class="recent suggested">${cardMini(designs[2])}<div><b>许个愿吧</b><small>推荐模板 · 生日贺卡</small></div>${pill('preview:2','试试看 '+icon('ChevronRight',14))}</div>`}
  </section></div>`
}
function create(){
  return `<div class="creategrid"><section class="top">
    ${head('创作中心',pill('drafts','我的草稿 '+icon('ChevronRight',15),'white'))}
    ${btn('start:0',disc()+fan()+tileInfo('纪念短片','1–3 张照片 · 12 秒','选择照片'),'tile lilac createfilm')}
  </section><section class="bottom notch">
    ${btn('go:occasions','<span class="print">'+pic(4)+'</span>'+mail()+tileInfo('电子贺卡','选张卡片，寄出心意','挑选用途'),'tile pink createcard')}
  </section>
    ${btn('chatstart',yi(5)+'<span><b>聊回忆</b><small>先记下一句话，再配上照片</small></span>'+icon('ArrowUpRight',20),'chatStart')}
  </div>`
}
export const featured=[0,1,2,1029,3,1040,1017,6,1038,5,1002].map(templateById)
const curated=()=>s.page==='templates'&&s.filter==='推荐'&&s.format==='全部'&&!s.query.trim()
const cardMini=t=>'<span class="printThumb" aria-hidden="true" style="'+thumbnail(t)+'"></span>'
const coverImage=t=>t.kind==='film'?pic(t.pic):'<span class="printCover" style="'+thumbnail(t)+'"></span>'
function lookbook(){
  const t=featured[s.feature]
  const pages=featured.map((item,i)=>`<span class="still" aria-hidden="${i!==s.feature}">${coverImage(item)}
    <span class="bookCaption"><b>${item.name}</b><small>${specs(item)}</small></span></span>`).join('')
  return `<div class="bookDeck" role="region" aria-label="精选模板" aria-roledescription="轮播">
    ${pages}${btn('cover','','bookCover','预览'+t.name)}
    ${btn('coverFav',icon('Heart',20),'bookHeart','收藏'+t.name,'aria-pressed="'+prefs.favs.includes(t.id)+'"')}
    ${ib('nextCover','ChevronRight','下一张模板','bookNext',16)}
  </div>`
}
function libraryHead(){
  return `<header class="mainhead bookHead">
    <h1><span class="tagGlass" aria-hidden="true"></span>${titleArt('模板库')}</h1>
    ${pill('go:favorites',icon('Heart',16)+'我的收藏')}
    <span class="binding" aria-hidden="true">
      <svg class="ringBack" viewBox="0 0 32 60" preserveAspectRatio="none">
        <defs>
          <linearGradient id="wireBack" gradientUnits="userSpaceOnUse" x2="0" y1="18" y2="49">
            <stop stop-color="#545478"/><stop offset=".48" stop-color="#a4c5cd"/>
            <stop offset=".66" stop-color="#edfff7"/><stop offset=".94" stop-color="#98aac3"/>
          </linearGradient>
        </defs>
        <path d="M5.5 18C1 28 2 49 13 58" stroke="url(#wireBack)" stroke-width="2.6"/>
      </svg>
      <svg class="ringFace" viewBox="0 0 32 60" preserveAspectRatio="none">
        <defs>
          <linearGradient id="wire" gradientUnits="userSpaceOnUse" x2="0" y2="60">
            <stop stop-color="#747597"/><stop offset=".045" stop-color="#fff0cf"/>
            <stop offset=".17" stop-color="#d9fcf4"/><stop offset=".35" stop-color="#8fa5c0"/>
            <stop offset=".48" stop-color="#fefaff"/><stop offset=".7" stop-color="#ace1df"/>
            <stop offset=".85" stop-color="#e2fff4"/><stop offset=".965" stop-color="#848aae"/>
            <stop offset="1" stop-color="#d0dded"/>
          </linearGradient>
          <linearGradient id="recess" gradientUnits="userSpaceOnUse" x1="10" x2="17" y2="0">
            <stop stop-color="black"/><stop offset="1" stop-color="white"/>
          </linearGradient>
          <mask id="holes" maskUnits="userSpaceOnUse" x="0" y="-4" width="36" height="68">
            <rect y="-4" width="36" height="68" fill="url(#recess)"/>
          </mask>
          <path id="arc" d="M11 4C14 -.8 19 -1.4 23.1 5.4C32.6 21 32 50.5 21 58.6C17.8 61 14 60.3 11 56"/>
        </defs>
        <g mask="url(#holes)">
          <use href="#arc" stroke="#3a345b" stroke-opacity=".52" stroke-width="3.65" transform="translate(.45 .65)"/>
          <use href="#arc" stroke="url(#wire)" stroke-width="3.05"/>
          <use href="#arc" stroke="#fff" stroke-opacity=".72" stroke-width=".85" transform="translate(-.68 -.65)"/>
        </g>
      </svg>
    </span>
  </header>`
}
function templates(){
  const catalog=s.page==='templates'
  const available=catalog||(s.page==='favorites'?prefs.favs:prefs.history).some(templateById)
  const search=`<div class="search">${icon('Search',19)}<input type="search" id="search" placeholder="搜索模板或风格" aria-label="搜索模板或风格" value="${esc(s.query)}">${btn('formats',icon('SlidersHorizontal',18)+'筛选','flat','筛选形式','aria-haspopup="dialog"')}</div>`
  const controls=`${available?search:''}<div id="results">${results()}</div>`
  if(!catalog){
    const paused=s.page==='history'&&available&&!prefs.record?btn('settings','浏览记录已关闭'+icon('ChevronRight',16),'pausedHistory','浏览记录已关闭，去设置开启'):''
    return `<section class="wrap library">${header(s.page==='favorites'?'我的收藏':'浏览记录')}${paused}${controls}</section>`
  }
  return `<section class="wrap library ${curated()?'':'browsing'}">
    <div class="bookScene"><div class="albumInner">${libraryHead()}${lookbook()}</div></div>
    <div class="shelf">${controls}</div>
  </section>`
}
function templateRow(t){
  const desc=(cardType(t)==='婚礼请柬'?'':t.scene+' · ')+specs(t)
  const label=t.kind==='film'?t.scene+'短片 · 12 秒':(cardType(t)==='婚礼请柬'?'婚礼请柬':t.scene+'贺卡')+' · '+cardCount(t)
  const preview=btn('preview:'+t.id,`<span class="miniPrint">${t.kind==='card'?cardMini(t):pic(t.pic)}</span><span><b>${t.name}</b><small>${label}</small></span>`,'rowPreview','预览'+t.name+'，'+desc)
  return `<article class="tpl libraryRow">${preview}${heart(t)}${btn('start:'+t.id,'使用','quickUse','使用'+t.name)}</article>`
}
export function results(){
  const saved=s.page==='history'?prefs.history:s.page==='favorites'?prefs.favs:null
  const list=saved?saved.map(templateById).filter(Boolean):curated()?recommended:library
  const filtered=list.filter(t=>matches(t,s))
  if(!list.length){
    if(s.page==='favorites')return empty('还没有收藏','点一下模板旁的爱心，就能在这里找到它。','go:templates','逛逛模板库')
    if(!prefs.record)return empty('浏览记录已关闭','在创作设置里打开「记录浏览历史」。','settings','去开启记录')
    return empty('还没有浏览记录','预览过的模板会按时间保存在这里。','go:templates','逛逛模板库')
  }
  const searching=Boolean(s.query.trim()),format=s.format!=='全部'
  const canRecommend=!saved&&!searching&&!format
  const selected=!canRecommend&&s.filter==='推荐'?'全部':s.filter
  const filters=[...(canRecommend?['推荐']:[]),'全部','贺卡','短片',...scenes,'表白']
  const chips=`<div class="chips scroll" role="group" aria-label="模板分类">${filters.map(n=>pill('filter:'+n,n,n===selected?'solid':'')).join('')}</div>`
  const active=format?btn('format:全部',kinds[s.format]+icon('X',14),'pill','移除'+kinds[s.format]+'筛选'):''
  const limited=format||!['推荐','全部'].includes(selected)
  const total=`<span role="status">${searching?'找到':'共'} ${filtered.length} 款模板</span>`
  const canReset=searching||limited||(!saved&&selected==='全部')
  const clear=canReset&&(filtered.length||limited&&searching)?btn('reset',saved?'清除筛选':'返回推荐','resetList'):''
  const summary=curated()?'':`<div class="resultCount">${active}${total}${clear}</div>`
  if(!filtered.length){
    const hint=limited?'换个分类，或清除筛选后再试。':saved?'试试其他关键词，或回到模板库看看。':'试试「生日」或「无需照片」。'
    return chips+summary+(limited&&searching
      ?empty('当前分类没有匹配的模板','保留关键词，换个分类再找找。','filter:全部','仅按关键词搜索')
      :empty('没有匹配的模板',hint,'reset','清除筛选'))
  }
  return chips+summary+`<div class="libraryRows${curated()?' classics':''}">${filtered.map(templateRow).join('')}</div>`
}
function preview(t,p){
  const list=previewGroup(t),card=t.kind==='card'
  const j=list.indexOf(t)
  const print=n=>{
    const idx=(j+n+list.length)%list.length,d=list[idx]
    if(card)return '<button type="button" class="print cardPrint'+(n===0?' front':'')+'" data-offset="'+n+'" '+
      (n===0?'data-act="demo"':'inert')+' aria-label="放大查看'+d.name+'">'+cardMini(d)+'</button>'
    const image=p?.photos.length?photo(p):pic(d.pic)
    return `<button type="button" class="print ${d.style}${n===0?' front':''}" data-offset="${n}"
      ${n===0?'data-act="demo"':'inert'} aria-label="动态预览">
      ${image}
      <span class="printLabel"><span><span class="edition">No. 0${idx+1}</span><i>${d.en}</i></span>
        <span class="listen" aria-hidden="true"><span class="vinyl"></span>${icon('Play',18)}</span>
      </span>
    </button>`
  }
  return `<section class="wrap">${header('模板预览',heart(t))}
    <div class="preview"><h2 aria-live="polite">${t.name}</h2><p class="specs">${card?cardType(t)+'　 /　 <span>'+cardCount(t)+'</span>':'12 秒　 /　 静音　 /　 <span>1–3 张照片</span>'}</p>
    <div class="deck${card?' cardDeck':''}" id="deck" role="group" aria-label="左右滑动切换模板" data-turn="${j}">
    ${list.map((_,i)=>print(i-Math.floor(list.length/2))).join('')}
    ${[-1,1].map(n=>btn('slide:'+n,icon(n===1?'ChevronRight':'ChevronLeft',18),'deckSide '+(n===1?'right':'left'),n===1?'下一个模板':'上一个模板')).join('')}
    </div><div class="dots">${list.map(d=>btn('choose:'+d.id,'',d.id===t.id?'current':'',d.name,d.id===t.id?'aria-current="true"':'')).join('')}</div>
    <p>左右滑动换模板，${card?'点击卡面放大':'点击画面预览'}</p></div>
    ${foot(btn(p?'apply':'use',p?'换成这个模板':card?(cardType(t)==='婚礼请柬'?'用这款做请柬':'用这款做贺卡'):'用这款做短片','primary rose'))}</section>`
}
export function field(k,label,val,max,placeholder='',area=false){
  const attr=`aria-label="${esc(label||placeholder)}" data-input="${k}" maxlength="${max}" placeholder="${esc(placeholder)}"`
  return `<label class="field"><b>${label}</b>${area?`<textarea ${attr}>${esc(val)}</textarea><small data-count="${k}">${val.length} / ${max}</small>`:`<input ${attr} value="${esc(val)}">`}</label>`
}
const save=()=>btn('save','存草稿')
function photos(p){
  const film=p.kind==='film',n=p.photos.length,max=film?3:1
  const opening=film&&!p.returnBoard&&p.turn===0&&p.answers[0]?.draft?.trim()
  const hint=n>1?'点箭头调整顺序，点照片替换':n&&film?'一张就够，三幕可以用同一张照片':'JPG / PNG / WebP · 每张不超过 15 MB'
  const add=btn('pick','<span class="addPrint">'+icon('ImagePlus',25)+'</span><small>再加照片</small>','addSlot')
  const first=btn('pick',yi(2)+'<span><b>'+ (film?'一张照片就能开场':'选一张喜欢的照片')+'</b><small>'+(film?'选 1 至 3 张，做成三幕短片':'再加一句祝福，送给对方')+'</small></span>'+icon('Plus',22),'firstPhoto','添加照片')
  return `<section class="wrap">${header('选择照片',save())}
    <div class="split">
    <div class="tray dark ${p.fit}"><div class="line"><h2 aria-live="polite">${n?'已选 '+n+' / '+max+' 张':kinds[p.kind]}</h2>${btn('switch',designs[p.template].name+icon('ChevronRight',16),'','更换模板，当前为'+designs[p.template].name)}</div>
    ${!n?first:`<div class="slots">${p.photos.map((_,i)=>`<div class="slot" data-index="${i}" draggable="true">
    ${btn('pick:'+i,photo(p,i)+`<small>0${i+1} · 替换</small>`,'print','替换照片 '+(i+1))}
    ${ib('delphoto:'+i,'X','移除照片 '+(i+1),'removePhoto',16)}
    ${n>1?`<div>${i>0?ib('left:'+i,'ChevronLeft','前移照片 '+(i+1),'',20):''}${i<n-1?ib('right:'+i,'ChevronRight','后移照片 '+(i+1),'',20):''}</div>`:''}</div>`).join('')}${n<max?add:''}</div>`}
    <small>${hint}</small></div>
    <div class="settings">
    ${opening?`<div class="firstSentence"><b>第一幕</b><small>下一步可修改</small><p>${esc(opening)}</p></div>`:''}
    <div class="giftPanel"><div class="line detail"><h3>${icon('Gift',18)}送给谁</h3>${btn('relationship',(esc(p.relation)||'选择关系（可选）')+icon('ChevronRight',16))}</div>
    <div class="pair">${field('to','称呼',p.to,12,'对方（可选）')}${field('from','署名',p.from,12,'自己（可选）')}</div>
    ${fitChoice(p)}</div>
    </div></div>
    ${foot(btn('next',!n?'从相册选择照片':(film?p.returnBoard?'返回分镜':'跟小忆聊聊':'写祝福')+icon('ArrowRight',19),'primary'))}</section>`
}
function fitChoice(p){
  return `<div class="line fitChoice"><b>${icon('Frame',17)}照片显示</b><div class="chips">${['cover','contain'].map((f,i)=>pill('fit:'+f,i?'显示完整':'铺满画面',p.fit===f?'solid':'')).join('')}</div></div>`
}
export const phrases=[['这一刻，我想留得久一点。','还好，身边是你。','那天真的很开心。'],['我记得当时的笑声。','谢谢你一直在我身边。','好想再回到那一天。'],['愿我们常常见面。','下次再一起去吧。','把这份回忆送给你。']]

const reply=html=>`<div class="reply"><span class="yiAvatar">${yi(1)}</span><p>${html}</p></div>`
const orbit=`<svg class="orbit" viewBox="0 0 360 210" aria-hidden="true" preserveAspectRatio="none">
  <path d="M-30 178 C-22 118 86 53 170 42 C223 35 258 60 237 72 C216 85 214 37 285 26 Q358 18 386 78" stroke="white" stroke-width="1.8" stroke-dasharray="3 7"/>
  <path d="M34 95q2 11 11 12-9 1-11 12-2-11-11-12 9-1 11-12M318 26q2 8 8 9-6 1-8 9-2-8-8-9 6-1 8-9" stroke="none" fill="white"/>
</svg>`
const rim=`<svg aria-hidden="true" class="rim" viewBox="0 0 360 36" preserveAspectRatio="none">
  <path d="M1 36V31Q1 1 33 1H55C76 1 81 14 101 14S129 1 150 1H327Q359 1 359 31V36" stroke="#ffffffed" stroke-width="1.6" fill="currentColor" vector-effect="non-scaling-stroke"/>
</svg>`
const hello=`<svg aria-hidden="true" viewBox="0 0 60 50" class="hello"><path d="M14 12C17 19 9 35 7 37M30 8C30 18 18 43 25 41Q29 40 34 32M3 29C11 22 28 26 36 20M40 24Q32 41 45 33M44 15L43 16M56 10L50 26M48 34L47 35" stroke-width="4"/></svg>`
function memoryStage(p,i,stuck){
  const pose=stuck?2:[5,1,6][i]
  return `<div class="memory ${p.fit} pose${pose}">
    ${orbit}<span class="sceneNumber" aria-hidden="true">0${i+1}</span>
    ${btn('enlarge',photo(p,i%p.photos.length)+`<span class="paperSign">OurStory ${icon('Heart',13)}</span><span class="lens">${icon('Search',15)}</span>`,'print','放大第 '+(i+1)+' 幕的照片')}
    <div class="host">${yi(pose)}${pose===5?hello:''}<i class="glint"></i></div>
  </div>`
}
const tileAction=(act,style,text)=>btn(act,`<span class="token ${style}" aria-hidden="true"><i></i></span><span>${text}</span>`,'memoryAction '+style)
function chat(p){
  const i=p.turn,a=p.answers[i]||{},draft=a.draft??a.value??''
  return `<section class="wrap">${header('和小忆聊回忆',btn('end','结束对话'))}
  <div class="split">
    ${memoryStage(p,i,a.stuck)}
    <div class="conversation">
      <section class="storyTile">
        ${rim}
        <div class="sceneRow" aria-live="polite">
          <div><b>第 ${i+1} 幕</b><span> / 共 3 幕</span></div>
          <div class="sceneSteps" aria-hidden="true">${[0,1,2].map(n=>`<i class="${n===i?'now':n<i?'done':''}"></i>`).join('')}</div>
        </div>
        <div class="bubbles" tabindex="0" role="log" aria-label="和小忆的对话">
          ${Array.from(p.answers.slice(0,i)).map((a,j)=>`${reply(esc(a?.prompt||question(p,j)))}<div class="mine">${btn('turn:'+j,esc(a?.value||'这句先跳过')+' '+icon('Pencil',14))}</div>`).join('')}
          ${reply(`<b>${esc(question(p,i,a.alt))}</b>`)}
          ${a.stuck?`${reply('不着急，我们可以先看看照片。')}<div class="chips">${pill('alt','换个问题') }${pill('look','先看看照片')}</div>`:''}
        </div>
        <div class="memoryActions">
          ${tileAction('phrases','notes','选一句')}
          ${tileAction('stuck','thought','想不起来了')}
          ${tileAction('skip','nextScene','跳过')}
        </div>
      </section>
      <div class="chattools">
        <div class="line">${btn('save',icon('Pencil',14)+' 存草稿','draftChat')}<small id="answer-count" data-count="answer">${draft.length} / 36</small></div>
        <div class="composer"><textarea data-input="answer" rows="2" maxlength="36" aria-label="自己说" aria-describedby="answer-count" placeholder="写一句，放进这幕短片…">${esc(draft)}</textarea>${ib('send','ArrowUp','发送','circle rose')}</div>
      </div>
    </div>
  </div></section>`
}
function summary(p){
  const scenes=captions(p),active=scenes.filter(c=>c.text).length
  return `<section class="wrap">${header('选择字幕',btn('turn:0','再聊聊'))}
    <div class="storyIntro">${orbit}<h2>想留下哪几句话？</h2><p class="countInfo" role="status">已选 ${active} / 3 句 · 未选只放照片</p>${yi(3)}</div>
    <div class="list">${scenes.map(({i,photo:n})=>{
      const a=p.answers[i],custom=p.edits[i]?.text,shown=custom??(a?.keep?a.value:''),selected=!!shown&&!p.edits[i]?.hidden
      const status=selected?(custom!=null?'已修改':'已选'):'已留白'
      const mark='<span class="captionPrint" aria-hidden="true">'+photo(p,n)+'<span class="choiceMark">'+(selected?icon('Check',16):'')+'</span></span>'
      const label='<span><b>第 '+(p.order.indexOf(i)+1)+' 幕</b><small>'+status+'</small><span class="sentence">'+esc(shown||a?.value||'点右侧的笔，补一句话')+'</span></span>'
      return `<div class="panel summary">${a?.value||custom?btn('keep:'+i,mark+label,'captionChoice','','aria-pressed="'+selected+'"'):'<div class="captionChoice"><span class="captionPrint" aria-hidden="true">'+photo(p,n)+'</span>'+label+'</div>'}
      ${ib('turn:'+i,'Pencil','修改第 '+(p.order.indexOf(i)+1)+' 幕的回答')}</div>`
    }).join('')}</div>
    ${foot(btn('board','查看分镜'+icon('ArrowRight',19),'primary'))}</section>`
}
function storyboard(p){
  return `<section class="wrap">${header('确认分镜',save())}
    <div class="storyIntro"><div class="line"><h2>三幕，共 12 秒</h2>${pill('switch',designs[p.template].name+icon('ChevronRight',15))}</div>
    <p>点照片替换，点文字改字幕。</p></div>
    <div class="list shots ${p.fit}">${captions(p).map(({i,text,photo:n},j)=>`<article class="panel shot">
    ${btn('assign:'+i,photo(p,n),'thumb','第 '+(j+1)+' 幕换照片')}
    ${btn('edit:'+i,`<b>第 ${j+1} 幕 · 00:0${4*j} ${icon('Pencil',14)}</b><p class="${text?'':'isBlank'}">${esc(text||'留白 · 点击添加字幕')}</p>`,'copy')}
    <div>${j?ib('up:'+j,'ChevronUp','上移第 '+(j+1)+' 幕'):''}${j<2?ib('down:'+j,'ChevronDown','下移第 '+(j+1)+' 幕'):''}</div></article>`).join('')}</div>
    <div class="chips storyActions">${pill('rephoto',icon('Images',17)+'换照片') }${pill('review',icon('MessageCircleHeart',17)+'修改回答') }${pill('demo',icon('Play',17)+'预览分镜')}</div>
    ${foot(btn('generate','生成短片','primary'))}</section>`
}
function generating(p){
  return `<section class="wrap">${header('正在生成',btn('cancel','停止'),'cancel')}
  <div class="progress">${fan([0,1%p.photos.length,2%p.photos.length],p)}${yi(3)}
  <h2>正在合成短片</h2><p id="percent">准备照片中</p>
  <progress aria-label="短片生成进度" max="1" value="0"></progress>
  <p class="panel">请保持页面打开。停止后可以从分镜继续。</p></div>
  ${foot(btn('cancel','停止并返回分镜','primary muted'))}</section>`
}
function card(p){
  return `<section class="wrap">${header('编辑贺卡',save())}<div class="split">
  <div class="classic-paper">${board('<canvas id="card" width="1080" height="1350" aria-label="拖动照片、双指缩放"></canvas>',p.template===5?4:0)}</div>
  <div class="settings"><div class="line"><h3>祝福语</h3>${btn('postArrange',icon('Frame',16)+'<span data-focus-status>调整位置</span>','pill')}${btn('blessing','换一句','accent')}</div>
  ${field('text','祝福语',p.text,80,'想对 TA 说些什么？',true)}
  ${fontChoices(p)}
  <div class="chips storyActions">${pill('rephoto',icon('Images',17)+'换照片') }${pill('switch',icon('LayoutGrid',17)+'换模板') }${pill('names',icon('PenLine',17)+'加署名')}</div>
  <p class="accent" id="warning" role="alert"></p>
  </div></div>${foot(btn('finishcard','生成并预览贺卡','primary'))}</section>`
}
function finished(p){
  const film=p.kind==='film'
  return `<section class="wrap">${header(film?'预览短片':'预览贺卡',btn('go:works','我的作品'),'go:works')}
  <div class="split">
  ${film?`<video aria-label="${esc(p.name)}，12 秒静音短片" controls playsinline preload="auto" src="${source(p.output)}"></video>`:`<img class="cardResult" src="${source(p.output)}" alt="${esc([p.to,p.text,p.from].filter(Boolean).join('，'))}">`}
  <div class="settings final"><h2>${esc(p.name)}</h2><p>${details(p)}</p>
  ${film?`<div class="chips">${pill('playback','播放 / 暂停') }${pill('replay','重播')}</div>`:''}
  <div class="chips storyActions">${pill('again',icon('PencilLine',16)+'重新编辑') }${pill('rename:'+p.id,icon('PenLine',16)+'改名') }${pill('share:'+p.id,icon('Share2',16)+'分享')}</div>
  ${btn('savework',s.unsaved.has(p.id)?'重试保存到本机':'已保存在本机 · 查看作品','primary white')}</div>
  </div>${foot(btn('download:'+p.id,icon('Download',19)+' 下载'+(film?'短片':'高清 PNG'),'primary rose'))}</section>`
}
export function details(x){
  const size=(x.output||x.proof)&&Number.isInteger(x.printWidth)&&Number.isInteger(x.printHeight)
    ?x.printWidth+' × '+x.printHeight:'960 × 1200'
  return (x.post!=null?'贺卡 · '+size:x.kind==='card'?'贺卡 · 1080 × 1350':'短片 · 12 秒')+(x.output?' · '+x.output.type.split('/')[1].toUpperCase():' · 草稿')
}
function works(){
 const list=s.items.filter(x=>s.work==='全部'||(x.output?'已完成':'草稿')===s.work)
 return `<section class="wrap">${head('我的作品',pill('local','本机保存'))}
  ${s.items.length?`<div class="chips">${['全部','草稿','已完成'].map((n,i)=>pill('work:'+n,n+' '+[s.items.length,drafts().length,s.items.length-drafts().length][i],n===s.work?'solid':'')).join('')}</div>`:''}
  ${list.length?`<div class="workFolders">${['草稿','已完成'].map((n,i)=>{
    const group=list.filter(x=>Boolean(x.output)===Boolean(i))
    return group.length?`<section class="workFolder" aria-labelledby="folder-${i}"><div class="line sectionTitle"><h3 id="folder-${i}">${i?'已完成':'最近编辑'}</h3><small>${i?'预览或保存':'草稿仅保存在当前浏览器'}</small></div>
    <div class="projectList">${group.map((x,j)=>`<article class="project ${i?j%2?'light':'dark':'lilac'}">
    ${btn('open:'+x.id,pocket(x.kind==='film'?'film':'letter',x)+`<span><b>${esc(x.name)}</b><small>${i?details(x).replace(/ · [A-Z0-9]+$/,''):progressText(x)} · ${changed(x)}</small><strong>${i?'预览作品':'继续创作'}　↗</strong></span>`,'open') }
    ${ib('more:'+x.id,'Ellipsis',x.name+'，更多操作','circle')}</article>`).join('')}</div></section>`:''
  }).join('')}</div>`:empty(s.work==='草稿'?'还没有草稿':s.work==='已完成'?'还没有完成的作品':'这里还没有作品',s.items.length?'还有其他作品可以看看。':'做一张贺卡，或留下一段短片。',s.items.length?'work:全部':'go:create',s.items.length?'查看全部作品':'去创作')}
 </section>`
}
export const row=(a,label,val='')=>btn(a,`<b>${label}</b><span>${esc(val)}${icon('ChevronRight',17)}</span>`,'row')
function me(){
  const pending=drafts(),count=s.items.length-pending.length
  const shortcut=(action,symbol,title)=>btn(action,icon(symbol,26)+'<span>'+title+'</span>','accountTool')
  const toolPocket=(action,kind,title)=>btn(action,pocket(kind)+'<span>'+title+'</span>','accountTool')
  const metric=(action,total,label)=>btn(action,'<b>'+total+'</b><span>'+label+'</span>','metric')
  const group=(name,tools)=>`<section class="toolGroup"><h2>${name}</h2><div class="toolGrid">${tools.join('')}</div></section>`
  const latest=pending[0]
  const banner=latest
    ?btn('open:'+latest.id,draftCover(latest)+'<span><b>'+esc(latest.name)+'</b><small>最近草稿 · '+progressText(latest)+'</small></span><strong>继续创作</strong>','accountBanner')
    :btn('go:create',icon('Gift',28)+'<span><b>把回忆做成礼物</b><small>从一张照片开始</small></span><strong>去创作</strong>','accountBanner')
  return `<div class="megrid account">
    <section class="top">
      ${head('我的',ib('tips','Mail','小忆的来信','inbox'))}
      <div class="accountCard">
        ${btn('profile',avatar()+'<span class="accountName"><b>'+esc(prefs.name||'故事收藏家')+'</b><small>编辑个人资料 '+icon('ChevronRight',14)+'</small></span>','profile identity','编辑个人资料')}
        <span class="accountYi" aria-hidden="true">${yi(6)}</span>
        <div class="stats">
          ${metric('completed',count,'已完成')}${metric('drafts',pending.length,'草稿箱')}
          ${metric('go:favorites',prefs.favs.filter(templateById).length,'我的收藏')}${metric('go:history',prefs.history.filter(templateById).length,'浏览记录')}
        </div>
        ${banner}
      </div>
    </section>
    <section class="bottom">
      ${group('创作中心',[toolPocket('start:0','film','做短片'),toolPocket('go:occasions','letter','写贺卡'),toolPocket('chatstart','talk','聊回忆'),toolPocket('go:templates','album','找模板')])}
      ${group('常用功能',[shortcut('go:works','FolderHeart','我的作品'),shortcut('settings','Settings','创作设置'),shortcut('local','ShieldCheck','照片隐私'),shortcut('help','CircleHelp','帮助反馈')])}
    </section>
  </div>`
}
export function view(p,t){
  const pages={home,templates,favorites:templates,history:templates,preview:()=>preview(t,p),create,photos,chat,summary,board:storyboard,generating,card,finished,works,me}
  return pages[s.page](p)
}
