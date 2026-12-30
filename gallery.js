import {prefs} from './store.js'
import {s,examples,clipInfo,featured} from './views.js'

const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=(v,min,max)=>Math.max(min,Math.min(v,max))
const mod=(n,size)=>(n%size+size)%size
const distance=(n,size)=>mod(n+Math.floor(size/2),size)-Math.floor(size/2)
const loop=n=>distance(n,examples.length)

// The hero and its two backing prints share one progress value. A fourth print
// emerges underneath them so the stack stays full even at the end of a drag.
let reelFrame
function reelStack(root,from,step){
  cancelAnimationFrame(reelFrame)
  const dir=Math.sign(step),cards=[...root.querySelectorAll('.still')]
  const at=i=>cards[mod(i,cards.length)]
  const order=[at(from),at(from+step),at(from+step+dir),at(from+step+2*dir)]
  const nav=root.querySelector('.reelNav,.bookHeart')
  const priorDir=Number(root.dataset.direction)||1
  root.querySelectorAll('.priorCover').forEach(el=>el.remove())
  // Reversing direction (or jumping via dots) must not swap the exposed
  // edges abruptly. Carry the old photo on each print while the turn starts.
  const prior=[]
  for(const layer of [1,2]){
    const old=at(from+priorDir*layer)
    if(order[layer]===old)continue
    const photo=old.firstElementChild.cloneNode(false)
    photo.classList.add('priorCover')
    photo.setAttribute('aria-hidden','true')
    order[layer].append(photo)
    prior.push(photo)
  }
  for(const card of cards){
    const layer=order.indexOf(card)
    card.style.visibility=layer<0?'hidden':'visible'
    card.style.zIndex=4-layer
    card.classList.toggle('backing',layer>=2)
  }
  const [front,next,back,tail]=order
  front.style.setProperty('--paper',0)
  front.style.setProperty('--caption',1)
  next.style.opacity=back.style.opacity=1
  back.style.setProperty('--paper',1)
  tail.style.setProperty('--paper',1)
  const place=(el,depth,dx,dy,tilt)=>{
    el.style.transform=`translate3d(${depth*(root.matches('.bookDeck')?11.8:6.55)+dx}%,${-depth*.85+dy}%,0) rotate(${-depth*3.85+tilt}deg) scale(${1-depth*.04})`
  }
  return p=>{
    const lift=Math.sin(p*Math.PI)
    // The top print follows the finger and tilts out of the plane of the stack.
    front.style.transform=`perspective(1100px) translate3d(${-dir*108*p}%,${-1.4*lift}%,0) rotateZ(${-dir*p*11}deg) rotateY(${dir*lift*16}deg) scale(${1+.025*lift})`
    front.style.opacity=clamp((1-p)*8,0,1)
    // The middle sheet straightens early. The back one fans out, then catches up.
    place(next,(1-p)**1.6,-dir*lift*2.4,-2*lift,dir*lift*2.65)
    place(back,2-p,-dir*lift*.95,(dir>0?1.2:-2.4)*lift,-dir*1.5*lift)
    place(tail,2,-1.8*(1-p),-.6*lift,2*(1-p))
    tail.style.opacity=p
    next.style.setProperty('--paper',clamp(1-p*1.55,0,1))
    next.style.setProperty('--caption',clamp((p-.12)*3.5,0,1))
    for(const photo of prior)photo.style.opacity=clamp(1-p*4,0,1)
    nav.style.opacity=clamp(Math.max(1-p*8,(p-.86)/.14),0,1)
  }
}
function settleReel(root,step,offset=0,dragDraw){
  const book=root.matches('.bookDeck')
  const from=book?s.feature:s.example
  const draw=dragDraw||reelStack(root,from,step||-Math.sign(offset)||1)
  if(step){
    if(book)setFeature(root,from+step)
    else setSample(root,from+step)
    root.dataset.direction=Math.sign(step)
  }
  const start=Math.abs(offset),end=step?1:0
  // Return to a clean three-print stack on commit and on cancellation.
  const finish=()=>reelStack(root,book?s.feature:s.example,Number(root.dataset.direction)||1)(0)
  if(reduced.matches||start===end){finish();return}
  const time=performance.now(),duration=(step?460:300)*Math.sqrt(Math.abs(end-start))
  const frame=now=>{
    if(!root.isConnected)return
    const t=reduced.matches?1:clamp((now-time)/duration,0,1)
    if(t===1){finish();return}
    draw(end+(start-end)*(1-t)**2.45)
    reelFrame=requestAnimationFrame(frame)
  }
  draw(start)
  reelFrame=requestAnimationFrame(frame)
}

