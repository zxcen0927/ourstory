import {letterHTML,animateLetter} from './letter.js'

const get=id=>document.getElementById(id)
const main=document.querySelector('main')
const heading=document.querySelector('h1')
const stage=get('stage')
const status=get('status')
const enclosed=get('enclosed')
const hosted=!enclosed&&location.pathname.endsWith('/gift.html')
main.dataset.ready='yes'
const viewer=get('viewer')
const viewport=get('viewport')
const full=get('full')
const fallbackEnvelope='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="410" viewBox="0 0 600 410">
  <rect fill="#e9e0f7" width="600" height="410" rx="9"/>
  <path d="M0 410 290 154Q300 146 310 154L600 410" fill="#f3edfc" stroke="#d6c7e5" stroke-width="2"/>
  <path d="M0 0 280 234Q300 250 320 234L600 0" fill="#fffaf4" stroke="#c5afd3" stroke-width="2"/>
  <circle cx="300" cy="225" r="41" fill="#ac4f70"/><circle cx="300" cy="225" r="34" fill="none" stroke="#f8d9c4"/>
  <path d="M300 244C248 208 296 197 300 216C304 197 352 208 300 244" fill="#ffe4cd"/>
</svg>`)

function show(state,message=''){
  main.dataset.gift=state
  get('unseal').hidden=state!=='sealed'
  get('save').hidden=get('enlarge').hidden=get('replay').hidden=state!=='open'
  get('photo-note').hidden=state!=='open'||!main.hasAttribute('data-thumbnail')
  get('retry').hidden=state!=='error'
  status.textContent=message
  status.hidden=!message
}

// The viewer, long-press and download all use the received file directly.
// Resize the image itself instead of scaling a rasterized animation layer.
function sizeCard(width,x=.5,y=.5){
  if(viewer.hidden||!full.naturalWidth)return
  const w=viewport.clientWidth,h=viewport.clientHeight
  const fit=Math.floor(Math.min(w,h*full.naturalWidth/full.naturalHeight,full.naturalWidth))
  const max=Math.max(full.naturalWidth,fit*3)
  const target=Math.min(max,Math.max(fit,Math.round(width)))
  full.style.width=target+'px'
  viewport.scrollLeft=target*x-w/2
  viewport.scrollTop=full.height*y-h/2
  get('smaller').disabled=target===fit
  get('larger').disabled=target===max
  get('fit').textContent=target===fit&&fit<full.naturalWidth?'原尺寸':'适应屏幕'
  full.style.cursor=target===fit?'zoom-in':'zoom-out'
}

function zoomBy(factor){
  const x=(viewport.scrollLeft+viewport.clientWidth/2)/Math.max(viewport.clientWidth,full.width)
  const y=(viewport.scrollTop+viewport.clientHeight/2)/Math.max(viewport.clientHeight,full.height)
  sizeCard(full.width*factor,x,y)
}

function viewCard(event){
  if(!viewer.hidden||main.dataset.gift!=='open')return
  const sheet=stage.querySelector('.pl-print').getBoundingClientRect()
  const point=get('enlarge').contains(event.target)?[.5,.5]:
    [(event.clientX-sheet.left)/sheet.width,(event.clientY-sheet.top)/sheet.height]
  viewer.hidden=false
  document.body.classList.add('viewing')
  get('back').focus({preventScroll:true})
  const display=()=>{
    get('dimensions').textContent=full.naturalWidth+' × '+full.naturalHeight+' px'
    sizeCard(Math.min(full.naturalWidth,sheet.width*2),...point)
  }
  if(full.naturalWidth)display()
  else{
    full.onload=display
    full.src=get('save').href
  }
  try{history.pushState({ourstoryViewer:true},'')}catch{}
}

function dismissViewer(){
  if(viewer.hidden)return
  viewer.hidden=true
  document.body.classList.remove('viewing')
  get('enlarge').focus({preventScroll:true})
}

get('back').onclick=()=>{
  dismissViewer()
  if(history.state?.ourstoryViewer)history.back()
}
get('enlarge').onclick=viewCard
get('larger').onclick=()=>zoomBy(1.5)
get('smaller').onclick=()=>zoomBy(1/1.5)
get('fit').onclick=()=>sizeCard(get('smaller').disabled?full.naturalWidth:0)
full.onclick=event=>{
  const bounds=full.getBoundingClientRect()
  sizeCard(get('smaller').disabled?Math.max(full.naturalWidth,full.width*2):0,
    (event.clientX-bounds.left)/bounds.width,(event.clientY-bounds.top)/bounds.height)
}
window.addEventListener('popstate',dismissViewer)
window.addEventListener('resize',()=>sizeCard(0))
window.addEventListener('keydown',event=>{
  if(!viewer.hidden&&event.key==='Escape')get('back').click()
})

// Keep the original downloaded image available for saving even if the
// sender goes offline while the recipient is reading the card.
async function loadImage(src){
  let url=src
  if(!src.startsWith('blob:')){
    const response=await fetch(src)
    if(!response.ok)throw new Error(response.status===404?'expired':'unavailable')
    url=URL.createObjectURL(await response.blob())
  }
  return new Promise((resolve,reject)=>{
    const img=new Image()
    img.onload=()=>resolve(url)
    img.onerror=()=>reject(Error('image'))
    img.src=url
  })
}

async function receive(){
  const base=location.pathname
  const started=performance.now()
  // Static Pages uses a fragment. The LAN viewer and downloaded HTML keep
  // their existing paths and never import the online module.
  let cloud
  if(hosted){
    const {readLetter}=await import('./post-cloud.js')
    cloud=await readLetter(location.hash,preview=>{
      if(main.dataset.gift!=='loading')return
      preview.className='cover-preview'
      preview.alt='已封好的信封'
      stage.appendChild(preview)
      status.textContent='正在准备卡面…'
    })
    if(cloud.compressedPhotos)main.setAttribute('data-thumbnail','')
    get('save').download='OurStory-贺卡.'+(cloud.format||'jpg')
  }
  const cover=cloud?.cover?cloud.cover.then(img=>img?.src):loadImage(cloud?.envelope || enclosed?.dataset.envelope || base+'/envelope.png')
  // A direct letter has already started its cover while preparing the print.
  const wait=cloud?.cover?Math.max(0,850-(performance.now()-started)):850
  const [card,loaded]=await Promise.all([
    loadImage(cloud?.card || enclosed?.dataset.card || base+'/card.png'),
    Promise.race([cover.catch(()=>null),new Promise(r=>setTimeout(r,wait))])
  ])
  const envelope=loaded||fallbackEnvelope
  if(main.dataset.gift!=='loading')return
  enclosed?.remove()
  stage.innerHTML=letterHTML(card,envelope,true)
  get('save').href=card
  const letter=stage.firstElementChild
  if(!loaded)cover.then(src=>{
    if(src){
      letter.querySelectorAll('.pl-lining,.pl-front,.pl-outside,.pl-complete').forEach(img=>img.src=src)
    }
  }).catch(()=>{})
  async function openLetter(){
    const state=main.dataset.gift
    if(state!=='sealed'&&state!=='open')return
    const fromKeyboard=get('unseal')===document.activeElement||get('replay')===document.activeElement
    show('opening','正在拆信…')
    if(state==='open')await animateLetter(letter,false,true)
    try{
      await animateLetter(letter,true)
    }catch{
      await animateLetter(letter,true,true)
    }
    show('open',cloud?.missingStickers?'部分贴纸没能加载。刷新页面可重新取信。':'')
    if(fromKeyboard)get('enlarge').focus({preventScroll:true})
  }
  get('unseal').onclick=get('replay').onclick=openLetter
  stage.onclick=event=>{
    if(main.dataset.gift==='sealed')openLetter()
    else if(main.dataset.gift==='open')viewCard(event)
  }
  show('sealed')
}

get('retry').onclick=()=>location.reload()
if(hosted){
  window.addEventListener('hashchange',()=>location.reload())
}
const hint=setTimeout(()=>{
  if(main.dataset.gift==='loading')show('loading',location.hash.startsWith('#v2.')?'正在连接邮局…':'正在准备卡面，网络较慢时会多等几秒…')
},3500)
const deadline=setTimeout(()=>{
  if(main.dataset.gift==='loading'){
    heading.textContent='取信时间有点长'
    show('error','请换个网络再试，或请对方直接发贺卡图片。')
  }
},22000)
receive().catch(error=>{
  if(main.dataset.gift!=='loading')return
  if(error.message==='paper'){
    heading.textContent='卡纸图片加载失败'
    return show('error','请重试，或点微信右上角「…」在浏览器打开。仍然失败时，可请对方发贺卡图片。')
  }
  if(error.message==='invalid'){
    heading.textContent='收信链接不完整'
    return show('error','请复制完整链接，包括 # 后的内容，再用浏览器打开。')
  }
  const expired=error.message==='expired'
  if(error.message==='crypto'){
    heading.textContent='当前浏览器无法解密'
    return show('error','请复制完整链接，在手机自带浏览器中打开。')
  }
  if(error.message==='layout'){
    heading.textContent='当前设备无法完整排版'
    return show('error','请重试，或请寄件人直接发送贺卡原图。')
  }
  if(!expired&&location.hash.startsWith('#v2.')){
    heading.textContent='暂时取不到这封信'
    return show('error','暂时连不上 7 天邮局。请换个网络重试，或请寄件人直接发贺卡原图。免上传的微信收信码只保留照片缩略图。')
  }
  heading.textContent=expired?'贺卡链接已失效':'暂时无法打开贺卡'
  show('error',expired?'请联系寄件人重新分享。':enclosed?'请确认文件完整，或请寄件人再发一次。':'请检查网络连接，稍后再试。')
}).finally(()=>{clearTimeout(hint);clearTimeout(deadline)})
