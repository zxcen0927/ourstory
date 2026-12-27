// Only the current and immediately preceding layouts are needed for motion.
// All animation is decorative. Navigation, editing and saving run synchronously.
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const ease='cubic-bezier(.18,.76,.18,1)'
const spring='cubic-bezier(.2,1.28,.35,1)'
const q=(selector,root=document)=>root.querySelector(selector)
const all=selector=>Array.from(document.querySelectorAll(selector))
const rect=el=>el?.getBoundingClientRect()
const enabled=()=>!reduced.matches && typeof Element.prototype.animate==='function'
let last,pressed
const running=new Set()
function animate(el,frames,duration=340,delay=0,easing=ease){
  if(!el||!enabled())return
  const a=el.animate(frames,{duration,delay,easing,fill:'backwards'})
  running.add(a)
  a.onfinish=a.oncancel=()=>running.delete(a)
  return a
}
function motionPreferenceChanged(){
  if(reduced.matches){for(const a of running)a.cancel();release()}
}
if(reduced.addEventListener)reduced.addEventListener('change',motionPreferenceChanged)
else reduced.addListener?.(motionPreferenceChanged)
function enter(el,y=16,delay=0,from=.966){
  animate(el,[{opacity:.12,translate:'0 '+y+'px',scale:from},{opacity:1,translate:'0 0',scale:1}],360,delay)
}
function pop(el){
  animate(el,[{scale:.78},{scale:1.12,offset:.58},{scale:1}],360)
}
function cascade(selector,y=18){
  all(selector).slice(0,9).forEach((el,i)=>enter(el,y,Math.min(i*32,144)))
}
function step(el,from,duration=430){
  if(!from||!el)return
  const to=rect(el),x=from.left-to.left,y=from.top-to.top
  if(Math.abs(x)+Math.abs(y)<1)return
  animate(el,[{translate:x+'px '+y+'px',scale:.96},{translate:'0 0',scale:1}],duration,0,'cubic-bezier(.22,.98,.3,1.05)')
}
function release(){
  pressed?.classList.remove('pressed')
  pressed=null
}
function ring(root,x,y,pink=false){
  const r=document.createElement('i')
  r.className=pink?'tapRing pinkRing':'tapRing'
  r.style.left=x+'px';r.style.top=y+'px'
  root.append(r)
  const a=animate(r,[{transform:'scale(.24)',opacity:.85},{transform:'scale(1.6)',opacity:0}],385,0,'ease-out')
  a?.finished.catch(()=>{}).finally(()=>r.remove())
}
document.addEventListener('pointerdown',e=>{
  const b=e.target.closest('[data-act]')
  if(!b||e.button!==0||!enabled())return
  release()
  pressed=b
  b.classList.add('pressed')
  const dialog=b.closest('dialog')
  const parent=dialog||document.body
  const box=rect(dialog)
  ring(parent,e.clientX-(box?.left||0),e.clientY-(box?.top||0)+(dialog?.scrollTop||0),b.matches('.heart,.pill,.white,.row,nav button'))
},{passive:true})
for(const type of ['pointerup','pointercancel','dragstart','blur'])window.addEventListener(type,release,true)
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]')
  if(!b||!enabled())return
  last={key:b.dataset.act,time:performance.now()}
  if(b.matches('.pill,.primary,.circle,.row,.flat,.addSlot,.heart,.tile,nav button')){
    animate(b,[{scale:.949},{scale:1.018,offset:.65},{scale:1}],285)
  }
},true)
export function sheetIn(el){
  animate(el,[{opacity:0,translate:'0 19px',scale:.956},{opacity:1,translate:'0 0',scale:1}],310,0,spring)
  if(!enabled())return
  const art=q('.sheetYi,.objectBadge,.viewPrint',el)
  animate(art,[{translate:'0 12px',scale:.86},{translate:'0 0',scale:1}],390,50,spring)
  el.querySelectorAll('.noteLine,.recipientChoice,.sheetPhoto').forEach((item,i)=>
    animate(item,[{opacity:.15,translate:'0 9px'},{opacity:1,translate:'0 0'}],240,55+24*i,ease))
}
export function beforeRender(app){
  const args=last&&performance.now()-last.time<1800?last:{key:''}
  last=null
  const page=app.classList[0]
  const wrap=q('.wrap',app)
  const old={...args,page,scroll:wrap?.scrollTop}
  if(!enabled())return old
  old.hasNav=!!q('nav',app)
  old.selected=rect(q('.chips.scroll .solid',app))
  old.slots=all('.slot').map(rect)
  old.shots=new Map(all('.shot').map(el=>[q('.copy',el).dataset.act,rect(el)]))
  return old
}
function stepPill(el,from){
  if(!el||!from)return
  const to=rect(el)
  const dx=from.left+from.width/2-to.left-to.width/2
  if(Math.abs(dx)<2)return
  const bg=document.createElement('i')
  bg.className='glide'
  Object.assign(bg.style,{left:to.left+'px',top:to.top+'px',width:to.width+'px',height:to.height+'px',background:getComputedStyle(el).backgroundColor})
  document.body.append(bg)
  const a=animate(bg,[{transform:'translateX('+dx+'px) scaleX(.84)',opacity:.85},
    {transform:'translateX('+dx*.4+'px) scaleX(1.25)',opacity:.65,offset:.52},
    {transform:'translateX(0)',opacity:0}],350,0,'cubic-bezier(.42,.1,.18,1)')
  a?.finished.catch(()=>{}).finally(()=>bg.remove())
  pop(q('svg',el)||el)
}
function celebrate(el){
  if(!el||!enabled())return
  const b=rect(el)
  for(let j=0;j<8;j++){
    const spark=document.createElement('i'),a=j*Math.PI/4,r=j%2?34:46
    spark.className='spark'
    spark.style.cssText='left:'+(b.left+b.width/2)+'px;top:'+(b.top+b.height/2)+'px;color:'+['#dc5488','#f9b464','#958cce'][j%3]
    document.body.append(spark)
    const animation=animate(spark,[{transform:'translate(0,0) scale(.25)',opacity:0},
      {opacity:1,offset:.25},{transform:'translate('+r*Math.cos(a)+'px,'+r*Math.sin(a)+'px) rotate(105deg) scale(1.1)',opacity:0}],520,0,'ease-out')
    animation.finished.catch(()=>{}).finally(()=>spark.remove())
  }
}
function fanOut(){
  all('.fan .print').forEach((el,i)=>{
    const amount=i===1?0:i===0?38:-38
    animate(el,[{translate:amount+'% 16%',scale:.8,rotate:amount*.36+'deg',opacity:.2},
     {translate:'0 0',rotate:'0deg',scale:1,opacity:1}],470,55+i*34,spring)
  })
}