// The preview is a stack, not a sliding strip. Keep the actual print nodes
// (and any decoded user photo) while the top sheet trades places with its neighbour.
function atRest(n){
  const depth=Math.min(Math.abs(n),3)
  // Only expose paper at rest. A wider step leaves a hairline of the next photo.
  return {x:Math.sign(n)*[0,8,15.4,17][depth],scale:1-depth*.065,z:40-depth*8,tilt:0}
}
function pose({x,scale,z,tilt}){
  return {transform:`translate3d(${x}%,0,0) rotate(${tilt}deg) scale(${scale})`,zIndex:z}
}
function lift(n,step,amount){
  const rest=atRest(n)
  if(!n)return pose({x:-step*55*amount,scale:1-.115*amount,tilt:-step*10.5*amount,z:45})
  if(n===step)return pose({x:rest.x*(1-.57*amount),scale:rest.scale+.055*amount,tilt:0,z:38})
  return pose(rest)
}
const spin=turn=>({transform:'rotate('+turn+'deg)'})
function dragDeck(root,offset){
  const step=-Math.sign(offset)||1
  const cards=root.querySelectorAll('.print')
  const angle=(Number(root.dataset.turn)-offset)*360/cards.length
  for(const card of cards){
    Object.assign(card.style,lift(Number(card.dataset.offset),step,Math.abs(offset)))
    const disc=card.querySelector('.vinyl')
    if(disc)Object.assign(disc.style,spin(angle))
  }
}
function placeCard(card,n,angle){
  card.dataset.offset=n
  card.style.visibility=Math.abs(n)>2?'hidden':'visible'
  Object.assign(card.style,pose(atRest(n)))
  const disc=card.querySelector('.vinyl')
  if(disc)Object.assign(disc.style,spin(angle))
  card.classList.toggle('front',!n)
  card.inert=!!n
  if(n)delete card.dataset.act
  else card.dataset.act='demo'
}

