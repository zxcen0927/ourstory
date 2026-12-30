import {btn,esc,icon} from './views.js'
import {sendLetter,revokeLetter,letterPattern,letterURL} from './post-cloud.js'
import {qrData} from './post-qr.js'
import {directURL} from './post-direct.js'

// A direct code embeds a copy of the card. It must never replace or
// silently inherit the expiry / revocation of a stored link.
const wechat=/MicroMessenger|wxwork/i.test(navigator.userAgent)||
  new URLSearchParams(location.search).get('share')==='wechat'
const directButton=(primary=false,photo=false)=>btn('postDirect',
  icon('Mail',17)+(photo?'免上传微信收信码 · 仅缩略图':'生成微信收信码'),primary?'primary post-next':'remote-lan direct-choice')

function existingLink(info,url,legacy){
  const expiry=legacy?'':new Date(info.expiresAt).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})+' 到期'
  const pixels=!legacy&&Number.isInteger(info.width)&&Number.isInteger(info.height)?info.width+' × '+info.height:''
  return `<div class="post-qr"><img src="${qrData(url)}" alt="异地收信二维码"><div>
    <b>${legacy?'旧版收信链接':pixels?'高清收信码':'7 天收信链接'}</b><small>${pixels?pixels+'<br>':''}${expiry?esc(expiry)+'<br>':''}长按保存二维码<br>请只发给收信人</small>
    ${btn('postManage',legacy?'管理旧链接':'撤销链接')}</div></div>
    <div class="post-link"><input readonly aria-label="异地收信链接" value="${esc(url)}">${btn('postRemoteCopy',icon('Copy',16)+'复制')}</div>
    ${navigator.share?btn('postRemoteShare',icon('Share2',18)+'分享收信链接','primary post-next remote-share'):''}`
}

export function remotePanel(p){
  const info=p.remoteLetter,url=letterURL(info)
  const legacy=url&&!letterPattern.test(info.id)
  const active=url&&(legacy||info.expiresAt>Date.now())
  if(p.photos?.length){
    const hd=active?existingLink(info,url,legacy):`<p class="share-info"><b>${url?'上次的链接已到期':'让对方扫码拆信'}</b>仅加密上传贺卡，原照片留在本机。<br>收信码 7 天有效，可提前撤销。</p>
      ${btn('postRemote',icon('Mail',18)+'生成高清收信码','primary post-next')}`
    return `${hd}
      ${btn('share:'+p.id,icon('Share2',16)+'直接分享贺卡原图','remote-lan print-share')}
      <div class="post-compact">${directButton(false,true)}
        <p>适合快速预览，不过期，无法撤销。</p>
      </div>`
  }
  const cloud=active?existingLink(info,url,legacy):`<p>${url?'上次的链接已到期。':''}成品会加密暂存 7 天，可以提前撤销。<br>${wechat?'需要连接邮局，部分网络可能无法使用。':'寄件人和收信人都无需登录。'}</p>
    ${btn('postRemote',icon('Share2',18)+(wechat?'生成 7 天链接':'生成收信链接和二维码'),'primary post-next')}`
  if(!wechat)return cloud+'<p class="direct-note">发到微信，建议用免上传的收信码。<br>收信码不会过期，发出后无法撤销。</p>'+directButton()
  const label=active?(legacy?'管理旧版链接':'管理已有的 7 天链接'):'其他方式 · 7 天可撤销链接'
  return `<p>免上传，好友扫码即可拆信。<br>收信码不会过期，无法撤销。</p>
    ${directButton(true)}
    ${btn('share:'+p.id,'直接分享贺卡原图','remote-lan')}
    <details class="remote-options"><summary>${label}</summary>${cloud}</details>`
}

async function copyLink(url,notify,input=document.querySelector('[aria-label="异地收信链接"]')){
  try{
    await navigator.clipboard.writeText(url)
    if(input?.closest('dialog'))input.closest('.post-link').querySelector('button').textContent='已复制'
    else notify('已复制完整收信链接')
  }
  catch{
    input?.focus();input?.select();input?.setSelectionRange(0,url.length)
    try{if(document.execCommand('copy'))return notify('已复制完整收信链接')}catch{}
    if(input?.closest('dialog'))input.closest('.post-link').querySelector('button').textContent='请长按复制'
    else notify('请长按收信链接复制')
  }
}

const reasons={
  offline:'设备当前离线。联网后可以重试。',
  network:'当前网络连不上邮局。微信收信码可以直接在手机上生成。',
  'http-403':'收发服务拒绝了本次请求，可以使用免上传的微信收信码。',
  timeout:'寄信超时。请稍后重试，或使用微信收信码。',
  image:'浏览器没能处理这张贺卡图。请先保存原图。',
  crypto:'当前浏览器无法加密贺卡。请先保存贺卡图，或下载动态信件。',
  full:'邮局暂时已满，请稍后再试。',
  response:'收发服务没有返回完整的链接，请稍后重试。',
  size:'这张贺卡的内容太多，放不进微信收信码。可以直接保存贺卡图。'
}

