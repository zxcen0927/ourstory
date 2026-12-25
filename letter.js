// The same paper and envelope are used on the sending and receiving screens.
const attr = src => String(src).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const picture = (src,cls) => `<img class="${cls}" alt="" src="${attr(src)}" draggable="false">`

export function letterHTML(cardSrc,envSrc,sealed=false){
  const envelope = cls => picture(envSrc,cls)
  const card = cls => picture(cardSrc,cls)
  return `<div class="post-letter" role="img" aria-label="${sealed?'已封好的信封':'展开的贺卡'}" data-post="${sealed?'sealed':'open'}">
    <div class="pl-shell pl-interior">${envelope('pl-lining')}</div>
    <div class="pl-page">
      ${card('pl-print')}
      <div class="pl-shadow"></div>
      <div class="pl-fold">
        <div class="pl-recto">${card('pl-upper')}</div>
        <div class="pl-verso">${card('pl-tint')}<span class="pl-stamp">${card('pl-detail')}</span></div>
      </div>
    </div>
    <div class="pl-shell pl-pocket">${envelope('pl-front')}</div>
    <div class="pl-shell pl-cover">
      <div class="pl-hinge">${envelope('pl-outside')}<div class="pl-inside">${envelope('pl-lining')}</div></div>
    </div>
    ${envelope('pl-shell pl-complete')}
  </div>`
}

const active = new WeakMap()
const soft='cubic-bezier(.35,0,.22,1)'
const glide='cubic-bezier(.32,.03,.34,1)'
const key=(offset,transform,easing=soft)=>({offset,transform,easing})
const slide=(offset,y,scale=1,angle=0,easing)=>key(offset,`translateY(${y}%) rotate(${angle}deg) scale(${scale})`,easing)
const fade=(offset,opacity)=>({offset,opacity,easing:soft})
const fold=(offset,x,easing)=>key(offset,`rotateX(${x}deg)`,easing)

// Coordinates are relative to each object's own dimensions. The horizontal
// crease is the card's origin. Once tucked, the card rides with the pocket.
const envelopePath=[
  slide(0,49,.88,-4),slide(.27,49,.88,-4),slide(.48,43,.96,1),
  slide(.72,23),slide(.82,13),slide(.95,-1.5,1.008),slide(1,0)
]
const tracks=[
  ['.pl-page',[
    slide(0,0),slide(.13,-2,.955,-1.6),slide(.33,-30,.885,-2.8,glide),
    slide(.47,-47,.87,2.6),slide(.72,-9.5,.865),slide(.82,-15,.865),
    slide(.95,-23,.865),slide(1,-22,.865)
  ]],
  ['.pl-fold',[fold(0,0),fold(.035,0),fold(.35,-179.9,'ease-out'),fold(1,-179.9)]],
  ['.pl-shadow',[fade(0,0),fade(.12,.06),fade(.295,.36),fade(.35,0),fade(1,0)]],
  ['.pl-page',[fade(0,1),fade(.84,1),fade(.9,0),fade(1,0)]],
  ['.pl-interior, .pl-cover, .pl-pocket',envelopePath],
  ['.pl-interior, .pl-cover, .pl-pocket',[fade(0,0),fade(.27,0),fade(.4,1),fade(.95,1),fade(1,0)]],
  // At exactly 90 degrees the lid is edge-on. Switch planes here rather
  // than letting the lid cover the photo during insertion or withdrawal.
  ['.pl-cover',[{offset:0,zIndex:1,easing:'steps(1,end)'},{offset:.817,zIndex:5},{offset:1,zIndex:5}]],
  ['.pl-hinge',[
    fold(0,180),fold(.715,180,'ease-in'),fold(.817,90,'ease-out'),
    fold(.918,0),fold(.945,4),fold(.977,0),fold(1,0)
  ]],
  ['.pl-complete',envelopePath],
  ['.pl-complete',[fade(0,0),fade(.914,0),fade(.955,1),fade(1,1)]]
]

export async function animateLetter(root,open=false,instant=false){
  const target=open?'open':'sealed'
  const previous=active.get(root)
  if(previous?.target===target && !instant)return previous.done
  if(previous)previous.finish()
  const media=window.matchMedia('(prefers-reduced-motion: reduce)')
  const animations=[]
  let resolve
  const done=new Promise(r=>{resolve=r})
  function finish(){
    if(active.get(root)?.finish!==finish)return
    active.delete(root)
    root.dataset.post=target
    root.setAttribute('aria-label',open?'展开的贺卡':'已封好的信封')
    for(const a of animations)a.cancel()
    media.removeEventListener?.('change',finish)
    resolve()
  }
  active.set(root,{finish,target,done})
  if(instant||media.matches||!root.animate||root.dataset.post===target){
    finish()
    return
  }
  media.addEventListener?.('change',finish)
  const images=[root.querySelector('.pl-print'),root.querySelector('.pl-complete')]
  await Promise.allSettled(images.map(i=>i.decode?.()))
  if(active.get(root)?.finish!==finish)return
  root.dataset.post='moving'
  root.setAttribute('aria-label',open?'正在拆信':'正在装入信封')
  try{
    const options={duration:3070,direction:open?'reverse':'normal',fill:'both'}
    for(const [selector,frames] of tracks){
      for(const node of root.querySelectorAll(selector)){
        animations.push(node.animate(frames,options))
      }
    }
    await Promise.race([Promise.allSettled(animations.map(a=>a.finished)),done])
  }finally{finish()}
}