function turnDeck(root,step=0,offset=0){
  const cards=root.querySelectorAll('.print')
  const dir=Math.sign(step)||-Math.sign(offset)
  const from=Number(root.dataset.turn),arc=360/cards.length
  root.dataset.turn=mod(from+step,cards.length)
  const amount=Math.abs(offset)
  const motion=!reduced.matches&&dir&&root.animate
  const duration=step?420-amount*155:260
  const change=step?(duration-192)/duration:0
  const ease='cubic-bezier(.22,.72,.31,1)'
  for(const card of cards){
    const n=Number(card.dataset.offset),dest=distance(n-step,cards.length)
    const disc=card.querySelector('.vinyl')
    card.getAnimations({subtree:true}).forEach(a=>a.cancel())
    placeCard(card,dest,Number(root.dataset.turn)*arc)
    if(!motion||(Math.abs(dest)>2&&Math.abs(n)>2))continue
    const end=pose(atRest(dest))
    const start=lift(n,dir,amount)
    if(!step){
      card.animate([start,end],{duration,easing:ease})
    }else{
      // Keep the old cover in front through the outward stroke, then slip it
      // behind the new cover. The last few pixels settle back into the stack.
      // A dot can skip several templates. Bring that exact print up underneath
      // the departing one, without flashing the intermediate templates.
      const peak=dest===0?lift(dir,dir,1):n===dir?pose(atRest(n)):lift(n,dir,1)
      const tuck=n===0?pose({x:-dir*17,scale:.9,tilt:-dir*3.2,z:32}):peak
      const catchUp=dest===0?pose({x:-dir*.65,scale:1.004,tilt:0,z:40}):end
      const frames=[
        {...start,offset:0,easing:amount?'ease-out':'cubic-bezier(.29,.04,.5,1)'},
        {...peak,offset:change},
        {...tuck,offset:change+.001,easing:ease},
        {...catchUp,offset:.87,easing:'ease-out'},
        end
      ]
      // A backing print only becomes hidden once its neighbour covers its edge.
      if(Math.abs(dest)>2)for(const frame of frames)frame.visibility='visible'
      card.animate(frames,duration)
    }
    disc?.animate([spin((from-offset)*arc),spin((from+step)*arc)],{duration,easing:ease})
  }
}
function setFeature(root,index){
  s.feature=mod(index,featured.length)
  const t=featured[s.feature]
  const favorite=root.querySelector('.bookHeart')
  favorite.setAttribute('aria-label','收藏'+t.name)
  favorite.setAttribute('aria-pressed',prefs.favs.includes(t.id))
  root.querySelector('.bookCover').setAttribute('aria-label','预览'+t.name)
  root.querySelectorAll('.still').forEach((el,i)=>el.setAttribute('aria-hidden',i!==s.feature))
}
export function flipBook(step=1){
  settleReel(document.querySelector('.bookDeck'),step)
}
function setSample(root,index){
  s.example=mod(index,examples.length)
  const example=examples[s.example]
  root.querySelector('.hero').setAttribute('aria-label','播放样片 '+example.title)
  root.querySelectorAll('.still').forEach((el,i)=>el.setAttribute('aria-hidden',i!==s.example))
  root.querySelectorAll('.reelDot').forEach((el,i)=>el.setAttribute('aria-current',i===s.example))
  document.querySelector('.clipInfo').innerHTML=clipInfo(example)
}

export function turnReel(step){
  if(step)settleReel(document.querySelector('.showcase'),step)
}
export const jumpTo=index=>turnReel(loop(index-s.example))
export function toggleChapters(open){
  const el=document.querySelector('#chapters')
  s.expanded=open
  el.inert=!open
  el.setAttribute('aria-hidden',!open)
  document.querySelector('.pull').setAttribute('aria-expanded',open)
  el.style.gridTemplateRows=open?'1fr':'0fr'
}
export function mountGallery(app){
  const reel=app.querySelector('.showcase')
  if(reel){
    setSample(reel,s.example)
    reelStack(reel,s.example,1)(0)
    toggleChapters(s.expanded)
  }
  const book=app.querySelector('.bookDeck')
  if(book)reelStack(book,s.feature,1)(0)
  const deck=app.querySelector('#deck')
  if(deck)turnDeck(deck)
}
export function settleDeck(step,offset,t){
  const root=document.querySelector('#deck')
  const focused=root.querySelector('.front')===document.activeElement
  turnDeck(root,step,offset)
  if(focused)root.querySelector('.front').focus({preventScroll:true})
  const title=document.querySelector('.preview h2')
  title.textContent=t.name
  if(!reduced.matches&&title.animate)title.animate([{opacity:.48,translate:'0 4px'},{opacity:1,translate:'0 0'}],220)
  const heart=document.querySelector('.sub .heart')
  heart.dataset.act='fav:'+t.id
  heart.setAttribute('aria-label','收藏'+t.name)
  heart.setAttribute('aria-pressed',prefs.favs.includes(t.id))
  heart.classList.toggle('liked',prefs.favs.includes(t.id))
  for(const dot of document.querySelectorAll('.preview .dots button')){
    const current=dot.dataset.act==='choose:'+t.id
    dot.classList.toggle('current',current)
    if(current)dot.setAttribute('aria-current','true')
    else dot.removeAttribute('aria-current')
  }
}

