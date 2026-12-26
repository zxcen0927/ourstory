import {stickers,stickerLimit,paintStickerThumb,vintage,loadCutouts} from './post-stickers.js'
import {postFonts} from './post-fonts.js'

// Keep hit areas, outlines and resizing controls out of the exported canvas.
export function fontChoices(p){
  return '<div class="post-fonts" role="group" aria-label="艺术字体">'+postFonts.map((f,i)=>
    `<button type="button" data-act="postFont:${i}" class="post-font" aria-pressed="${(p.font??2)===i}"><span style="font-family:'${f.family}';font-weight:${f.weight}">${f.name}</span></button>`).join('')+'</div>'
}

const thumb=id=>`<canvas data-motif="${id}" width="144" height="144" aria-hidden="true"></canvas>`
function drawThumbs(root){
  const draw=c=>{if(c.isConnected)paintStickerThumb(c,+c.dataset.motif)}
  for(const c of root.querySelectorAll('[data-motif]')){
    if(+c.dataset.motif<vintage)draw(c)
    else loadCutouts().then(()=>draw(c)).catch(()=>{c.hidden=true})
  }
}
export function board(canvas,group){
  const picks=[[16,26,27],[17,22,13],[18,16,25],[17,30,23],[21,24,22],[22,23,9],[16,19,21]][group]
  return `<div class="paper-stage">
    <div class="print-surface">${canvas}<div class="cutouts"></div></div>
    <aside class="sticker-rail" aria-label="手账贴纸">
      <button type="button" data-act="postStickers" aria-label="全部贴纸"><svg aria-hidden="true" width="21" height="21"><use href="#Sparkles"/></svg>贴纸</button>
      ${picks.map(id=>`<button type="button" data-act="postPaste:${id}" aria-label="贴上${stickers[id]}">${thumb(id)}</button>`).join('')}
    </aside>
  </div>
  <div class="sticker-tools" hidden>
    <button type="button" data-change="shrink" aria-label="缩小贴纸">－</button>
    <button type="button" data-change="grow" aria-label="放大贴纸">＋</button>
    <button type="button" data-change="rotate">旋转</button>
    <button type="button" data-change="remove">删除</button>
    <button type="button" data-change="done">完成</button>
  </div>`
}