export function afterRender(old,page,swap){
  const same=page===old.page
  const [a,v]=old.key.split(':')
  if(same&&old.scroll&&q('#app .wrap')&&a!=='filter'&&a!=='format')q('#app .wrap').scrollTop=old.scroll
  if(!enabled())return
  if(same&&a==='fav'){
    const el=q('[data-act="fav:'+v+'"]')
    pop(el)
    if(el?.classList.contains('liked'))celebrate(el)
    return
  }
  if(!same){
    if(old.hasNav)pop(q('nav [aria-current] svg'))
    else enter(q('nav'),12)
    enter(q('.sub,.albumInner,.mainhead,.brand'),-7)
    if(page==='home'||page==='create'||page==='me'){
      enter(q('.hero,.profile,.createfilm'),16)
      cascade('.quick>.tile,.meLinks>.tile,.createcard,.recent,.rows')
      fanOut()
      return
    }
    if(page==='preview'){
      for(const el of all('.deck .print')){
        const n=Number(el.dataset.offset)
        if(Math.abs(n)>2)continue
        animate(el,[{translate:(-n*8)+'% 16px',scale:.91,opacity:0},{translate:'0 0',scale:1,opacity:1}],360,Math.abs(n)*42,ease)
      }
      return
    }
    if(page==='photos'){
      enter(q('.tray'),-14)
      cascade('.settings>.line,.settings>.pair,.settings>.tip')
      cascade('.addSlot,.slot')
    }
    if(page==='generating'){fanOut();enter(q('.progress h2'),8)}
    if(page==='card'||page==='finished'){
      const el=q('video,#card,.cardResult')
      enter(el,24,0,.9)
      enter(q('.settings'),12,60)
      if(page==='finished'&&['generating','card'].includes(old.page))celebrate(q('.final h2'))
    }
    if(page==='chat'){enter(q('.memory'),12);enter(q('.chattools'),12)}
    cascade('.panel.shot,.panel.summary,.project,.empty')
  }
  if(['templates','history','favorites'].includes(page)){
    stepPill(q('.chips.scroll .solid'),old.selected)
    cascade('.tpl')
  }
  if(page==='works'&&same)cascade('.project')
  if(page==='photos'&&same){
    if(swap){
      const [from,to]=swap,positions=old.slots
      positions.splice(to,0,...positions.splice(from,1))
      all('.slot').forEach((el,i)=>step(el,positions[i]))
    }else if(old.slots.length!==all('.slot').length){
      all('.slot').forEach((el,i)=>{if(!old.slots[i])enter(el,26,55*i,.72)})
    }else if(a==='pick')pop(all('.slot')[+v||0])
    else pop(q('.settings .solid'))
  }
  if(page==='chat'){
    enter(all('.bubbles>.reply').at(-1),13,85)
    const bubbles=all('.mine')
    if(['skip','send'].includes(a))enter(bubbles.at(-1),12)
    if(a==='phrase')pop(q('.composer .rose'))
  }
  if(same&&page==='summary'&&a==='keep')pop(q('[data-act="keep:'+v+'"] .choiceMark'))
  if(same&&page==='board'){
    all('.shot').forEach(el=>step(el,old.shots.get(q('.copy',el).dataset.act)))
    if(a==='done'||a.startsWith('assign'))enter(q('.shots'),6,0,.99)
  }
  if(page==='card'&&same)enter(q('#card'),9)
}
