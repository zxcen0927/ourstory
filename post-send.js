import {btn,esc,icon} from './views.js'
import {sendLetter,revokeLetter,letterPattern,letterURL} from './post-cloud.js'
import {qrData} from './post-qr.js'

export function remotePanel(p){
  const info=p.remoteLetter,url=letterURL(info)
  const legacy=url&&!letterPattern.test(info.id)
  if(!url||(!legacy&&info.expiresAt<=Date.now())){
    return `<p>${url?'上次的链接已到期。':''}生成后，成品会加密暂存 7 天。<br>双方无需登录，可随时撤销链接。</p>
      ${btn('postRemote',icon('Share2',18)+'生成收信链接和二维码','primary post-next')}`
  }
  const expiry=legacy?'':new Date(info.expiresAt).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})+' 到期'
  return `<div class="post-qr"><img src="${qrData(url)}" alt="异地收信二维码"><div>
    <b>扫码拆信</b><small>${expiry?esc(expiry)+'<br>':''}请只发给收信人</small>
    ${btn('postManage',legacy?'管理旧链接':'撤销链接')}</div></div>
    <div class="post-link"><input readonly aria-label="异地收信链接" value="${esc(url)}">${btn('postRemoteCopy',icon('Copy',16)+'复制')}</div>
    ${navigator.share?btn('postRemoteShare',icon('Share2',18)+'分享收信链接','primary post-next remote-share'):''}`
}

async function copyLink(url,notify){
  try{await navigator.clipboard.writeText(url);notify('已复制完整收信链接')}
  catch{
    const input=document.querySelector('[aria-label="异地收信链接"]')
    input?.focus();input?.select();input?.setSelectionRange(0,url.length)
    notify('请长按收信链接复制')
  }
}

export async function remoteAction(a,p,{sheet,save,render,notify,busy,close}){
  const info=p.remoteLetter,url=letterURL(info)
  const area=document.querySelector('.post-delivery')
  if(!area)return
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
      document.querySelector('[aria-label="异地收信链接"]')?.scrollIntoView({block:'nearest'})
    }
    if(!stored)notify('链接已生成，本机保存失败。请立即复制链接，离开后可能无法撤销。')
  }catch(error){
    if(!area.isConnected)return
    const reason=error.message==='full'?'邮局暂时已满。':!crypto.subtle?'当前浏览器不支持加密。':'暂时连不上邮局，请检查网络后重试。'
    sheet('暂时无法生成链接',`<p>${reason}也可以直接分享贺卡图，或下载带拆信动画的信件文件。</p>
      ${btn('share:'+p.id,'分享贺卡图','primary')}${btn('postFile','下载动态信件','primary muted')}`,{},'share')
  }finally{busy(false,label)}
}