export function showStickers(sheet){
  function select(group){
    const root=document.getElementById('modal')
    root.querySelectorAll('.sticker-tabs button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===group)))
    root.querySelector('.sticker-book').innerHTML=stickers.map((name,id)=>
      (id<vintage)===Boolean(group)?`<button type="button" data-act="postPaste:${id}">${thumb(id)}${name}</button>`:'').join('')
    drawThumbs(root)
  }
  sheet('手账贴纸',`<div class="sticker-tabs"><button type="button" data-act="romantic">复古剪贴</button><button type="button" data-act="doodle">手绘日常</button></div>
    <div class="sticker-book"></div><p>点选贴纸，再拖到卡面上喜欢的位置。</p>`,
    {romantic:()=>select(0),doodle:()=>select(1)},'stickers')
  select(0)
}

const clamp=(n,a,b)=>Math.round(Math.max(a,Math.min(b,n)))
function place(s,x,y){
  const pad=s[3]*.42
  s[1]=clamp(x,pad,560-pad)
  s[2]=clamp(y,pad,700-pad)
}
export function mountStickers({canvas,project:p,redraw},save){
  const stage=canvas.closest('.paper-stage')
  if(!stage)return
  drawThumbs(stage)
  const layer=stage.querySelector('.cutouts'),tools=stage.nextElementSibling
  const list=p.stickers??=[]
  let selection=null
  const commit=()=>{redraw();save(p)}
  function update(){
    tools.hidden=!selection
    tools.querySelector('[data-change=shrink]').disabled=selection?.[3]<=55
    tools.querySelector('[data-change=grow]').disabled=selection?.[3]>=195
    if(!selection)return
    const node=layer.children[list.indexOf(selection)]
    const [,x,y,size,angle]=selection
    node.style.cssText='left:'+x/5.6+'%;top:'+y/7+'%;width:'+size/5.6+'%;transform:translate(-50%,-50%) rotate('+angle+'deg)'
  }
  function select(s){
    selection=s
    for(const [i,b] of Array.from(layer.children).entries())b.classList.toggle('editing',list[i]===s)
    update()
  }
  function rebuild(active){
    layer.replaceChildren()
    for(const s of list){
      const b=document.createElement('button')
      b.type='button'
      b.setAttribute('aria-label','调整贴纸 '+stickers[s[0]])
      layer.append(b)
      selection=s
      update()
      let drag
      b.onpointerdown=e=>{
        if(e.button!==0||drag)return
        const rect=layer.getBoundingClientRect()
        drag={id:e.pointerId,x:e.clientX,y:e.clientY,sx:s[1],sy:s[2],w:rect.width,h:rect.height}
        b.setPointerCapture(e.pointerId)
        select(s)
      }
      b.onpointermove=e=>{
        if(drag?.id!==e.pointerId)return
        place(s,drag.sx+(e.clientX-drag.x)*560/drag.w,drag.sy+(e.clientY-drag.y)*700/drag.h)
        update();redraw()
      }
      b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>{
        if(drag?.id!==e.pointerId)return
        drag=null;save(p)
      }
      b.onclick=()=>select(s)
      b.onkeydown=e=>{
        const d={ArrowUp:[0,-6],ArrowDown:[0,6],ArrowLeft:[-6,0],ArrowRight:[6,0]}[e.key]
        if(!d)return
        e.preventDefault();select(s)
        place(s,s[1]+d[0],s[2]+d[1]);update();commit()
      }
    }
    select(active)
  }
  rebuild(null)
  tools.onclick=e=>{
    const how=e.target.dataset.change
    if(!selection||!how)return
    if(how==='done')return select(null)
    if(how==='remove'){
      list.splice(list.indexOf(selection),1)
      rebuild(null)
    }else{
      if(how==='rotate')selection[4]=selection[4]>=165?selection[4]-345:selection[4]+15
      else selection[3]=clamp(selection[3]+(how==='grow'?20:-20),55,195)
      place(selection,selection[1],selection[2])
      update()
    }
    commit()
  }
  return async function paste(id,notify){
    if(!stickers[id])return
    if(id>=vintage){
      try{await loadCutouts()}catch{return notify('复古贴纸暂时无法载入，请稍后重试')}
      if(!canvas.isConnected)return
    }
    if(list.length>=stickerLimit)return notify('最多贴 8 张，点选已有贴纸可以删除')
    const [x,y]=quietSpot(canvas,list)
    const sticker=[id,x,y,115,x<280?-12:12]
    list.push(sticker)
    rebuild(sticker);commit()
    if(stage.getBoundingClientRect().top<0)stage.scrollIntoView({block:'center'})
  }
}

// Sample the print at low resolution. High contrast areas usually contain
// faces, lettering or an illustration, so start near a quieter margin.
function quietSpot(canvas,list){
  const small=document.createElement('canvas')
  small.width=112;small.height=140
  const ctx=small.getContext('2d')
  ctx.drawImage(canvas,0,0,112,140)
  const data=ctx.getImageData(0,0,112,140).data
  let best=Infinity,spot=[478,90]
  for(const x of [476,84,398,162])for(let y=84;y<632;y+=59){
    const d=list.reduce((min,s)=>Math.min(min,Math.hypot(s[1]-x,s[2]-y)-s[3]/2),999)
    let score=Math.max(0,67-d)*2000+Math.min(x,560-x)*3
    for(let row=-9;row<=9;row++)for(let col=-9;col<=9;col++){
      const k=(Math.round(y/5+row)*112+Math.round(x/5+col))*4
      score+=Math.abs(data[k+1]-data[k+5])+Math.abs(data[k+1]-data[k+449])
    }
    if(score<best){best=score;spot=[x,y]}
  }
  return spot
}