// Lock the axis after a small dead zone. Ordinary vertical page scrolling stays native.
export function centerLibraryFilter(app){
  const selected=app.querySelector('.library .chips .solid')
  if(!selected)return
  const rail=selected.parentElement
  if(rail.scrollWidth<=rail.clientWidth)return
  rail.scrollLeft+=selected.getBoundingClientRect().left-rail.getBoundingClientRect().left-(rail.clientWidth-selected.offsetWidth)/2
}
export function bindGallery(app,action){
  let drag,swiped=false
  app.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    swiped=false
    const root=e.target.closest('#deck,.showcase,.bookDeck,.pull')
    if(!root||e.target.closest('.bookHeart,.bookNext'))return
    const pull=root.matches('.pull')
    const panel=pull?document.querySelector('#chapters'):null
    drag={id:e.pointerId,root,pull,panel,x:e.clientX,y:e.clientY,time:e.timeStamp,
      unit:pull?panel.firstElementChild.scrollHeight:root.clientWidth*(root.id==='deck' ? .43 : 1),
      active:false,offset:0}
    e.target.setPointerCapture(e.pointerId)
  })
  app.addEventListener('click',e=>{
    if(swiped&&e.detail&&e.target.closest('#deck,.showcase,.bookDeck,.pull')){
      e.stopPropagation()
      e.preventDefault()
      swiped=false
    }
  },true)
  app.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return
    const d=drag,dx=e.clientX-d.x,dy=e.clientY-d.y
    if(!d.active){
      if(Math.max(Math.abs(dx),Math.abs(dy))<6)return
      if(!d.pull&&Math.abs(dx)<Math.abs(dy)){drag=null;return}
      d.active=true
      swiped=true
      d.root.classList.add('dragging')
      if(d.pull)d.panel.classList.add('dragging')
      else {
        d.root.querySelectorAll('.still,.print,.vinyl').forEach(el=>el.getAnimations().forEach(a=>a.cancel()))
      }
    }
    d.offset=clamp((d.pull?dy:dx)/d.unit,-1,1)
    if(d.pull)d.panel.style.gridTemplateRows=clamp(Number(s.expanded)+d.offset,0,1)+'fr'
    else if(d.root.id==='deck'){if(!reduced.matches)dragDeck(d.root,d.offset)}
    else if(!reduced.matches){
      const dir=-Math.sign(d.offset)||1
      if(dir!==d.dir){
        d.dir=dir
        d.draw=reelStack(d.root,d.root.matches('.bookDeck')?s.feature:s.example,dir)
      }
      d.draw(Math.abs(d.offset))
    }
  })
  function finish(e){
    if(!drag||drag.id!==e.pointerId)return
    const d=drag
    drag=null
    // On mobile a tap just after a swipe can end without a synthesized click.
    // Accept a stationary touch on the cover once, leaving mouse, keys and dots alone.
    if(!d.active&&e.type==='pointerup'&&e.pointerType==='touch'&&e.target.matches('[data-act="sample"],[data-act="cover"]')
      &&Math.hypot(e.clientX-d.x,e.clientY-d.y)<6){
      swiped=true
      e.target.click()
      return
    }
    if(!d.active||!d.root.isConnected)return
    const delta=d.offset*d.unit
    const speed=Math.abs(delta)/Math.max(1,e.timeStamp-d.time)
    const commit=e.type==='pointerup'&&(Math.abs(delta)>Math.min(d.unit*(d.pull ? .36 : .25),d.pull?64:55)
      ||(Math.abs(delta)>14&&speed>.38))
    d.root.classList.remove('dragging')
    if(d.pull){
      d.panel.classList.remove('dragging')
      toggleChapters(commit?delta>0:s.expanded)
    }else if(d.root.id!=='deck')settleReel(d.root,commit?-Math.sign(delta):0,d.offset,d.draw)
    else if(!commit)turnDeck(d.root,0,d.offset)
    else action('slide:'+(-Math.sign(delta)),d.offset)
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])app.addEventListener(event,finish)
  app.addEventListener('keydown',e=>{
    const root=e.target.closest('.showcase,.bookDeck,#deck,.dots')
    if(!root||!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault()
    const step=e.key==='ArrowRight'?1:-1
    if(root.matches('.showcase'))turnReel(step)
    else if(root.matches('.bookDeck'))flipBook(step)
    else {
      action('slide:'+step)
      app.querySelector('.front').focus({preventScroll:true})
    }
  })
}
