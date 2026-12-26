import {btn,icon,source} from './views.js'
import {frameAt,photoLayout,placement} from './post-frames.js'
import {printPost} from './post-print.js'
import {classicFrame,drawCard} from './media.js'
import {focusThumbnail} from './post-focus.js'

const clamp=(v,min,max)=>Math.max(min,Math.min(max,v))

// Coordinates are always in the unrotated 560 × 700 print, even on classic cards
// whose entire preview (in addition to the individual photograph) is tilted.
function pointerMap(canvas){
  const rect=canvas.getBoundingClientRect()
  const transform=getComputedStyle(canvas).transform
  if(transform==='none')return e=>({
    x:(e.clientX-rect.left)*560/rect.width,
    y:(e.clientY-rect.top)*700/rect.height
  })
  const inverse=new DOMMatrix(transform).inverse()
  return e=>{
    const p=inverse.transformPoint({
      x:e.clientX-rect.left-rect.width/2,y:e.clientY-rect.top-rect.height/2
    })
    return {x:280+p.x*560/canvas.offsetWidth,y:350+p.y*700/canvas.offsetHeight}
  }
}

// Keep the source point under the fingers stationary during a pinch. Changing
// the finger count rebases the gesture so the photo never jumps between modes.
function gestureCrop({x,y,dw,dh,zoom},start,now){
  const next=clamp(zoom*now.distance/start.distance,.25,3)
  return {
    x:clamp(x+(start.x-now.x*zoom/next)/dw,0,1),
    y:clamp(y+(start.y-now.y*zoom/next)/dh,0,1),
    zoom:next
  }
}

function bindDrag(canvas,frames,{select,crop,update,finish,blocked}){
  const el=canvas.closest('.post-live')||canvas
  const points=new Map()
  let map,frame,start,initial,moved=false,dirty=false,origin
  function sample(){
    const [a,b=a]=points.values()
    const center=frame.transform.inverse().transformPoint({x:(a.x+b.x)/2,y:(a.y+b.y)/2})
    return {x:center.x,y:center.y,distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
  }
  function rebase(){
    start=sample()
    initial=crop(frame)
  }
  el.addEventListener('pointerdown',e=>{
    if(e.button!==0||points.size>=2||blocked?.())return
    if(!points.size){
      map=pointerMap(canvas)
      const pt=map(e)
      moved=dirty=false
      frame=select(frameAt(frames,pt.x,pt.y))
      if(!frame)return
      origin={x:e.clientX,y:e.clientY}
    }else moved=true
    points.set(e.pointerId,map(e))
    el.setPointerCapture(e.pointerId)
    rebase()
  })
  el.addEventListener('pointermove',e=>{
    if(!points.has(e.pointerId))return
    if(!moved&&Math.hypot(e.clientX-origin.x,e.clientY-origin.y)<4)return
    moved=dirty=true
    points.set(e.pointerId,map(e))
    update(frame,gestureCrop(initial,start,sample()))
  })
  const end=e=>{
    if(!points.delete(e.pointerId))return
    if(points.size)rebase()
    else if(dirty)finish?.()
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,end)
  // The same button still opens a full preview on a tap or keyboard activation.
  el.addEventListener('click',e=>{
    if(moved&&e.detail){e.preventDefault();e.stopPropagation()}
  })
  return ()=>points.size>0
}

export function bindPhotoGestures({canvas,project:p,art},save,redraw){
  if(!p.photos.length)return
  const frames=p.post==null?[classicFrame(p)]:photoLayout(p.post,p.photos.length).frames
  const mode=p.fit||'cover'
  const el=canvas.closest('.post-live')||canvas
  el.dataset.movable=''
  el.title='拖动照片调整位置，双指缩放'
  let render
  bindDrag(canvas,frames,{
    select:hit=>hit||(p.photos.length===1?frames[0]:null),
    crop:f=>placement(f,frames,art.images[f.index],p.framing[f.index],mode),
    update(f,value){
      p.framing[f.index][mode]=value
      render??=requestAnimationFrame(()=>{
        render=null
        if(canvas.isConnected)redraw()
      })
    },
    finish(){
      if(!canvas.isConnected)return
      if(render!=null){cancelAnimationFrame(render);render=null;redraw()}
      save(p)
    }
  })
}

// Edit a local copy. A photo, its face bounds and its manual crop move together.
export function arrangePhotos(job,{sheet,save,render}){
  const {project:p,art}=job
  // Each edit replaces a whole crop. A shallow copy also works on WebViews
  // predating structuredClone, where the dialog used to fail before opening.
  const order=p.photos.map((file,i)=>({
    file,original:i,image:art.images[i],framing:{...p.framing[i]}
  }))
  const multi=order.length>1,mode=p.fit||'cover'
  const frames=p.post==null?[classicFrame(p)]:photoLayout(p.post,order.length).frames
  const index=()=>order.indexOf(active)
  const slot=()=>frames.find(f=>f.index===index())
  let active=order[0],frame=slot(),drag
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
      <small>${multi?'拖动照片，双指缩放。拖动下方缩略图换序。':'拖动照片调整位置，双指或滑杆缩放。'}</small>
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
    const {a,b,c,d}=frame.transform,dx=delta[0]*step,dy=delta[1]*step
    const start={x:0,y:0,distance:1}
    active.framing[mode]=gestureCrop(crop(),start,{x:a*dx+b*dy,y:c*dx+d*dy,distance:1})
    paint()
  }
  const panning=bindDrag(canvas,frames,{
    blocked:()=>drag,
    select(hit){if(hit)select(hit.index,hit);return frame},
    crop,
    update(f,value){active.framing[mode]=value;paint()}
  })
  if(multi){
    // Capture on the strip so a drop cannot also click the old thumbnail.
    list.onpointerdown=e=>{
      const b=e.target.closest('button')
      if(!b||e.button!==0||!e.isPrimary||panning())return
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
        const tx=i===from?clamp(dx,centers[0]-centers[from],centers[centers.length-1]-centers[from]):centers[i+shift]-centers[i]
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
