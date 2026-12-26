import {letterHTML,animateLetter} from './letter.js'

const get=id=>document.getElementById(id)
const main=document.querySelector('main')
const heading=document.querySelector('h1')
const stage=get('stage')
const status=get('status')
const enclosed=get('enclosed')

function show(state,message=''){
  main.dataset.gift=state
  get('unseal').hidden=state!=='sealed'
  get('save').hidden=get('replay').hidden=state!=='open'
  get('retry').hidden=state!=='error'
  status.textContent=message
  status.hidden=!message
}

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
  // Static Pages uses a fragment. The LAN viewer and downloaded HTML keep
  // their existing paths and never import the online module.
  let cloud
  if(!enclosed&&base.endsWith('/gift.html')){
    const {readLetter}=await import('./post-cloud.js')
    cloud=await readLetter(location.hash)
    get('save').download='OurStory-贺卡.'+(cloud.format||'jpg')
  }
  const [card,envelope]=await Promise.all([
    loadImage(cloud?.card || enclosed?.dataset.card || base+'/card.png'),
    loadImage(cloud?.envelope || enclosed?.dataset.envelope || base+'/envelope.png')
  ])
  enclosed?.remove()
  stage.innerHTML=letterHTML(card,envelope,true)
  get('save').href=card
  const letter=stage.firstElementChild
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
    show('open')
    if(fromKeyboard)get('save').focus({preventScroll:true})
  }
  get('unseal').onclick=get('replay').onclick=openLetter
  stage.onclick=()=>{if(main.dataset.gift==='sealed')openLetter()}
  show('sealed')
}

get('retry').onclick=()=>location.reload()
if(!enclosed&&location.pathname.endsWith('/gift.html')){
  window.addEventListener('hashchange',()=>location.reload())
}
receive().catch(error=>{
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
    return show('error','可以稍后重试，或请寄件人打开原贺卡，点「生成微信收信码」再发给你。')
  }
  heading.textContent=expired?'贺卡链接已失效':'暂时无法打开贺卡'
  show('error',expired?'请联系寄件人重新分享。':enclosed?'请确认文件完整，或请寄件人再发一次。':'请检查网络连接，稍后再试。')
})
