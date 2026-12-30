import {prefs,project,designs,kinds,put,remove,readAll,uid,question,captions} from './store.js'
import {view,s,examples,featured} from './views.js'
import {centerLibraryFilter,mountGallery,bindGallery,turnReel,flipBook,jumpTo,toggleChapters,settleDeck} from './gallery.js'
import {source,dispose,icon,btn,pill,ib,esc,field,photo,results,navigation,phrases} from './views.js'
import {classicWords} from './post-words.js'
import {sheetMarkup,choiceRow,toolRow as row,snapshot,goodbye,threePrints,recipientGrid,notes} from './sheets.js'
import {encode,photoFile,png,loadImage,drawCard,frame,sceneSources} from './media.js'
import {papers} from './post-print.js'
import {revokeLetter} from './post-cloud.js'
import {postAction,isStationery,postView,mountPost,repaintPost,photoLimit,revokePost,startFraming,finishFraming} from './post.js'
import {uiType,prepareType} from './typography.js'
import {prepareEditorFonts} from './post-fonts.js'
import {prepareCutouts} from './post-stickers.js'
import {templateById,previewGroup,cardCount,thumbnail,renderPrint} from './library.js'

import {beforeRender,afterRender,sheetIn} from './motion.js'
const hosted=!!document.querySelector('meta[name="ourstory-host"]')
if('serviceWorker' in navigator && location.protocol!=='file:' && !hosted){
  navigator.serviceWorker.register('./sw.js').catch(()=>console.warn('当前浏览器未启用离线缓存'))
}
const $=sel=>document.querySelector(sel)
const modal=$('#modal'),app=$('#app'),input=$('#upload')
let p,t,job,popup,cardImage,replaceAt,toastTimer,renderId=0
// Reflow fixed-height artwork on text-only zoom as well as narrow screens.
const fontSizeChanged=()=>document.documentElement.classList.toggle('largeType',$('#typeMeasure').offsetWidth>=19)
fontSizeChanged()
if(window.ResizeObserver)new ResizeObserver(fontSizeChanged).observe($('#typeMeasure'))
else window.addEventListener('resize',fontSizeChanged)
const unsaved=s.unsaved
function busy(active,label=''){
  app.inert=active
  app.setAttribute('aria-busy',String(active))
  if(active&&label)notify(label)
  else if($('#toast').textContent===label)$('#toast').classList.remove('show')
}
function notify(message){
  clearTimeout(toastTimer)
  $('#toast').textContent=message
  $('#toast').classList.add('show')
  toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3000)
}
function close(){
  if(modal.close)modal.close()
  else modal.removeAttribute('open')
  modal.innerHTML=''
  popup?.destroy?.()
  popup=null
}
function sheet(title,html,actions={},kind='note',illustration=''){
  close()
  modal.className='sheet '+kind
  modal.innerHTML=sheetMarkup(title,html,kind,illustration)
  modal.scrollTop=0
  popup=actions
  if(modal.showModal)modal.showModal()
  else modal.setAttribute('open','')
  sheetIn(modal)
}
modal.oncancel=e=>{e.preventDefault();close()}
modal.onclick=e=>{if(e.target===modal && !modal.contains(document.elementFromPoint(e.clientX,e.clientY)?.parentNode)){
  const b=modal.getBoundingClientRect()
  if(e.clientY<b.top||e.clientY>b.bottom||e.clientX<b.left||e.clientX>b.right)close()
}}
function confirmAction(title,desc,callback,ok='确定',kind='confirm',illustration=''){
  sheet(title,`<p>${esc(desc)}</p><div class="pair">${btn('close','取消','primary muted')}${btn('ok',ok,'primary')}</div>`,{ok(){close();return callback()}},kind,illustration)
}
async function persist(x){
  try{await put(x);unsaved.delete(x.id);return true}
  catch{unsaved.add(x.id);notify('本机存储失败，请腾出空间后重新保存');return false}
  finally{document.body.classList.toggle('storageError',!!unsaved.size)}
}
function save(x=p){
  x.time=Date.now()
  s.items=[x,...s.items.filter(y=>x.id!==y.id)]
  return persist(x)
}
window.onbeforeunload=e=>{if(unsaved.size){e.preventDefault();e.returnValue=true}}
function track(d){
  if(!prefs.record)return
  prefs.history=[d.id,...prefs.history.filter(i=>i!==d.id)]
  persist(prefs)
}
function reset(){s.query='';s.format='全部';s.filter='推荐'}
function go(page,x=null,idx=null,replace=false){
  if(!replace&&['templates','history','favorites'].includes(s.page)){
    history.replaceState({...history.state,shelfScroll:window.scrollY,wrapScroll:$('.wrap')?.scrollTop||0},'')
  }
  if(['templates','favorites','history'].includes(page))reset()
  if(page==='works')s.work='全部'
  const hash='#/'+page+(x?'/'+x.id:idx!=null?'/new':'')+(idx!=null?'/'+idx:'')
  const state={prev:location.hash}
  history[replace?'replaceState':'pushState'](replace?history.state:state,'',hash)
  route(x)
}
function route(x){
  if(job){job.abort();job=null}
  const [page,id,idx]=location.hash.slice(2).split('/')
  p=x||s.items.find(x=>x.id===id)
  if(page==='preview'){
    t=templateById(idx)
    if(!t&&p)t=templateById(p.template)||designs[p.kind==='card'?2:0]
    if(!t)return go('templates',null,null,true)
  }else t=designs[idx]||designs[p?.template]
  if(page==='papers')s.postSelection=Number.isInteger(+idx)&&+idx>=0&&+idx<papers.length?+idx:0
  const outer=['occasions','catalog','papers','home','templates','create','works','me','history','favorites']
  if(['papers','catalog','occasions'].includes(page)&&p&&(p.post==null||p.output))return go(p.output?'finished':p.step,p,null,true)
  if(page==='preview'&&t){
    track(t)
  }else if(!outer.includes(page)){
    if(!p)return go('home',null,null,true)
    if(p.output&&page!=='finished')return go('finished',p,null,true)
    if(!p.output){
      if(p.post!=null && !(page==='write'||page==='envelopes'&&p.proof))return go('write',p,null,true)
      const valid=[...(p.post!=null?['write','envelopes']:[]),'photos',...(p.photos.length?(p.kind==='card'?['card']:['chat','summary','board']):[])]
      if(!valid.includes(page))return go('photos',p,null,true)
    }
  }
  s.page=page
  if(page==='write')delete p.proof
  if(p&&!p.output&&!['preview','occasions','catalog','papers'].includes(page)&&page!==p.step){
    p.step=page
    if(s.items.includes(p)||p.photos.length)save()
  }
  render(true)
}
window.onpopstate=()=>{
  route()
  const state=history.state
  if(state&&['templates','history','favorites'].includes(s.page)){
    if(state.shelfScroll)window.scrollTo(0,state.shelfScroll)
    if(state.wrapScroll)$('.wrap').scrollTop=state.wrapScroll
  }
}
function render(top=false,swap=null){
  close()
  const active=document.activeElement
  const actionKey=active?.dataset.act
  const oldScroll=$('.wrap')?.scrollTop||0
  const previous=beforeRender(app)
  if(top)$('#toast').classList.remove('show')
  const marker=++renderId
  dispose();cardImage=null
  const post=isStationery(s.page,p)
  const light=post||['templates','works','favorites','history','photos','card','chat','summary','board','generating'].includes(s.page)
  const nav=navigation()
  app.className=(post?'postRoom post-'+s.page:s.page)+(light?' lightpage':' night')+(nav?' withNav':'')
  app.innerHTML=post?postView(p):view(p,t)+nav
  if(post)mountPost(p,notify,save,render)
  mountGallery(app)
  if(s.page==='preview'&&t.kind==='card')showPrint()
  const heading=app.querySelector('h1,[role="heading"]')
  document.title=(s.page==='home'?'OurStory · 把回忆做成礼物':(heading?.textContent.trim()||'故事')+' · OurStory')
  if(heading)heading.tabIndex=-1
  if(top)heading?.focus({preventScroll:true})
  else{
    if(oldScroll&&$('.wrap'))$('.wrap').scrollTop=oldScroll
    const target=actionKey&&Array.from(app.querySelectorAll('[data-act]')).find(b=>b.dataset.act===actionKey)
    if(target)target.focus({preventScroll:true})
    else if(actionKey)heading?.focus({preventScroll:true})
  }
  $('meta[name="theme-color"]').content=s.page==='chat'?'#e5e7ff':s.page==='me'?'#c8bfdf':s.page==='templates'?'#242344':s.page==='works'?'#d9d3ef':s.page==='create'?'#24203f':light?'#fbf8f2':'#262d50'
  if(top)window.scrollTo(0,0)
  if(s.page==='chat'){
    const log=$('.bubbles')
    log.onscroll=()=>log.classList.toggle('hasPast',log.scrollTop>2)
    showLatestQuestion()
  }
  if(s.page==='card')Promise.all([loadImage(source(p.photos[0])),prepareEditorFonts(p.font??2),prepareCutouts(p.stickers)]).then(([im])=>{
    if(renderId===marker){
      cardImage=im
      startFraming($('#card'),{images:[im]},p,save,paint)
    }
  }).catch(()=>notify('照片读取失败，请换一张照片。'))
  if(s.page!=='templates'&&$('.chips.scroll'))$('.chips.scroll .solid')?.scrollIntoView({block:'nearest',inline:'center'})
  if(s.page==='templates')centerLibraryFilter(app)
  afterRender(previous,s.page,swap)
}
function showLatestQuestion(){
  const log=$('.bubbles')
  if(log)log.scrollTop=log.scrollHeight
}
window.addEventListener('resize',showLatestQuestion)
function paint(){
  if(!cardImage||!$('#card'))return false
  const ok=drawCard($('#card'),p,cardImage)
  const ta=$('[data-input="text"]')
  ta.setAttribute('aria-describedby','warning')
  if(!p.text.trim()&&ta.getAttribute('aria-invalid')==='true'&&$('#warning').textContent.startsWith('请先写'))return false
  ta.setAttribute('aria-invalid',String(!ok))
  $('#warning').textContent=ok?'':'换行过多，减少换行后即可导出。'
  return ok
}
function back(){
  if(s.page==='chat'&&p.turn){p.turn--;save();render();return}
  if(s.page==='board')return go('summary',p)
  if(s.page==='summary'){p.turn=Math.max(0,p.answers.length-1);return go('chat',p)}
  if(['card','chat'].includes(s.page))return go('photos',p)
  if(s.page==='photos'&&p.returnBoard&&p.photos.length){p.returnBoard=false;return go('board',p)}
  if(s.page==='photos'){
    const prev=history.state?.prev||''
    if(/^#\/(home|create|works|templates|me|preview)(\/|$)/.test(prev))return history.back()
    return go(p.photos.length?'works':'create')
  }
  if(s.page==='preview'&&p)return go(p.step,p,null,true)
  if(history.state?.prev)history.back()
  else go(s.page==='preview'?'templates':'home')
}
function pick(i){
  replaceAt=i
  const max=photoLimit(p)
  input.multiple=i==null&&max-p.photos.length>1
  input.value=''
  input.click()
}
input.onchange=async()=>{
  const x=p,i=replaceAt,files=Array.from(input.files)
  if(!files.length)return
  try{
    if(i==null&&files.length+x.photos.length>photoLimit(x))throw Error('照片超出数量，请按剩余张数重新选择')
    busy(true,'正在读取照片…')
    const photos=[]
    for(const file of files)photos.push(await photoFile(file))
    if(p!==x||!['photos','write'].includes(s.page))return
    if(i==null)p.photos.push(...photos)
    else{
      p.photos[i]=photos[0]
      if(p.framing)p.framing[i]={}
    }
    save();render()
  }catch(e){
    sheet('添加照片失败',`<p>${esc(e.message)}。原有照片已保留。</p>${btn('retry','重新选择','primary')}`,{retry(){close();pick(i)}},'failure')
  }finally{busy(false,'正在读取照片…')}
}
function move(list,a,b){
  if(b>=0&&b<list.length&&a!==b)list.splice(b,0,...list.splice(a,1))
  save();render(false,[a,b])
}
function choosePhoto(i){
  const current=captions(p).find(c=>c.i===i).photo
  sheet('选择这幕的照片',`<div class="pickgrid">${p.photos.map((_,j)=>btn('assign'+j,photo(p,j)+(j===current?'<span>'+icon('Check',15)+'</span>':''),'','照片 '+(j+1),'aria-pressed="'+(j===current)+'"')).join('')}</div>${btn('rephoto','管理照片','primary muted')}`,
    Object.fromEntries(p.photos.map((_,j)=>['assign'+j,()=>{(p.edits[i]??={}).photo=j;save();render()}])),'assign')
}
function edit(i){
  const scene=captions(p).find(c=>c.i===i)
  const value=p.edits[i]?.text??scene.text
  sheet('修改字幕',field('caption','本幕字幕',value,36,'留白时只展示照片',true)+
    `<div class="line">${btn('restore','恢复原句','accent') }${pill('done','完成','solid')}</div>`,{
      restore(){const ta=$('#modal textarea');ta.value=p.answers[i]?.value||'';ta.dispatchEvent(new Event('input',{bubbles:true}))},
      done(){
        const text=$('#modal textarea').value.trim().replace(/\s*\n\s*/g,' ')
        ;(p.edits[i]??={}).text=text;delete p.edits[i].hidden;save();render()
      }
    },'edit',snapshot(p,scene.photo))
}
function answer(skip){
  const i=p.turn,d=p.answers[i],value=skip?'':$('.composer textarea').value.trim().replace(/\s*\n\s*/g,' ')
  if(!value&&!skip){$('.composer textarea').focus();return notify('先写一句，或选择跳过')}
  function next(){
    const prompt=question(p,i,d?.alt)
    if(value!==d?.value||skip){delete p.edits[i]?.text;delete p.edits[i]?.hidden}
    p.answers[i]={prompt,alt:d?.alt,value,keep:!!value}
    if(i<2)p.turn++
    save()
    if(i===2)go('summary',p)
    else {
      render()
      const question=$('.reply:last-child p')
      if(question){question.tabIndex=-1;question.focus({preventScroll:true})}
    }
  }
  if(skip&&(d?.draft?.trim()||d?.value||p.edits[i]?.text))confirmAction('跳过这一幕？','会清除这幕的回答和字幕，照片会保留。',next,'确认跳过')
  else if(p.edits[i]?.text!=null&&value!==d?.value)confirmAction('更新这幕字幕？','这将替换你手动编辑过的字幕，其他幕不变。',next,'替换','replace')
  else next()
}
function setAnswer(k,v){(p.answers[p.turn]??={})[k]=v;save()}
function names(profile=false){
  sheet(profile?'个人资料':'称呼与署名',field('name',profile?'昵称':'送给',profile?prefs.name:p.to,12)+field('sign',profile?'默认署名':'署名',profile?prefs.sign:p.from,12)+btn('done','保存','primary'),{
    async done(){
      const [name,sign]=Array.from(modal.querySelectorAll('input'),e=>e.value.trim())
      if(profile){Object.assign(prefs,{name,sign});persist(prefs)}
      else {Object.assign(p,{to:name,from:sign});save()}
      render()
    }
  },profile?'identity':'post')
}
function rename(x){
  sheet('作品改名',field('title','名称',x.name,24)+btn('done','确定','primary'),{done(){
    const name=$('#modal input').value.trim()
    if(!name){
      const input=$('#modal input')
      input.setCustomValidity('请输入作品名称')
      input.oninput=()=>input.setCustomValidity('')
      return input.reportValidity()
    }
    x.name=name;save(x);render()
  }},'rename',snapshot(x))
}
function copyFields(x){
  if(!x||typeof x!=='object'||x instanceof Blob)return x
  if(Array.isArray(x))return x.map(copyFields)
  return Object.fromEntries(Object.entries(x).map(([name,value])=>[name,copyFields(value)]))
}
function clone(x,draft=false){
  const copy=typeof structuredClone==='function'?structuredClone(x):copyFields(x)
  copy.id=uid()
  delete copy.delivery
  delete copy.remoteLetter
  delete copy.letterPending
  copy.name=(x.name.slice(0,20)+(draft?' · 新版':' · 副本'))
  if(draft){copy.output=null;copy.step=x.post!=null?'write':x.kind==='card'?'card':'board'}
  save(copy)
  if(draft)go(copy.step,copy)
  else render()
}
function more(x){
  sheet(x.name,row('open:'+x.id,x.output?'预览':'继续编辑')+(x.output?row('change','重新编辑')+row('download:'+x.id,'下载')+row('share:'+x.id,'分享'):'')+row('rename:'+x.id,'改名')+row('clone','复制')+row('delete','删除'),{
    change(){clone(x,true)},clone(){clone(x)},delete(){
      const remote=x.remoteLetter
      const active=remote?.expiresAt>Date.now()
      const notice=active?'同时会撤销 7 天链接。':remote&&!remote.expiresAt?'旧版 Gist 链接仍会生效。':'其他作品不受影响。'
      confirmAction('删除这份作品？','这份作品和其中的照片将从本机移除。'+notice+(x.post!=null?'已发出的微信收信码仍可使用。':''),async()=>{
        const label='正在删除作品…'
        busy(true,label)
        try{
          if(active)await revokeLetter(remote)
          await revokePost(x)
          await remove(x.id)
          s.items=s.items.filter(i=>i!==x);unsaved.delete(x.id);render()
        }catch{notify('删除未完成，请检查网络后重试')}
        finally{busy(false,label)}
      },'删除','remove',goodbye(x,0))
    }
  },'work',snapshot(x))
}
function fileOf(x){
  const ext=x.output.type.split('/')[1]
  return new File([x.output],x.name.replace(/[\\/:*?"<>|]/g,'-')+'.'+ext,{type:x.output.type})
}
function download(x){
  const file=fileOf(x),a=document.createElement('a')
  const url=URL.createObjectURL(file)
  a.href=url;a.download=file.name;document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),60000)
}
async function share(x){
  const data={files:[fileOf(x)],title:x.name}
  if(navigator.canShare?.(data)){
    try{await navigator.share(data);return}catch(e){if(e.name==='AbortError')return}
  }
  if(x.post!=null){
    return sheet('分享贺卡图','<img class="post-zoom" src="'+source(x.output)+'" alt="贺卡成品"><p>长按贺卡图发送或保存，也可以下载后转发。</p>'+btn('download:'+x.id,'保存贺卡图','primary'),{},'share')
  }
  sheet('分享文件',`<p>当前环境无法直接分享文件。请先下载，再通过微信或其他应用发送给对方。</p>${btn('download:'+x.id,'保存到本机','primary')}`,{},'share')
}

// Show the stock thumbnail immediately, then paint only the selected print.
// Old single-photo projects can also preview their own image while switching.
function showPrint(){
  const front=$('#deck .front')
  $('.preview .specs span').textContent=cardCount(t)
  if(front.querySelector('canvas'))return
  const canvas=document.createElement('canvas')
  canvas.width=960;canvas.height=1200
  const personal=p?.photos.length?p:null
  if(personal)front.querySelector('.printThumb').hidden=true
  front.append(canvas)
  renderPrint(canvas,t,personal,personal?source(personal.photos[0]):null)
    .then(()=>{canvas.dataset.ready='true'})
    .catch(()=>{if(canvas.isConnected){canvas.remove();notify('高清预览暂时无法加载，请稍后再试')}})
}
function zoomPrint(){
  const active=$('#deck .front canvas')
  sheet(t.name,`<canvas class="movie zoomPrint" width="960" height="1200" aria-label="${esc(t.name)}预览" style="${p?.photos.length?'':thumbnail(t)}"></canvas>`+
    btn(p?'apply':'use',p?'换成这个模板':'使用模板','primary rose'),{},'player')
  const canvas=$('#modal canvas')
  if(active?.dataset.ready){
    canvas.getContext('2d').drawImage(active,0,0)
  }else{
    const personal=p?.photos.length?p:null
    renderPrint(canvas,t,personal,personal?source(personal.photos[0]):null)
      .catch(()=>{if(canvas.isConnected)notify('高清预览暂时无法加载，请稍后再试')})
  }
}
async function demo(sample=false,chapter=0){
  if(!sample&&t.kind==='card')return zoomPrint()
  const example=examples[s.example]
  const template=sample?designs[example.id]:t
  const x=p&&!sample?{...p,template:template.id}:project(template.id)
  const personal=x.photos.length>0
  if(!personal){
    x.from=sample?example.from:'';x.to=sample?example.to:''
    x.text=classicWords(template.id)[0]
    x.answers=(sample?example.lines:['有些瞬间，想再看一遍。','一张照片，一段回忆。','把这份故事，送给你。']).map(value=>({value,keep:true}))
    x.photos=sample?example.photos:[template.pic,template.pic,template.pic]
  }
  let request,running=false,start,elapsed=chapter*4,draw
  function loop(now){
    if(!running)return
    elapsed=Math.max(0,Math.min(12,(now-start)/1000))
    draw()
    if(elapsed===12){running=false;$('#toggle').textContent='重播'}
    else request=requestAnimationFrame(loop)
  }
  function toggle(){
    if(!draw)return
    if(elapsed>=12)elapsed=0
    running=!running
    $('#toggle').textContent=running?'暂停':'播放'
    cancelAnimationFrame(request)
    if(running){start=performance.now()-elapsed*1000;request=requestAnimationFrame(loop)}
  }
  const actions={toggle,destroy(){running=false;cancelAnimationFrame(request)}}
  sheet(sample?example.title:template.name,
    `<canvas width="540" height="960" class="movie" aria-label="${esc(sample?example.title:template.name)}预览"></canvas><div class="line transport"><button id="toggle" data-act="toggle">播放</button><input type="range" min="0" max="12" step="0.01" value="0" aria-label="播放进度"><span>00:00</span></div>
      ${sample?btn('start:'+template.id,'做同款短片','primary rose'):s.page==='preview'?btn(p?'apply':'use',p?'换成这个模板':'使用模板','primary rose'):''}`,actions,'player')
  const c=$('#modal canvas')
  const lettering=prepareType(template)
  const atlas=personal?null:await loadImage('assets/photos.webp')
  const images=personal?await Promise.all(x.photos.map(b=>loadImage(source(b)))):x.photos.map(pic=>({image:atlas,pic}))
  await lettering
  if(popup!==actions)return
  const scenes=sceneSources(x,images)
  const range=$('.transport input')
  draw=()=>{
    frame(c,x,scenes,elapsed)
    range.value=elapsed
    $('.transport span').textContent='00:'+String(Math.floor(elapsed)).padStart(2,'0')
  }
  range.oninput=()=>{elapsed=+range.value;start=performance.now()-elapsed*1000;draw()}
  toggle()
}
async function complete(x,b){
  x.output=b;x.step='finished'
  const stored=await save(x)
  if(p===x){go('finished',x,null,true);if(!stored)notify('成品仅在内存中，请先下载或重试保存。')}
}
async function generate(){
  if(job)return
  const x=p,controller=job=new AbortController()
  const signal=controller.signal
  s.page='generating';render(true)
  let timer
  try{
    await save(x)
    signal.throwIfAborted()
    const [images]=await Promise.all([Promise.all(x.photos.map(b=>loadImage(source(b)))),prepareType(designs[x.template])])
    signal.throwIfAborted()
    timer=setTimeout(()=>controller.abort('timeout'),150000)
    const blob=await encode(x,images,v=>{
      if(signal.aborted)return
      $('progress').value=v
      $('#percent').textContent='第 '+Math.max(1,Math.ceil(v*3))+' 幕 / 共 3 幕　'+Math.floor(100*v)+'%'
    },signal)
    signal.throwIfAborted()
    job=null
    await complete(x,blob)
  }catch(e){
    if(signal.aborted&&signal.reason!=='timeout')return
    job=null;s.page='board';render()
    sheet('短片未生成',`<p>${esc(signal.aborted?'处理超时，请再试一次。':e.message)} 照片和分镜都还在。</p><div class="pair">${btn('close','返回修改','primary muted')}${btn('generate','重试','primary')}</div>`,{},'failure')
  }finally{clearTimeout(timer)}
}
function switchTemplate(id,offset){
  if(t.id===id)return
  const list=previewGroup(t)
  let step=list.indexOf(templateById(id))-list.indexOf(t)
  if(Math.abs(step)>list.length/2)step-=Math.sign(step)*list.length
  t=templateById(id);track(t)
  history.replaceState(history.state,'','#/preview/'+(p?.id||'new')+'/'+id)
  settleDeck(step,offset,t)
  if(t.kind==='card')showPrint()
}
// Carry unsent words back to this sheet if the user dismisses it accidentally.
let memoryDraft=''
function startMemory(){
  const openers=['还记得那天，','一直想对你说，','下次，我们再']
  const suggestions=openers.map((phrase,i)=>pill('lead'+i,phrase)).join('')
  const callbacks={}
  openers.forEach((phrase,i)=>{
    callbacks['lead'+i]=()=>{
      const el=modal.querySelector('textarea')
      const value=el.value
      if(!value.trim()||openers.includes(value))el.value=phrase
      else if(value.length+phrase.length<=el.maxLength)el.setRangeText(phrase,el.selectionStart,el.selectionEnd,'end')
      else{el.focus();return notify('这句话最多写 36 个字')}
      el.dispatchEvent(new Event('input',{bubbles:true}))
      el.focus()
      el.setSelectionRange(el.value.length,el.value.length)
    }
  })
  callbacks.memorySkip=()=>{
    if(memoryDraft.trim())return callbacks.remember()
    close()
    return go('photos',project(0))
  }
  callbacks.remember=()=>{
    const el=modal.querySelector('textarea')
    const line=el.value.trim().replace(/\s*\n\s*/g,' ')
    if(!line){el.focus();return notify('写下一句话，或先选照片')}
    const item=project(0)
    item.answers[0]={draft:line}
    item.name=Array.from(line).slice(0,14).join('')+(Array.from(line).length>14?'…':'')
    memoryDraft=''
    close()
    save(item)
    go('photos',item)
  }
  sheet('那天的故事',`<p>先给短片的第一幕写句话。选好照片后，还能接着改。</p>
    ${field('memoryLine','你最想留下哪句话？',memoryDraft,36,'那天，我们坐错了车……',true)}
    <div class="inspire" role="group" aria-label="可选的开头">${suggestions}</div>
    ${btn('remember','写好了，去选照片'+icon('ArrowUpRight',18),'primary')}
    ${btn('memorySkip','先选照片，稍后再写','noWords','',memoryDraft.trim()?'hidden':'')}`,callbacks,'firstWords','<img class="sheetYi" src="assets/yi5.png" alt="">')
}
function privacyDetails(){
  return `<div class="briefGuide">
    <p><strong>照片和草稿留在本机</strong>作品保存在当前浏览器，换设备不会同步。清除网站数据前，请先保存成品。</p>
    <p><strong>高清收信码 · 适合有照片的贺卡</strong>只加密上传贺卡成品，7 天内可拆信。可在原浏览器的「作品」里提前撤销。</p>
    <p><strong>免上传码 · 只带缩略图</strong>文字和压缩后的照片直接放进二维码，没有到期时间，发出后无法撤销。</p>
    ${hosted?'':'<p><strong>局域网链接</strong>需要连接同一网络，24 小时后或本机服务关闭时失效。</p>'}
    <p class="privateNote">拿到完整链接或二维码的人都能拆信。撤销不能删除对方已保存的副本，清除网站数据也会丢失撤销凭据。</p>
  </div>`+btn('close','知道了','primary')
}
function helpDetails(){
  return `<div class="briefGuide">
    <p><strong>一张照片也能做短片吗？</strong>可以。选 1–3 张照片，配上三幕字幕，就是一支 12 秒的短片。想先写故事，可以点「聊回忆」。</p>
    <p><strong>怎么调整贺卡里的照片？</strong>拖动照片调整位置，双指缩放。多张照片可以在「排序与位置」里换序。点「贴纸」选好图案后，点它就能调整大小和角度。</p>
    <p><strong>朋友看不清照片怎么办？</strong>从「作品」打开原贺卡，生成高清收信码。免上传码只带缩略图，放大也无法恢复细节。</p>
    <p><strong>一直取不到信怎么办？</strong>换个网络，用系统浏览器打开完整链接。仍然打不开，可以请寄件人直接分享贺卡原图。</p>
  </div>`+btn('info','复制版本信息','primary')
}
function settings(){
  sheet('创作设置',row('default','默认照片显示',prefs.fit==='cover'?'铺满画面':'显示完整')+
    row('record','记录浏览历史',prefs.record?'开启':'关闭')+
    row('clear','清空浏览记录')+'<p>新设置只影响之后创建的作品。所有短片默认静音。</p>',{
    default(){prefs.fit=prefs.fit==='cover'?'contain':'cover';persist(prefs);render();settings()},
    record(){prefs.record=!prefs.record;persist(prefs);if(s.page==='history')render();settings()},
    clear(){confirmAction('清空浏览记录？','收藏、草稿和作品都会保留。',()=>{prefs.history=[];persist(prefs);render()},'清空','clear')}
  },'tools')
}
async function action(key,offset=0){
  if(key==='close')return close()
  if(popup?.[key])return popup[key]()
  const [a,v]=key.split(':'),n=Number(v),x=s.items.find(d=>d.id===v)
  if(modal.open)close()
  if(a.startsWith('post'))return postAction(a,n,p,{go,save,render,close,busy,notify,confirmAction,pick,sheet,complete})
  switch(a){
    case 'go':return go(v)
    case 'back':return back()
    case 'completed':case 'drafts':go('works');s.work=a==='drafts'?'草稿':'已完成';return render()
    case 'cover':return go('preview',null,featured[s.feature].id)
    case 'nextCover':return flipBook()
    case 'coverFav':return action('fav:'+featured[s.feature].id)
    case 'find':go('templates');return $('#search').focus()
    case 'tips':return sheet('小忆的来信','<img class="letter" alt="小忆递出一封信" src="assets/mail17.webp"><p>一张照片就能开场。你说一句，我帮你放进分镜。不想回答的地方，留给画面就好。</p>'+btn('chatstart','选张照片聊聊','primary'),{},'letterSheet')
    case 'scene':go('templates');s.filter=v;return render()
    case 'filter':s.filter=v;if(['贺卡','短片','全部'].includes(v))s.format='全部';return render()
    case 'format':s.format=v;if(['贺卡','短片'].includes(s.filter))s.filter='推荐';return render()
    case 'formats':return sheet('筛选形式',Object.entries({'全部':'全部',...kinds}).map(([k,val])=>choiceRow('format:'+k,val,s.format===k)).join(''),{},'format')
    case 'reset':reset();return render()
    case 'fav':prefs.favs=prefs.favs.includes(n)?prefs.favs.filter(id=>id!==n):[n,...prefs.favs];persist(prefs);return render()
    case 'preview':return go('preview',null,n)
    case 'switch':return go('preview',p,templateById(p.template)?.id??(p.kind==='card'?2:0))
    case 'reel':return turnReel(n)
    case 'reelTo':return jumpTo(n)
    case 'pull':return toggleChapters(!s.expanded)
    case 'chapter':return demo(true,n)
    case 'imitate':return go('photos',project(examples[s.example].id))
    case 'choose':return switchTemplate(n,0)
    case 'slide':{
      const list=previewGroup(t)
      return switchTemplate(list[(list.indexOf(t)+n+list.length)%list.length].id,offset)
    }
    case 'apply':if(p.name===designs[p.template].name)p.name=t.name
      p.template=t.id;save();return go(p.step,p,null,true)
    case 'demo':case 'sample':return demo(a==='sample')
    case 'chatstart':return startMemory()
    case 'use':case 'start':{
      const design=a==='use'?t:templateById(n||0)
      if(design.post==null)return go('photos',project(design.id))
      if(a==='start')track(design)
      return action('postStart:'+design.post)
    }
    case 'save':if(await save()){go('works');notify('草稿已保存在本机')}return
    case 'open':return go(x.output?'finished':x.step,x)
    case 'work':s.work=v;return render()
    case 'fit':p.fit=v;save();return render()
    case 'pick':{
      const max=photoLimit(p)
      if(v==null&&p.photos.length===max&&max>1)return sheet('选择要替换的照片',`<div class="pickgrid">${p.photos.map((_,i)=>btn('pick:'+i,photo(p,i),'','替换照片 '+(i+1))).join('')}</div>`,{},'assign')
      return pick(v!=null?n:p.photos.length===max?0:null)
    }
    case 'delphoto':return confirmAction('移除照片？','只从当前作品中移除，不会删除原文件。',()=>{
      p.photos.splice(n,1)
      p.framing?.splice(n,1)
      Object.values(p.edits).forEach(e=>{if(e.photo===n)delete e.photo;else if(e.photo>n)e.photo--})
      save();render()
    },'移除','remove',goodbye(p,n))
    case 'left':case 'right':return move(p.photos,n,n+(a==='left'?-1:1))
    case 'relationship':return sheet('这份礼物送给谁？',recipientGrid(p.relation),{},'recipient')
    case 'relation':p.relation=v==='不指定'?'':v;save();return render()
    case 'next':if(!p.photos.length)return pick()
      if(p.returnBoard){p.returnBoard=false;return go('board',p)}
      return go(p.kind==='film'?'chat':'card',p)
    case 'rephoto':p.returnBoard=s.page==='board';return go('photos',p)
    case 'turn':p.turn=n;save();return go('chat',p)
    case 'send':case 'skip':return answer(a==='skip')
    case 'end':return confirmAction('先聊到这里？','未发送的文字不会放进字幕，剩下的画面可以留白。',()=>go('summary',p),'选择字幕','finish',threePrints(p))
    case 'stuck':setAnswer('stuck',true);return render()
    case 'alt':setAnswer('alt',!p.answers[p.turn].alt);setAnswer('stuck',false);return render()
    case 'enlarge':case 'look':return sheet('第 '+(p.turn+1)+' 幕','<div class="viewPrint">'+photo(p,p.turn%p.photos.length,'zoomPic')+'<span>OurStory '+icon('Heart',15)+'</span></div>'+btn('close','回去聊聊','primary'),{},'viewer')
    case 'phrases':return sheet('选一句，再改成你的话',notes(p.turn),{},'lines')
    case 'phrase':{
      const use=()=>{setAnswer('draft',phrases[p.turn][n]);render();$('.composer textarea').focus()}
      if($('.composer textarea').value.trim())return confirmAction('换成这句话？','会替换输入框里的内容。',use,'替换','replace')
      return use()
    }
    case 'keep':{
      const edit=p.edits[n]
      if(edit?.text)edit.hidden=!edit.hidden
      else if(p.answers[n]?.value){
        p.answers[n].keep=edit?.text===''||!p.answers[n].keep
        if(edit){delete edit.text;delete edit.hidden}
      }
      save();return render()
    }
    case 'review':case 'board':return go(a==='review'?'summary':'board',p)
    case 'up':case 'down':return move(p.order,n,n+(a==='up'?-1:1))
    case 'assign':return choosePhoto(n)
    case 'edit':return edit(n)
    case 'generate':return generate()
    case 'cancel':job?.abort();job=null;s.page='board';return render()
    case 'blessing':{
      const blessings=classicWords(p.template)
      const change=()=>{p.text=blessings[(blessings.indexOf(p.text)+1)%blessings.length];save();render()}
      if(p.text.trim())return confirmAction('换一句祝福？','当前祝福语会被替换。',change,'替换','replace')
      return change()
    }
    case 'profile':case 'names':return names(a==='profile')
    case 'finishcard':{
      if(!p.text.trim()){const ta=$('textarea');ta.setAttribute('aria-invalid','true');$('#warning').textContent='请先写一句祝福，也可以点「换一句」。';return ta.focus()}
      // A validation error must leave the editor responsive even if face detection is pending.
      if(cardImage&&!paint()){$('textarea').focus();return notify('请减少换行，再生成贺卡')}
      if(!await finishFraming(busy))return
      if(!paint()){$('textarea').focus();return notify(cardImage?'请减少换行，再生成贺卡':'照片正在加载，请稍后重试')}
      const target=p
      try{
        busy(true,'正在生成贺卡…')
        const output=await png($('#card'))
        if(p!==target||s.page!=='card')return
        busy(false,'正在生成贺卡…')
        await complete(target,output)
      }
      catch{sheet('贺卡未生成','<p>请保留照片并重试。</p>'+btn('finishcard','重试','primary'),{},'failure')}
      finally{busy(false,'正在生成贺卡…')}
      return
    }
    case 'playback':case 'replay':{
      const video=$('video')
      if(a==='replay')video.currentTime=0
      if(a==='replay'||video.paused)return video.play()
      return video.pause()
    }
    case 'savework':if(await save()){go('works');notify('作品已保存在本机')}return
    case 'again':return clone(p,true)
    case 'more':return more(x)
    case 'rename':return rename(x)
    case 'download':return download(x)
    case 'share':return share(x)
    case 'settings':return settings()
    case 'local':return sheet('照片与隐私',privacyDetails(),{},'privacy')
    case 'help':return sheet('帮助与反馈',helpDetails(),{},'guide')
    case 'info':await navigator.clipboard.writeText('OurStory 小忆邮箱 / '+(hosted?'网页版':'本机版')+' / '+navigator.userAgent);return notify('已复制版本信息')
  }
}

document.addEventListener('input',e=>{
  const el=e.target
  if(el.id==='search'){s.query=el.value
    el.closest('.library')?.classList.toggle('browsing',Boolean(s.query.trim())||s.format!=='全部'||s.filter!=='推荐')
    $('#results').innerHTML=results();centerLibraryFilter(app);return}
  const k=el.dataset.input
  if(!k)return
  const count=$('[data-count="'+k+'"]')
  if(count)count.textContent=el.value.length+' / '+el.maxLength
  if(k==='memoryLine'){memoryDraft=el.value;$('.noWords').hidden=!!memoryDraft.trim();return}
  if(modal.open)return
  if(k==='answer')return setAnswer('draft',el.value)
  if(p){p[k]=el.value;save();if(k==='postDate'||k.startsWith('wedding'))return repaintPost();if(k==='text'){el.removeAttribute('aria-invalid');if(p.post!=null)repaintPost();else paint()}}
})
bindGallery(app,action)
let drag=null
app.ondragstart=e=>{
  const el=e.target.closest('.slot')
  if(el){drag=Number(el.dataset.index);e.dataTransfer.setData('text/plain',String(drag))}
}
app.ondragover=e=>{if(drag!=null)e.preventDefault()}
app.ondrop=e=>{
  e.preventDefault()
  const el=e.target.closest('.slot')
  if(el&&drag!=null)move(p.photos,drag,Number(el.dataset.index))
  drag=null
}
app.ondragend=()=>drag=null
document.addEventListener('click',e=>{
  const key=e.target.closest('[data-act]')?.dataset.act
  if(!key)return
  action(key).catch(e=>{
    if(e.name==='AbortError')return
    console.error(e);notify('操作没有完成，请重试')
  })
})
async function startApp(){
  // Cards and film exports still await prepareType. The public home screen
  // can paint and respond immediately with the system font stack.
  const data=await readAll()
  if(!hosted)await Promise.race([uiType,new Promise(resolve=>setTimeout(resolve,200))])
  Object.assign(prefs,data.find(x=>x.id==='settings'))
  s.items=data.filter(x=>x.id!=='settings').sort((a,b)=>b.time-a.time)
  if(!location.hash)history.replaceState(null,'','#/home')
  route()
}
startApp().catch(e=>{
  console.error(e)
  if($('#bootNote')){
    $('#bootStatus').textContent='无法打开本机资料，请允许站点存储后重试，或在手机浏览器中打开。'
    $('#bootNote').className='failed'
  }else notify('暂时无法打开，请刷新后重试。')
})
