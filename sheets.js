import {btn,ib,icon,esc,photo,phrases} from './views.js'

const mascot=n=>`<img class="sheetYi" src="assets/yi${n}.png" alt="">`
const orbit=`<svg class="paperOrbit" viewBox="0 0 350 148" preserveAspectRatio="none" aria-hidden="true">
  <path d="M-9 137C50 82 190 126 217 71S191 50 206 68Q230 99 362 2" stroke="#fff" stroke-width="1.6" stroke-dasharray="2 6"/>
  <path fill="#fff" stroke="none" d="M173 27Q174 36 181 36Q174 37 173 46Q171 37 165 36Q171 36 173 27M321 83Q322 97 333 97Q322 98 321 111Q319 98 309 97Q319 96 321 83"/>
</svg>`
const badge=iconName=>`<span class="objectBadge">${icon(iconName,37)}</span>`
const art={
  recipient:mascot(6),lines:mascot(5),failure:mascot(4),
  confirm:mascot(2),replace:badge('RefreshCw'),clear:badge('History'),
  format:badge('SlidersHorizontal'),tools:badge('Settings'),identity:mascot(1),
  post:mascot(6),rename:badge('PencilLine'),privacy:badge('ShieldCheck'),
  guide:mascot(1),share:badge('Send'),assign:badge('Images'),edit:badge('PencilLine')
}
export function snapshot(p,n=0){
  return p.photos[n]?`<span class="sheetPhoto">${photo(p,n)}</span>`:''
}
export const goodbye=(p,n)=>snapshot(p,n)+mascot(4)
export const threePrints=p=>p.photos.slice(0,3).map((_,n)=>snapshot(p,n)).join('')
const centered=new Set(['remove','clear','confirm','finish','failure','replace'])
// Clip the stationery alone. Photos, the mascot and controls live outside
// this path, so they can project past the cut edge without being clipped.
const profiles={
  tab:'M0 33 Q0 1 32 1 H136 C175 1 169 46 208 46 H320 Q350 46 350 78 V160 H0Z',
  wave:'M0 54 Q0 23 32 21 C117 16 168 40 240 16 S350 -2 350 53 V160 H0Z',
  ticket:'M0 91 Q0 65 29 72 C127 98 224 16 321 54 Q350 65 350 93 V160 H0Z',
  album:'M0 36 Q0 4 34 7 L319 36 Q350 39 350 68 V160 H0Z'
}
function cutEdge(shape){
  return `<svg width="0" height="0" aria-hidden="true" style="position:absolute">
    <defs><clipPath id="sheet-cut" clipPathUnits="objectBoundingBox">
      <path transform="scale(${1/350} ${1/160})" d="${profiles[shape]}"/>
    </clipPath></defs></svg>`
}
const twinkle=`<svg class="glints" viewBox="0 0 58 50" aria-hidden="true">
  <path fill="#ffd5e9" stroke="#fff" stroke-width="2" d="M24 4Q25 21 39 23Q25 26 23 42Q20 26 6 23Q20 20 24 4Z"/>
  <path fill="#e1d6ff" d="M45 0Q46 9 54 10Q46 12 45 21Q44 12 36 10Q44 9 45 0Z"/>
</svg>`
export function sheetMarkup(title,html,kind,illustration){
  const close=ib('close','X','关闭','circle dismiss',18)
  const heading=`<h2 id="dialog-title">${esc(title)}</h2>`
  if(kind==='player')return `<div class="line">${heading}${close}</div>${html}`
  if(kind==='viewer'||kind==='postArrange'||kind==='direct'||kind==='stickers')return `<div class="line">${heading}${close}</div>${html}`
  const visual=illustration||art[kind]||''
  const picture=visual?`<div class="sheetScene" aria-hidden="true">${orbit}${twinkle}${visual}</div>`:''
  const special=kind==='recipient'||kind==='lines'
  const heroTitle=kind==='recipient'?'<span>这份礼物</span><strong>送给谁？</strong>':
    '<strong>选一句</strong><span>再改成你的话</span>'
  const caption=special?`<h2 id="dialog-title" aria-label="${esc(title)}">${heroTitle}</h2>`:heading
  const center=centered.has(kind)
  const shape=center?'ticket':kind==='recipient'||kind==='format'?'tab':
    ['edit','work','assign','letterSheet'].includes(kind)?'album':'wave'
  return `<div class="paperCut ${shape}Cut">${cutEdge(shape)}
    <header class="paperHead">${picture}${center?'':caption}${close}</header>
    <div class="paperBody">${center?caption:''}${html}</div></div>`
}

const people=[['朋友','MessageCircleHeart'],['家人','House'],['伴侣','Heart'],['同学','GraduationCap'],['老师','BookOpen'],['自己','Star'],['不指定','']]
export function recipientGrid(selected){
  return '<div class="recipients">'+people.map(([name,glyph])=>{
    const active=(selected||'不指定')===name
    const drawing=glyph?`<span class="relIcon" aria-hidden="true">${icon(glyph,27)}</span>`:''
    return btn('relation:'+name,drawing+'<b>'+name+'</b>'+(active?icon('Check',15):''),'recipientChoice',name,'aria-pressed="'+active+'"')
  }).join('')+'</div>'
}
export function notes(turn){
  return '<div class="noteStack">'+phrases[turn].map((line,n)=>
    btn('phrase:'+n,`<span aria-hidden="true">“</span><b>${esc(line)}</b>${icon('ArrowUpRight',17)}`,'noteLine',line)
  ).join('')+'</div>'
}
export function choiceRow(key,label,active){
  const glyph={'format:全部':'LayoutGrid','format:film':'Clapperboard','format:card':'Mail'}
  return btn(key,icon(glyph[key],21)+'<b>'+esc(label)+'</b><span>'+icon('Check',19)+'</span>','row choiceRow','','aria-pressed="'+active+'"')
}
const glyphs={default:'Frame',record:'History',clear:'Trash2',open:'FolderHeart',change:'PencilLine',download:'Download',share:'Share2',rename:'PenLine',clone:'Copy',delete:'Trash2'}
export function toolRow(key,label,value=''){
  return btn(key,icon(glyphs[key.split(':')[0]],20)+'<b>'+esc(label)+'</b><span>'+esc(value)+icon('ChevronRight',16)+'</span>','row')
}