function directPanel(p,area,{sheet,busy,notify}){
  const label='正在本机生成微信收信码…'
  busy(true,label)
  return directURL(p).then(link=>{
    if(!area.isConnected)return
    const width=170
    sheet('微信收信码',`<button type="button" data-act="zoomDirect" class="direct-zoom" aria-expanded="false" aria-label="放大收信码">
        <img class="direct-qr" width="${width}" src="${qrData(link,width)}" alt="微信收信二维码">
        <span>点按放大</span> · 长按发送原图
      </button>
      <p>${p.photos.length?'<strong>仅含照片缩略图。</strong>需要清晰照片，请改用高清收信码。<br>':''}收信码不过期，<strong>无法撤销</strong>。</p>
      <div class="post-link"><input readonly aria-label="备用收信链接" value="${esc(link)}">${btn('copyDirect',icon('Copy',16)+'复制')}</div>`,{
      zoomDirect(){
        const toggle=document.querySelector('.sheet.direct .direct-zoom')
        const expanded=toggle.getAttribute('aria-expanded')!=='true'
        toggle.setAttribute('aria-expanded',String(expanded))
        toggle.setAttribute('aria-label',expanded?'缩小收信码':'放大收信码')
        toggle.querySelector('span').textContent=expanded?'点按缩小':'点按放大'
      },
      copyDirect(){return copyLink(link,notify,document.querySelector('[aria-label="备用收信链接"]'))}
    },'direct')
  }).catch(e=>{
    if(!area.isConnected)return
    sheet('微信收信码未生成',`<p>${reasons[e.message]||'未能制作微信收信码，请先保存贺卡图。'}</p>
      ${btn('share:'+p.id,'分享贺卡图','primary')}${btn('postFile','下载动态信件','primary muted')}`,{},'share')
  }).finally(()=>busy(false,label))
}

export async function remoteAction(a,p,{sheet,save,render,notify,busy,close}){
  const info=p.remoteLetter,url=letterURL(info)
  const area=document.querySelector('.post-delivery')
  if(!area)return
  if(a==='postDirect')return directPanel(p,area,{sheet,busy,notify})
  if(a==='postManage'){
    if(!url)return
    if(!letterPattern.test(info.id)){
      return sheet('管理旧链接',`<p>这封信使用旧版分享服务。请删除原来的 Gist 以停止访问。移除本机记录不会撤销旧链接。</p>
        <a class="remote-go" target="_blank" rel="noopener noreferrer" href="https://gist.github.com/${info.id}">管理原来的 Gist</a>
        ${btn('forgetRemote','移除本机链接记录','primary muted')}`,
        {forgetRemote(){delete p.remoteLetter;save(p);render()}},'share')
    }
    return sheet('撤销收信链接？',`<p>链接和二维码将立即失效。已经打开或另存的贺卡会保留。你可以重新生成链接。</p>
      <div class="pair">${btn('close','取消','primary muted')}${btn('revokeRemote','确认撤销','primary')}</div>`,{
      async revokeRemote(){
        close()
        const label='正在撤销链接…'
        busy(true,label)
        try{
          await revokeLetter(info)
          delete p.remoteLetter
          const stored=await save(p)
          if(area.isConnected)render()
          notify(stored?'收信链接和二维码已撤销':'已撤销，但本机记录更新失败')
        }catch{notify('未能确认撤销，请检查网络后重试')}
        finally{busy(false,label)}
      }
    },'share')
  }
  if(a==='postRemoteCopy'||a==='postRemoteShare'){
    if(!url||info.expiresAt<=Date.now()){render();return notify('链接已失效，请重新生成')}
    if(a==='postRemoteShare'){
      try{await navigator.share({title:'有一封贺卡等你拆开',url});return}
      catch(e){if(e.name==='AbortError')return}
    }
    return copyLink(url,notify)
  }
  if(a!=='postRemote'||(url&&!(info.expiresAt<=Date.now())))return
  const label='正在加密并生成收信链接…'
  busy(true,label)
  try{
    p.remoteLetter=await sendLetter(p)
    delete p.letterPending
    const stored=await save(p)
    if(area.isConnected){
      render()
      const options=document.querySelector('.post-delivery .remote-options')
      if(options)options.open=true
      document.querySelector('[aria-label="异地收信链接"]')?.scrollIntoView({block:'nearest'})
    }
    if(!stored)notify('链接已生成，本机保存失败。请立即复制链接，离开后可能无法撤销。')
  }catch(error){
    if(!area.isConnected)return
    const code=error.message.match(/^http-(\d{3})$/)?.[1]
    const reason=reasons[error.message]||(code?'邮局暂时未能接收贺卡（'+code+'）。':'生成时遇到问题，请重试。')
    const canEncode=error.message!=='crypto'
    if(p.photos?.length){
      const why=['network','timeout','http-403'].includes(error.message)?'暂时连不上邮局。':reason
      return sheet('高清收信码未生成',`<p>${why}直接分享贺卡原图可保留成品清晰度。</p>
        ${btn('share:'+p.id,'分享贺卡原图','primary')}
        ${canEncode?btn('postRemote','重试高清收信码','primary muted'):''}
        ${btn('postFile','下载动态信件','primary muted')}
        ${canEncode?'<p class="direct-note">免上传的微信收信码仅含照片缩略图，发出后无法撤销。</p>'+directButton(false,true):''}`,{},'share')
    }
    sheet('链接未生成',`<p>${reason}</p>
      ${canEncode?directButton(true):''}
      ${canEncode?btn('postRemote','重试 7 天链接','primary muted'):''}
      ${canEncode?'<p class="direct-note">微信收信码无需上传，照片会压缩，发出后无法撤销。</p>':''}
      <div class="pair">${btn('share:'+p.id,'分享贺卡图','primary muted')}${btn('postFile','下载动态信件','primary muted')}</div>`,{},'share')
  }finally{busy(false,label)}
}
