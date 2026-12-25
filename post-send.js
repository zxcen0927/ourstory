import {btn,esc,icon} from './views.js'
import {pages,local,packLetter,readURL,gistAddress,gistPattern,fetchLetter} from './post-cloud.js'
import {qrData} from './post-qr.js'

const publisher='http://127.0.0.1:4186'
const canPublish=local&&!pages&&location.port==='4176'&&location.hostname==='127.0.0.1'
export function remotePanel(p){
  const info=p.remoteLetter
  if(!info||!gistPattern.test(info.id)){
    return `<p>收信人用手机流量也能拆信，无需登录。<br>寄件人需使用 GitHub 保存加密后的贺卡。</p>
      ${btn('postRemote',icon('Share2',18)+(p.letterPending?'继续生成异地链接':'生成异地收信链接'),'primary post-next')}`
  }
  const url=readURL()+'#'+(info.owner?info.owner+'.':'')+info.id+'.'+info.key
  return `<div class="post-qr"><img src="${qrData(url)}" alt="异地收信二维码"><div>
    <b>扫码拆信</b><small>持有完整链接的人都能查看。请只发给收信人。</small>
    ${btn('postManage','管理异地链接')}</div></div>
    <div class="post-link"><input readonly aria-label="异地收信链接" value="${esc(url)}">${btn('postRemoteCopy',icon('Copy',16)+'复制')}</div>`
}

export async function remoteAction(a,p,{sheet,save,render,notify,busy,close}){
  if(a==='postManage'){
    return sheet('管理异地链接',`<p>如需停止分享，请在 GitHub 删除对应的 Gist。已保存的副本会保留。仅移除本机记录不会撤销链接。</p>
      <a class="remote-go" target="_blank" rel="noopener noreferrer" href="https://gist.github.com/${p.remoteLetter.id}">在 GitHub 管理 ↗</a>
      ${btn('forgetRemote','移除本机链接记录','primary muted')}`,
      {forgetRemote(){delete p.remoteLetter;save(p);render()}},'share')
  }
  if(a==='postRemoteCopy'){
    const input=document.querySelector('[aria-label="异地收信链接"]')
    try{await navigator.clipboard.writeText(input.value);notify('已复制完整收信链接')}
    catch{input.select();notify('已选中链接，请手动复制')}
    return
  }
  const area=document.querySelector('.post-delivery')
  const store=async (id,owner)=>{
    if(!gistPattern.test(id)||!p.letterPending)return
    p.remoteLetter={id,owner,key:p.letterPending.key}
    delete p.letterPending
    const stored=await save(p)
    if(area.isConnected)render()
    if(!stored)notify('请立即复制收信链接，本机没有保存成功')
  }
  if(!p.letterPending){
    busy(true,'正在本机加密贺卡…')
    try{
      p.letterPending=await packLetter(p)
      await save(p)
    }catch{notify('无法加密，请下载动态信件。');return}
    finally{busy(false,'正在本机加密贺卡…')}
  }
  if(!area.isConnected)return
  const {content}=p.letterPending
  const fallback=()=>{
    sheet('生成异地链接',`<div class="remote-steps">
      <p>1. 复制加密内容。只包含这张贺卡和信封编号。</p>
      ${btn('copyPayload','复制加密内容','primary muted')}
      <textarea readonly hidden aria-label="加密内容"></textarea>
      <p>2. 登录 GitHub，粘贴到大文本框，选择 <b>Create secret gist</b>。</p>
      <a class="remote-go" target="_blank" rel="noopener noreferrer" href="https://gist.github.com/">打开 GitHub Gist ↗</a>
      <p>3. 将保存后的 Gist 网页地址粘贴到这里。</p>
      <input type="url" aria-label="Gist 地址" autocomplete="off" spellcheck="false" placeholder="https://gist.github.com/…">
      <small role="status">内容保留至你删除 Gist。收信人无需登录。</small>
      ${btn('finishRemote','生成链接与二维码','primary')}
    </div>`,{
      async copyPayload(){
        const root=document.querySelector('.remote-steps')
        try{
          await navigator.clipboard.writeText(content)
          root.querySelector('[data-act=copyPayload]').textContent='已复制，下一步打开 GitHub'
        }catch{
          const ta=root.querySelector('textarea')
          ta.hidden=false;ta.value=content;ta.select()
          root.querySelector('small').textContent='请手动复制选中的全部加密内容。'
        }
      },
      async finishRemote(){
        const root=document.querySelector('.remote-steps')
        const status=root.querySelector('small'),address=gistAddress(root.querySelector('input').value)
        if(!address){status.textContent='请填写已保存的 gist.github.com 网页地址。';return}
        const {id,owner}=address
        const finish=root.querySelector('[data-act=finishRemote]')
        finish.disabled=true
        try{
          if(pages){
            status.textContent='正在核对贺卡…'
            if(await fetchLetter(id,owner)!==content){
              status.textContent='这份 Gist 与当前贺卡不匹配，请检查复制内容。'
              return
            }
          }
          if(root.isConnected)await store(id,owner)
        }catch{status.textContent='暂时读不到贺卡，请确认已保存 Gist，稍后重试。'}
        finally{finish.disabled=false}
      }
    },'share')
  }
  if(!canPublish)return fallback()
  let child
  function message(e){
    if(e.origin!==publisher||e.source!==child)return
    if(e.data==='ourstory-ready')child.postMessage({content},publisher)
    if(gistPattern.test(e.data?.id||'')){
      window.removeEventListener('message',message)
      store(e.data.id,'zxcen0927')
    }
  }
  sheet('异地分享',`<p>在下一页确认后，会用这台电脑登录的 GitHub 账号保存一份加密的贺卡。完整链接可直接拆信，内容保留至你删除对应的 Gist。</p>
    ${btn('sendWithCLI','打开本机发布窗口','primary')}
    <p>窗口打不开时，请运行「启动 GitHub 发信.cmd」，或使用手动方式。</p>
    ${btn('manualRemote','手动使用 GitHub Gist','primary muted')}`,{
    sendWithCLI(){
      window.addEventListener('message',message)
      child=window.open(publisher+'/','_blank')
      if(!child)notify('请允许弹窗，或使用手动方式')
    },
    manualRemote:fallback,
    destroy(){window.removeEventListener('message',message)}
  },'share')
}
