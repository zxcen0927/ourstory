import {s,icon,header,source,esc,photo,btn,ib} from './views.js'
import {project} from './store.js'
import {png} from './media.js'
import {postFonts,preparePostFonts} from './post-fonts.js'
import {board,fontChoices,showStickers,mountStickers} from './post-decorate.js'
import {prepareCutouts} from './post-stickers.js'
import {occasions,papers,envelopes,envURL,paperURL,proofAssets,printPost,limitFor,paperSets,groupFor,isWedding,today,suggestions} from './post-print.js'
import {letterHTML,animateLetter} from './letter.js'
import {downloadLetter} from './post-file.js'
import {qrData} from './post-qr.js'
import {subject,focusThumbnail} from './post-focus.js'
import {arrangePhotos,bindPhotoGestures} from './post-arrange.js'
import {pages,local,finishedImage} from './post-cloud.js'
import {remotePanel,remoteAction} from './post-send.js'
import {thumbnail,templateById,countLabel,samplePost} from './library.js'

const $=q=>document.querySelector(q)
const choice=(a,body,cls,on,label)=>btn(a,body,cls,label,'aria-pressed="'+on+'"')
function art(i,large=false,personal=false){
  // Only the stock thumbnails share an image. Personal previews and exports
  // always use the full artwork and the current project.
  if(pages&&!large&&!personal){
    return `<canvas width="240" height="300" aria-label="${papers[i][0]}贺卡" style="${thumbnail(templateById(1000+i))}"></canvas>`
  }
  return `<canvas width="${large?960:400}" height="${large?1200:500}" data-post-art="${i}" aria-label="${papers[i][0]}贺卡" style="background-image:url('${paperURL(i)}')"></canvas>`
}
const next=(a,t)=>btn(a,t+icon('ArrowRight',19),'primary post-next')
const step=n=>`<ol class="post-progress" aria-label="制作进度">${['选用途','挑模板','写心意','装信封'].map((label,i)=>`<li ${n===i?'aria-current="step"':i<n?'data-done':''}>${label}</li>`).join('')}</ol>`
const face=(i,preview=false)=>`<img ${preview?'loading="lazy" fetchpriority="low"':'fetchpriority="high"'} src="${envURL(i)}" alt="${envelopes[i]}">`
const badge=n=>'<span class="post-badge">'+icon('Check',n)+'</span>'
export const isStationery=(page,p)=>['occasions','catalog','papers','write','envelopes'].includes(page)||(page==='finished'&&p?.post!=null)
export const photoLimit=p=>p.post!=null?limitFor(p.post):p.kind==='card'?1:3
function greeting(i,p){
  if(p?.text&&(p.post===i||!suggestions(p.post).includes(p.text)))return p.text
  return suggestions(i)[0]
}
const occasionOrder=[6,0,1,2,3,4,5]
function choosePurpose(p){
  return `${header('写贺卡',btn('postAll',icon('LayoutGrid',16)+'全部模板','post-all'),p?'postResume':'back')}
    <div class="post-intro">
      <div><em>OurStory Post</em><h2>今天想寄什么？</h2><p>${papers.length} 款贺卡，选个场合开始写吧。</p></div>
      <img src="assets/yi6.png" alt="小忆捧着一封信">
    </div>
    <div class="post-types">${occasionOrder.map(i=>{
      const [title,en]=occasions[i]
      return btn('postType:'+i,
        `<span class="post-stack">${art(paperSets[i][1])}${art(paperSets[i][0])}</span><b>${title}</b><small>${en}<span> · ${paperSets[i].length} 款</span></small>`,
        i===6?'post-type post-featured':'post-type',title)
    }).join('')}</div>`
}
// IDs before this release are still available under All and in existing drafts.
const newRelease=29
const filters=[
  ['全部 '+papers.length,()=>true],
  ['单张照片',i=>limitFor(i)===1],
  ['多图拼贴',i=>limitFor(i)>1],
  ['新款 '+(papers.length-newRelease),i=>i>=newRelease],
  ['免照片',i=>!limitFor(i)]
]
function catalog(){
  return `${header('全部贺卡',btn('postTypes','按用途选'),'postTypes')}
    <div class="post-filter" aria-label="筛选贺卡模板">${[0,3,1,2,4].map(i=>
      choice('postFilter:'+i,filters[i][0],'',i===0,filters[i][0])).join('')}</div>
    ${occasionOrder.map(index=>`<section class="post-shelf"><h2>${occasions[index][0]}</h2>
      <div>${paperSets[index].map(i=>btn('postPick:'+i,art(i)+'<b>'+papers[i][0]+'</b><small>'+capacity(i)+'</small>','',papers[i][0],'data-paper="'+i+'"')).join('')}</div></section>`).join('')}`
}
function filterShelf(n){
  const matches=filters[n][1]
  document.querySelectorAll('.post-filter button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.act==='postFilter:'+n))
  for(const shelf of document.querySelectorAll('.post-shelf')){
    for(const item of shelf.querySelectorAll('[data-paper]')){
      item.hidden=!matches(Number(item.dataset.paper))
    }
    shelf.hidden=!shelf.querySelector('[data-paper]:not([hidden])')
  }
}
function choosePaper(p){
  const i=s.postSelection,group=groupFor(i),ids=paperSets[group],index=ids.indexOf(i)
  const back=history.state?.prev?.startsWith('#/catalog')?'back':'postTypes'
  return `${header(occasions[group][0],btn('postTypes','换用途'),back)}${step(1)}
    <div class="post-display">${art(i,true)}</div>
    <div class="post-turn">
      ${ib('postFlip:'+ids[(index+ids.length-1)%ids.length],'ChevronLeft','上一款','post-prev')}
      <div aria-live="polite"><b>${papers[i][0]}</b><small>${capacity(i)}　·　${index+1} / ${ids.length}</small></div>
      ${ib('postFlip:'+ids[(index+1)%ids.length],'ChevronRight','下一款','post-after')}
    </div>
    <div class="post-choices">${ids.map(k=>choice('postLook:'+k,
      art(k,false,p?.post!=null)+badge(12),'post-choice',i===k,papers[k][0])).join('')}</div>
    <div class="post-bottom">${next('postUse',p?'换成这张':isWedding(i)?'用这张写请柬':'用这张写贺卡')}</div>`
}
const capacity=countLabel
function weddingFields(p){
  const input=(key,label,type='text',length=12)=>`<input type="${type}" data-input="wedding${key}" aria-label="${label}" placeholder="${label}" value="${esc(p['wedding'+key]||'')}" ${type==='text'?'maxlength="'+length+'"':type==='date'?'min="1000-01-01" max="9999-12-31"':''}>`
  return `<fieldset class="post-invite">
    <legend>婚礼信息 <small>可选填</small></legend>
    <div>${input('One','新人姓名一')}<em>&amp;</em>${input('Two','新人姓名二')}</div>
    <div><label>日期${input('Date','婚礼日期','date')}</label><label>时间${input('Time','婚礼时间','time')}</label></div>
    ${input('Place','婚礼地点','text',24)}
  </fieldset>`
}
function editor(p){
  const limit=photoLimit(p),wedding=isWedding(p.post),canZoom=!limit||p.photos.length>0
  const add=btn('pick',icon('ImagePlus',19)+'添加','post-add')
  const slots=p.photos.map((_,i)=>`<span class="post-slot">${btn('pick:'+i,photo(p,i),'','替换照片 '+(i+1))}${ib('delphoto:'+i,'X','移除照片 '+(i+1),'post-remove',13)}</span>`).join('')
  return `${header(wedding?'写婚礼请柬':'写下祝福',btn('save','存草稿'),'postChange')}${step(2)}
    <div class="post-desk">
      <div class="post-proof">
        ${board(btn(canZoom?'postZoom':'pick',art(p.post,true),'post-live',p.photos.length?'拖动照片、双指缩放，点按预览':canZoom?'放大查看':'选择照片'),groupFor(p.post),p.post)}
        <div class="post-meta">
          ${p.photos.length?btn('postArrange',icon('Frame',15)+'<span data-focus-status role="status">'+(p.photos.length>1?'取景排序':'调整照片')+'</span>','post-adjust','调整照片取景和顺序'):'<span data-focus-status role="status">'+(canZoom?papers[p.post][0]:'示例照片 · 待替换')+'</span>'}
          ${canZoom?btn('postInspect',icon('Eye',16)+'预览'):''}
          ${btn('postChange',icon('Replace',14)+'换模板')}
        </div>
      </div>
      <div class="post-tools">
        <div class="post-toolbar">${slots}${canZoom&&p.photos.length<limit?add:''}
          ${p.photos.length?btn('fit:'+(p.fit==='cover'?'contain':'cover'),icon('Frame',15)+(p.fit==='cover'?'显示完整':'铺满相框'),'post-fit'):'<small>'+(limit?'需添加 ':'')+capacity(p.post)+'</small>'}
          ${btn('names',icon('PenLine',15)+'称呼与署名','post-sign')}</div>
        ${p.post===16?`<label class="post-date">纪念日期<input data-input="postDate" type="date" min="1000-01-01" max="9999-12-31" required value="${esc(p.postDate??today())}"></label>`:''}
        ${wedding?weddingFields(p):''}
        <div class="post-note">
          <textarea data-input="text" aria-label="${wedding?'邀请语':'祝福语'}" aria-describedby="post-error" placeholder="写下想说的话…" rows="2" maxlength="72">${esc(p.text)}</textarea>
          <div>${btn('postSuggest',icon('RefreshCw',14)+'换一句')}<small data-count="text">${p.text.length} / 72</small></div>
        </div>
        ${fontChoices(p)}
        <small id="post-error" role="alert"></small>
        <div class="post-bottom">${canZoom?next('postProof','挑选信封'):btn('postProof',icon('ImagePlus',19)+'添加照片','primary post-next')}</div>
      </div>
    </div>`
}
function packaging(p){
  return `${header('挑选信封',btn('save','存草稿'),'postResume')}${step(3)}
    <div class="post-package">${letterHTML(source(p.proof),envURL(p.envelope))}<div class="post-swatch">${face(p.envelope)}</div>
      ${btn('postReadProof',icon('Eye',16)+'查看贺卡','post-read-proof')}</div>
    <div class="post-packing">
      <div class="post-collections" aria-label="信封系列">${['经典款','新款'].map((title,index)=>
        choice('postCollection:'+index,title+' · 8','',index===Number(p.envelope>=8),title)).join('')}</div>
      <div class="post-envs">${envelopes.map((name,i)=>choice('postEnv:'+i,face(i,true)+name+badge(13),'post-env',p.envelope===i,name)).join('')}</div>
      <div class="post-bottom">${btn('postSeal',icon('Mail')+'<span data-seal-label aria-live="polite">装入「'+envelopes[p.envelope]+'」</span>','primary post-next')}</div>
    </div><div class="post-folding" role="status">正在折好你的心意…</div>`
}
const activeLink=p=>p.delivery&&p.delivery.expiresAt>Date.now()?p.delivery:null
function sharing(p){
  if(pages)return remotePanel(p)
  const d=activeLink(p)
  if(!d&&local)return remotePanel(p)+btn('postLink','生成同一局域网链接 · 24 小时','remote-lan')
  if(!d)return `<p>生成链接后，持有链接的人可以查看成品。<br>有效期 24 小时，关闭服务后失效。</p>
    ${btn('postLink',icon('Share2',18)+'生成分享链接和二维码','primary post-next')}`
  return `<div class="post-qr"><img src="${qrData(d.url)}" alt="收信二维码"><div>
    <b>${d.lan?'同一局域网内扫码':'扫码拆信'}</b>
    <small>${new Date(d.expiresAt).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})} 到期，关闭服务后失效</small>
    ${btn('postRevoke','撤销链接')}</div></div>
    <div class="post-link"><input readonly aria-label="分享链接" value="${esc(d.url)}">${btn('postCopy',icon('Copy',16)+'复制')}</div>
    ${d.lan?'<div class="remote-also">'+remotePanel(p)+'</div>':''}`
}
function finished(p){
  return `${header('贺卡已封好',btn('again','重新编辑'),'go:works')}
    <div class="post-sealed"><em>With love</em>
      ${btn('postOpen',face(p.envelope),'post-parcel','拆开预览')}
      ${btn('postOpen',icon('MailOpen',17)+'拆开预览','post-preview')}
    </div>
    <div class="post-delivery">${sharing(p)}</div>
    <div class="post-exports">${btn('postFile',icon('Mail',17)+'下载动态信件')}${btn('download:'+p.id,icon('Download',17)+'保存贺卡图')}</div>
    <small class="post-offline">动态信件可作为文件发送，用浏览器打开即可拆信。</small>
    ${btn('go:works','我的作品 '+icon('ChevronRight',15),'post-works')}`
}
export function postView(p){
  return '<section class="post-wrap wrap">'+({occasions:choosePurpose,catalog,papers:choosePaper,write:editor,envelopes:packaging,finished})[s.page](p)+'</section>'
}
let current
export function startFraming(canvas,art,p,save,redraw=repaintPost){
  p.framing=p.photos.map((_,i)=>p.framing?.[i]||{})
  const job=current={canvas,art,project:p,redraw}
  bindPhotoGestures(job,save,redraw)
  job.paste=mountStickers(job,save)
  redraw()
  const status=$('[data-focus-status]')
  const label=status.textContent
  const thumbs=document.querySelectorAll('.post-slot .pic')
  const live=()=>current===job&&canvas.isConnected
  const jobs=p.photos.flatMap((file,i)=>{
    if('face' in p.framing[i]){
      if(thumbs[i])focusThumbnail(thumbs[i],art.images[i],p.framing[i].face)
      return []
    }
    return [subject(file,art.images[i]).then(face=>{
      if(!live()||p.photos[i]!==file)return
      p.framing[i].face=face
      if(thumbs[i])focusThumbnail(thumbs[i],art.images[i],face)
      redraw()
      job.onFace?.(i,face)
    })]
  })
  if(!jobs.length)return
  job.pending=true
  status.textContent='自动取景中…'
  status.dataset.framingPending=''
  job.ready=Promise.all(jobs).then(()=>{
    job.pending=false
    if(!live())return
    status.textContent=label
    delete status.dataset.framingPending
    save(p)
  })
}
export async function finishFraming(busy){
  const job=current
  if(!job?.pending)return true
  busy(true,'正在自动取景…')
  try{await job.ready}finally{busy(false,'正在自动取景…')}
  return job===current&&job.canvas.isConnected
}
export function repaintPost(){
  const c=$('.post-live canvas')
  if(!current||current.canvas!==c)return false
  const valid=printPost(c,current.project,current.art)
  $('#post-error').textContent=valid?'':'文字排不下了，减少换行或缩短祝福试试。'
  $('[data-input=text]').setAttribute('aria-invalid',String(!valid))
  return valid
}
// Keep gestures on the small live canvas. Repaint the original photo layers,
// masks and lettering at print resolution instead of enlarging its pixels.
async function makeProof({canvas,project,art}){
  if(project.photos.length&&limitFor(project.post)){
    const c=document.createElement('canvas')
    try{
      c.width=navigator.deviceMemory<=2?1344:1680
      c.height=c.width*5/4
      const ctx=c.getContext('2d')
      if(ctx&&printPost(c,project,art)&&!ctx.isContextLost?.()){
        const proof=await png(c)
        if(proof.size&&!ctx.isContextLost?.())return {proof,width:c.width,height:c.height}
      }
    }catch{
      // Some mobile browsers reject another large canvas or its PNG encoding.
      // The validated live drawing is still usable in that case.
    }finally{c.width=c.height=1}
  }
  return {proof:await png(canvas),width:canvas.width,height:canvas.height}
}
// The legacy same-LAN endpoint accepts exactly 960 × 1200 PNGs. Only
// downsample its request body, never the saved or remotely shared print.
async function lanPrint(p){
  if(!(p.printWidth>960))return p.output
  const image=await finishedImage(p.output),c=document.createElement('canvas')
  try{
    c.width=960;c.height=1200
    const ctx=c.getContext('2d')
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(image,0,0,c.width,c.height)
    return await png(c)
  }finally{c.width=c.height=1}
}
export function mountPost(p,notify,save,render){
  current=null
  const parcel=$('.post-parcel img')
  if(parcel){
    parcel.onerror=()=>{parcel.style.visibility='hidden'}
    if(parcel.complete&&!parcel.naturalWidth)parcel.onerror()
  }
  if(s.page==='finished'&&activeLink(p)){
    const delivery=p.delivery,el=$('.post-delivery')
    fetch('/gift/'+delivery.token+'/card.png',{method:'HEAD',cache:'no-store'}).then(r=>{
      if(r.status===404&&p.delivery===delivery&&el.isConnected){
        delete p.delivery;save(p);render();notify('旧链接已失效，可以重新生成')
      }
    }).catch(()=>{})
  }
  if(s.page==='catalog'){
    filterShelf(history.state?.shelfFilter||0)
    const y=history.state?.shelfY
    if(y)requestAnimationFrame(()=>{if(s.page==='catalog')window.scrollTo(0,y)})
  }
  if(s.page==='write'){
    const font=$('.post-font[aria-pressed=true]')
    if(font){
      const row=font.parentElement
      row.scrollLeft=font.getBoundingClientRect().left-row.getBoundingClientRect().left-(row.clientWidth-font.offsetWidth)/2
    }
  }
  if(s.page==='envelopes')showCollection(Number(p.envelope>=8))
  const stage=$('.post-display')
  if(stage){
    let start
    stage.onpointerdown=e=>{start=e;stage.setPointerCapture(e.pointerId)}
    stage.onpointerup=e=>{
      if(!start||e.pointerId!==start.pointerId)return
      const dx=e.clientX-start.clientX,dy=e.clientY-start.clientY
      if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.3)$(dx<0?'.post-after':'.post-prev').click()
      start=null
    }
    stage.onpointercancel=()=>{start=null}
  }
  for(const canvas of document.querySelectorAll('[data-post-art]')){
    const i=+canvas.dataset.postArt,editor=s.page==='write'
    const compare=s.page==='papers'&&p?.post!=null
    const model=editor?p:compare?{...p,post:i,text:greeting(i,p)}:samplePost(i)
    const photos=editor||compare?p.photos.slice(0,limitFor(i)).map(source):[]
    Promise.all([proofAssets(i,photos,model.font),prepareCutouts(model.stickers)]).then(([art])=>{
      if(!canvas.isConnected)return
      if(editor)startFraming(canvas,art,p,save)
      else printPost(canvas,model,art)
    }).catch(()=>{if(canvas.isConnected)notify('纸张、照片或贴纸未能载入，请刷新后重试')})
  }
}
function showCollection(index){
  document.querySelectorAll('.post-collections button').forEach((el,i)=>el.setAttribute('aria-pressed',i===index))
  document.querySelectorAll('.post-env').forEach((el,i)=>el.hidden=Number(i>=8)!==index)
}
export async function revokePost(p){
  const d=activeLink(p)
  if(!d)return
  const r=await fetch('/api/cards/'+d.token,{method:'DELETE',headers:{Authorization:'Bearer '+d.secret}})
  if(!r.ok&&r.status!==404&&r.status!==410)throw Error('撤销失败')
  delete p.delivery
}
export async function postAction(a,n,p,api){
  const {go,save,render,close,busy,notify,confirmAction,pick,sheet,complete}=api
  switch(a){
    case 'postResume':return go('write',p)
    case 'postTypes':return go('occasions',p)
    case 'postType':return go('papers',p,p&&groupFor(p.post)===n?p.post:paperSets[n][0])
    case 'postAll':return go('catalog',p)
    case 'postPick':
      history.replaceState({...history.state,shelfY:window.scrollY},'')
      return go('papers',p,n)
    case 'postFilter':
      history.replaceState({...history.state,shelfFilter:n,shelfY:0},'')
      filterShelf(n)
      window.scrollTo(0,0)
      return
    case 'postChange':return go('papers',p,p.post)
    case 'postFlip':case 'postLook':
      s.postSelection=n
      history.replaceState(history.state,'','#/papers/'+(p?.id||'new')+'/'+n)
      return render()
    case 'postStart':case 'postUse':{
      const i=a==='postStart'?n:s.postSelection,group=occasions[groupFor(i)]
      const use=()=>{
        const x=p||project(group[2])
        x.text=greeting(i,p)
        if(i===16)x.postDate??=today()
        x.post=i;x.template=group[2];x.name=papers[i][0];x.font??=0
        x.envelope=papers[i][6];x.step='write';delete x.proof
        x.photos=x.photos.slice(0,limitFor(i))
        x.framing=x.framing?.slice(0,x.photos.length)
        save(x);go('write',x)
      }
      if(p?.photos.length&&!limitFor(i))return confirmAction('换成无照片模板？','草稿中的照片会移除，原文件不受影响。',use,'换模板')
      if(p&&p.photos.length>limitFor(i))return confirmAction('新模板可放 '+limitFor(i)+' 张照片','保留前 '+limitFor(i)+' 张，其他照片会从这份草稿中移除。原文件不受影响。',use,'换模板')
      return use()
    }
    case 'postSuggest':{
      const lines=suggestions(p.post),idx=lines.indexOf(p.text)
      const use=()=>{
        const input=$('.post-note textarea')
        input.value=lines[(idx+1)%lines.length]
        input.dispatchEvent(new Event('input',{bubbles:true}))
      }
      if(p.text.trim()&&idx<0)return confirmAction('替换祝福语？','你写的文字会被新句子替换。',use,'换一句')
      return use()
    }
    case 'postStickers':return showStickers(sheet,p)
    case 'postPaste':
      if(!current?.canvas.isConnected||current.project!==p)return notify('正在准备卡面，请稍候再贴')
      return current.paste(n,notify)
    case 'postFont':{
      const canvas=current?.canvas
      if(!postFonts[n])return
      const message='正在载入字体…'
      busy(true,message)
      try{
        const ready=await Promise.race([preparePostFonts(n,isWedding(p.post)),new Promise(r=>setTimeout(()=>r(false),12000))])
        if(!ready)return notify('字体未能载入，请稍后重试')
      }finally{busy(false,message)}
      if(canvas&&!canvas.isConnected)return
      p.font=n;save()
      document.querySelectorAll('.post-font').forEach((el,i)=>el.setAttribute('aria-pressed',i===n))
      return current?.redraw?.()??repaintPost()
    }
    case 'postArrange':
      if(!current||!current.canvas.isConnected)return notify('正在准备照片，请稍候')
      return arrangePhotos(current,api)
    case 'postProof':case 'postInspect':case 'postZoom':{
      if(photoLimit(p)&&!p.photos.length)return pick()
      const text=$('[data-input=text]')
      const date=$('[data-input=postDate]')
      if(date&&!date.reportValidity())return
      for(const el of document.querySelectorAll('.post-invite input'))if(!el.reportValidity())return
      if(!p.text.trim()){text.focus();return notify('请写下祝福，或点「换一句」')}
      if(!current)return notify('正在准备纸张，请稍候')
      if(!await finishFraming(busy))return
      if(!repaintPost()){text.focus();return}
      const c=current.canvas
      busy(true)
      try{
        const {proof,width,height}=await makeProof(current)
        if(!c.isConnected)return
        if(a==='postZoom'||a==='postInspect')return sheet('贺卡预览','<img class="post-zoom" src="'+source(proof)+'" alt="贺卡预览">'+btn('close','继续编辑','primary'),{},'viewer')
        p.proof=proof;p.printWidth=width;p.printHeight=height
        go('envelopes',p)
      }finally{busy(false)}
      return
    }
    case 'postReadProof':return sheet('贺卡预览','<img class="post-zoom" src="'+source(p.proof)+'" alt="贺卡预览">'+btn('close','继续选信封','primary'),{},'viewer')
    case 'postCollection':return showCollection(n)
    case 'postEnv':{
      if(p.envelope===n)return
      p.envelope=n;save(p)
      const root=$('.post-package')
      for(const img of root.querySelectorAll('.pl-lining,.pl-front,.pl-outside,.pl-complete'))img.src=envURL(n)
      root.querySelector('.post-swatch').innerHTML=face(n)
      $('[data-seal-label]').textContent='装入「'+envelopes[n]+'」'
      document.querySelectorAll('.post-env').forEach((el,i)=>el.setAttribute('aria-pressed',i===n))
      return
    }
    case 'postSeal':{
      const root=$('.post-letter')
      if(!root||root.dataset.post==='moving')return
      const wrap=root.closest('.post-wrap')
      wrap.classList.add('is-folding')
      root.scrollIntoView({block:'center',behavior:'instant'})
      busy(true)
      try{
        if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
          await Promise.allSettled(root.getAnimations().map(motion=>motion.finished))
        }
        if(!root.isConnected)return
        await animateLetter(root)
        if(root.isConnected){
          const proof=p.proof;delete p.proof
          await complete(p,proof)
        }
      }finally{busy(false);wrap.classList.remove('is-folding')}
      return
    }
    case 'postOpen':{
      const replay=async()=>{
        const el=$('#modal .post-letter')
        if(el.dataset.post!=='moving')await animateLetter(el,el.dataset.post==='sealed')
      }
      sheet('收信预览',letterHTML(source(p.output),envURL(p.envelope),true)+btn('postReplay','折起 / 展开','primary'),{postReplay:replay},'postReader')
      return replay()
    }
    case 'postFile':
      try{await downloadLetter(p)}catch{notify('动态信件下载失败，请先保存贺卡图')}
      return
    case 'postRemote':case 'postRemoteCopy':case 'postRemoteShare':case 'postManage':case 'postDirect':
      return remoteAction(a,p,api)
    case 'postLink':{
      if(pages)return
      const el=$('.post-delivery')
      busy(true,'正在生成链接…')
      try{
        const r=await fetch('/api/cards?envelope='+p.envelope,{method:'POST',headers:{'Content-Type':'image/png'},body:await lanPrint(p)})
        if(r.status===404)return notify('当前服务版本较早，重启 OurStory 或下载动态信件')
        const d=await r.json()
        if(r.status===400&&p.envelope>=4&&d.error==='请选择信封。')return notify('旧版分享服务暂不支持这款信封，请重新启动 OurStory 或下载动态信件')
        if(!r.ok)return notify(d.error||'链接暂不可用，请下载动态信件')
        p.delivery=d
        await save(p)
        if(el.isConnected)render()
      }catch{notify('暂时不能生成链接，可以下载动态信件发送')}
      finally{busy(false,'正在生成链接…')}
      return
    }
    case 'postCopy':{
      if(!activeLink(p)){render();return notify('链接已过期，请重新生成')}
      try{await navigator.clipboard.writeText(p.delivery.url);notify('已复制收信链接')}
      catch{$('.post-link input').select();notify('已选中链接，请手动复制')}
      return
    }
    case 'postRevoke':return confirmAction('撤销分享链接？','链接和二维码将一起失效，已下载的副本会保留。',async()=>{
      try{await revokePost(p);await save(p);render();notify('已撤销分享')}catch{notify('连接失败，请稍后再撤销')}
    },'撤销链接')
  }
}
