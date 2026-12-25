import {btn,icon,source} from './views.js'
import {frameAt,photoLayout,placement} from './post-frames.js'
import {printPost} from './post-print.js'
import {classicFrame,drawCard} from './media.js'
import {focusThumbnail} from './post-focus.js'

const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))

// Edit a local copy. A photo, its face bounds and its manual crop move together.
export function arrangePhotos(job,{sheet,save,render}){
  const {project:p,art}=job
  const order=p.photos.map((file,i)=>({
    file,original:i,image:art.images[i],framing:structuredClone(p.framing[i])
  }))
  const multi=order.length>1,mode=p.fit||'cover'
  const frames=p.post==null?[classicFrame(p)]:photoLayout(p.post,order.length).frames
  const index=()=>order.indexOf(active)
  const slot=()=>frames.find(f=>f.index===index())
  let active=order[0],frame=slot(),pan,drag
  const crop=()=>placement(frame,frames,active.image,active.framing,mode)
  const strip=multi?`<div class="arrange-strip" role="group" aria-label="照片顺序">
      ${order.map((_,i)=>btn('framePick'+i,'<img draggable="false" alt=""><span>'+(i+1)+'</span>','','选择照片 '+(i+1))).join('')}
    </div>
    <div class="arrange-move">
      ${btn('framePrev',icon('ChevronLeft',17)+'前移')}
      <span aria-live="polite"></span>
      ${btn('frameNext','后移'+icon('ChevronRight',17))}
    </div>`:''
  sheet(multi?'排序与位置':'调整位置',`
    <div class="arrange-body">
      <canvas width="840" height="1050" tabindex="0" aria-label="拖动照片或使用方向键调整位置"></canvas>
      <small>${multi?'拖动卡片里的照片调整位置，拖动缩略图排序':'拖动照片调整位置，滑动下方滑杆缩放'}</small>
      ${strip}
      <div class="arrange-scale">
        <label for="photoScale">缩放</label>
        <input id="photoScale" aria-label="照片缩放" type="range" min="25" max="300" step="1">
        <output for="photoScale"></output>
      </div>
      <div class="arrange-done">
        ${btn('frameReset',icon('RotateCcw',16)+'恢复自动')}
        ${btn('frameFinish',icon('Check',18)+'完成','primary')}
      </div>
    </div>`,{
      ...Object.fromEntries(order.map((_,i)=>['framePick'+i,()=>select(i)])),
      framePrev:()=>move(index()-1),
      frameNext:()=>move(index()+1),
      frameReset(){delete active.framing[mode];paint()},
      frameFinish(){
        p.photos=order.map(t=>t.file)
        p.framing=order.map(t=>t.framing)
        save(p);render()
      },
      destroy(){delete job.onFace}
    },'postArrange')

  const root=document.querySelector('.arrange-body')
  const canvas=root.querySelector('canvas'),scale=root.querySelector('input')
  const list=root.querySelector('.arrange-strip')
  const thumbs=Array.from(root.querySelectorAll('.arrange-strip button'))
  job.onFace=(i,face)=>{
    order.find(t=>t.original===i).framing.face=face
    select(index(),frame)
  }

  function paint(){
    const draft={...p,framing:order.map(t=>t.framing)}
    if(p.post==null)drawCard(canvas,draft,active.image)
    else printPost(canvas,draft,{...art,images:order.map(t=>t.image)})
    if(multi){
      // The selection outline only exists on this dialog's canvas.
      const ctx=canvas.getContext('2d')
      ctx.save()
      ctx.scale(canvas.width/560,canvas.height/700)
      ctx.lineJoin='round'
      ctx.lineWidth=7;ctx.strokeStyle='white';ctx.stroke(frame.path)
      ctx.lineWidth=4;ctx.strokeStyle='#784cc6';ctx.stroke(frame.path)
      ctx.restore()
    }
    scale.value=Math.round(crop().zoom*100)
    root.querySelector('output').value=scale.value+'%'
    scale.setAttribute('aria-valuetext',scale.value+'%')
  }
  function select(i,hit){
    active=order[i]
    frame=hit||slot()
    if(multi){
      thumbs.forEach((b,j)=>{
        b.setAttribute('aria-pressed',String(i===j))
        const src=source(order[j].file)
        if(b.firstChild.src!==src)b.firstChild.src=src
        focusThumbnail(b.firstChild,order[j].image,order[j].framing.face)
      })
      root.querySelector('[data-act=framePrev]').disabled=i===0
      root.querySelector('[data-act=frameNext]').disabled=i===order.length-1
      root.querySelector('.arrange-move span').textContent=`第 ${i+1} / ${order.length} 张`
    }
    paint()
  }
  function move(to){
    if(to<0||to>=order.length||to===index())return
    order.splice(to,0,...order.splice(index(),1))
    select(to)
  }
  function position({x,y,zoom,dw,dh},dx,dy){
    const {a,b,c,d}=frame.transform
    active.framing[mode]={
      x:clamp(x-(a*dx+b*dy)/dw,0,1),
      y:clamp(y-(c*dx+d*dy)/dh,0,1),
      zoom
    }
    paint()
  }
  scale.oninput=()=>{
    const {x,y}=crop()
    active.framing[mode]={x,y,zoom:scale.value/100}
    paint()
  }
  canvas.onkeydown=e=>{
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if(!delta)return
    e.preventDefault()
    const step=e.shiftKey?12:3
    position(crop(),delta[0]*step,delta[1]*step)
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary||drag)return
    const rect=canvas.getBoundingClientRect(),k=560/rect.width
    const hit=frameAt(frames,(e.clientX-rect.left)*k,(e.clientY-rect.top)*k)
    if(hit)select(hit.index,hit)
    pan={id:e.pointerId,x:e.clientX,y:e.clientY,k,start:crop()}
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove=e=>{
    if(!pan||pan.id!==e.pointerId)return
    const dx=e.clientX-pan.x,dy=e.clientY-pan.y
    if(!pan.moved&&Math.hypot(dx,dy)<2)return
    pan.moved=true
    position(pan.start,dx*pan.k,dy*pan.k)
  }
  canvas.onlostpointercapture=e=>{if(pan?.id===e.pointerId)pan=null}
  if(multi){
    // Capture on the strip so a drop cannot also click the old thumbnail.
    list.onpointerdown=e=>{
      const b=e.target.closest('button')
      if(!b||e.button!==0||!e.isPrimary||pan)return
      const from=thumbs.indexOf(b)
      select(from)
      drag={id:e.pointerId,from,to:from,x:e.clientX,centers:thumbs.map(t=>{
        const r=t.getBoundingClientRect()
        return r.left+r.width/2
      })}
      list.setPointerCapture(e.pointerId)
    }
    list.onpointermove=e=>{
      if(!drag||drag.id!==e.pointerId)return
      const {from,centers,x}=drag
      const dx=e.clientX-x
      const distances=centers.map(c=>Math.abs(c-e.clientX))
      drag.to=distances.indexOf(Math.min(...distances))
      thumbs.forEach((b,i)=>{
        const shift=i>from&&i<=drag.to?-1:i<from&&i>=drag.to?1:0
        const tx=i===from?clamp(dx,centers[0]-centers[from],centers.at(-1)-centers[from]):centers[i+shift]-centers[i]
        b.style.transform=`translateX(${tx}px)`
      })
    }
    list.onpointerup=e=>{
      if(drag?.id===e.pointerId)move(drag.to)
    }
    list.onlostpointercapture=e=>{
      if(drag?.id!==e.pointerId)return
      thumbs.forEach(b=>b.style.transform='')
      drag=null
    }
  }
  select(0)
}
