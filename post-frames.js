// Canvas paths use the same 560 × 700 coordinates for printing and pointer hit tests.
const cache=new Map()
const probe=document.createElement('canvas').getContext('2d')
export function frameAt(frames,x,y){
  for(let j=frames.length-1;j>=0;j--){
    const f=frames[j]
    if(probe.isPointInPath(f.path,x,y)&&probe.isPointInPath(f.rect,x,y))return f
    if(f.border&&probe.isPointInPath(f.border,x,y))return null
  }
  return null
}

// Find a large unobstructed upright rectangle in the photo's own rotated axes.
// A histogram sweep accounts for heart cutouts, uneven edges and overlapping prints.
export function safeBox(frame,frames,aspect=frame.w/frame.h){
  // A row of faces needs a wider part of a heart than a single portrait.
  if(frame.safe)return frame.safe
  const key=Math.round(Math.min(aspect,8)*20)
  const options=frame.safeOptions??=new Map()
  if(options.has(key))return options.get(key)
  const {w,h,transform}=frame,cols=28,rows=28,heights=Array(cols+1).fill(0)
  let best={score:0,x:0,y:0,w:w*.5,h:h*.5}
  for(let row=0;row<rows;row++){
    const stack=[]
    for(let col=0;col<=cols;col++){
      if(col<cols){
        const {x,y}=transform.transformPoint({x:w*((col+.5)/cols-.5),y:h*((row+.5)/rows-.5)})
        heights[col]=frameAt(frames,x,y)===frame?heights[col]+1:0
      }
      let start=col
      while(stack.length&&stack[stack.length-1].height>heights[col]){
        const run=stack.pop()
        start=run.start
        const width=w*(col-start)/cols,height=h*run.height/rows
        const score=Math.min(width/Math.max(.05,key/20),height)+.05*Math.sqrt(width*height)
        if(score>best.score)best={score,x:w*((start+col)/2/cols-.5),y:h*((row+1-run.height/2)/rows-.5),w:width,h:height}
      }
      if(!stack.length||stack[stack.length-1].height<heights[col])stack.push({start,height:heights[col]})
    }
  }
  options.set(key,best)
  return best
}

export function photoLayout(i,count){
  const key=i+'-'+count
  if(cache.has(key))return cache.get(key)
  const frames=[],captions=[]
  const script=(...args)=>captions.push(args)
  function print(n,cx,cy,w,h,rotation=0,kind='paper',bw=false,mask){
    const transform=new DOMMatrix().translate(cx,cy).rotate(rotation)
    const absolute=local=>{const out=new Path2D();out.addPath(local,transform);return out}
    const localRect=new Path2D()
    localRect.rect(-w/2,-h/2,w,h)
    const rect=absolute(localRect)
    const shape=new Path2D()
    if(kind==='arch'||kind==='lace'){
      // Some WeChat WebViews support Path2D but lack its newer roundRect method.
      const x=w/2,y=h/2,r=Math.min(x,y,kind==='arch'?46:25)
      shape.moveTo(-x+r,-y)
      shape.arcTo(x,-y,x,y,r)
      shape.arcTo(x,y,-x,y,r)
      shape.arcTo(-x,y,-x,-y,r)
      shape.arcTo(-x,-y,x,-y,r)
      shape.closePath()
    }else if(kind==='oval')shape.ellipse(0,0,w/2,h/2,0,0,Math.PI*2)
    else if(kind==='heart'){
      shape.moveTo(0,-h*.37)
      shape.bezierCurveTo(-w*.32,-h*.68,-w*.61,-h*.37,-w*.44,-h*.015)
      shape.bezierCurveTo(-w*.35,h*.17,-w*.16,h*.31,0,h*.49)
      shape.bezierCurveTo(w*.16,h*.31,w*.35,h*.17,w*.44,-h*.015)
      shape.bezierCurveTo(w*.61,-h*.37,w*.32,-h*.68,0,-h*.37)
    }else shape.addPath(localRect)
    let border
    if(kind==='paper'){
      const b=Math.round(w*.048),edge=new Path2D()
      edge.rect(-w/2-b,-h/2-b,w+b*2,h+b*2.9)
      border=absolute(edge)
    }
    frames.push({slot:n,index:n%count,cx,cy,w,h,transform,rect,border,path:mask?new Path2D(mask):absolute(shape),bw})
  }
  function masked(n,cx,cy,w,h,path,rotation=0,bw=false){
    print(n,cx,cy,w,h,rotation,'crop',bw,path)
  }
  switch(i){
    case 0: print(0,284,248,257,293,-6,'paper',true);break
    case 1: print(0,263,334,274,310,0,'oval');script(361,542,42,235);break
    case 2:case 3:{
      const n=count,y=i===3?20:0
      if(n===1)print(0,280,270+y,290,289,-4)
      else if(n===2){print(0,246,207+y,200,180,-7);print(1,327,350+y,211,151,7)}
      else{
        // The bottom row fans out first so the top snapshot sits above it.
        const big=n===3
        const pos=big?[[280,195,176,-5],[183,344,182,-8],[375,340,186,7]]:
          [[280,158,126,-4],[215,252,137,-9],[350,259,130,8],[138,365,139,-6],[414,360,140,8],[275,373,140,1]]
        if(n===4)pos.splice(3,3,[281,365,238,3])
        if(n===5)pos.splice(3,3,[192,365,161,-4],[361,365,161,6])
        const layers=big?[0,1,2]:[3,4,0,1,2,5]
        for(const j of layers)if(j<n){const [x,top,w,a]=pos[j];print(j,x,top+y*.68,w,big?154:104,a)}
      }
      break
    }
    case 4:print(0,280,268,487,405,0,'heart');break
    case 5:print(0,279,276,302,207,-6);script(280,477,60,270);break
    case 6:print(0,279,243,205,282,0,'oval');break
    case 7:print(0,277,221,233,136,-4);break
    case 8:print(0,330,193,291,176,10,'lace');break
    case 9:print(0,318,235,274,309,6);break
    case 10:print(0,255,234,287,313,-1,'crop');break
    case 11:{
      const slots=[[435,121],[237,298],[410,318]]
      slots.forEach(([x,y],j)=>print(j,x,y,151,155,6.5,'crop',j!==0));break
    }
    // Match openings on the photographed paper. Masks use absolute print coordinates.
    case 12:
      script(302,83,53,362)
      masked(0,281,310,382,342,'M282 203 C221 110 96 139 94 240 C92 312 182 383 282 477 C377 391 466 309 466 238 C466 139 343 110 282 203Z')
      break
    case 13:
      masked(0,142,277,250,249,'M135 193 C91 149 20 185 21 243 C21 298 76 352 155 397 C216 342 262 288 262 235 C260 158 180 129 135 193Z')
      break
    case 14:
      masked(0,152,278,210,204,'M155 198 C136 198 121 181 99 183 C71 185 50 202 52 236 C52 279 101 334 143 374 C151 371 167 371 175 373 C210 331 249 281 252 236 C251 203 233 185 207 185 C185 185 176 198 155 198Z')
      masked(1,411,280,212,201,'M411 199 C393 199 380 184 360 185 C333 185 311 204 311 237 C311 281 347 333 393 375 C401 373 416 373 425 376 C476 325 511 277 511 235 C511 204 493 185 463 185 C444 185 431 199 411 199Z')
      break
    case 15:
      print(0,136,174,150,180,8.5,'crop')
      masked(1,464,620,117,87,'M398 598 L482 573 L478 580 L490 590 L505 566 L530 638 L423 672Z',-17.5)
      script(418,151,65,234,'#f8dfac')
      break
    case 16:
      print(0,163,198,162,128,-11,'crop')
      print(1,191,332,163,126,-11,'crop')
      print(2,218,467,161,126,-11,'crop')
      break
    case 17:
      masked(0,394,178,212,155,'M313 103 L497 104 L496 253 L290 252 L291 110 L296 101 L309 105Z')
      print(1,393,335,207,151,.35,'crop')
      masked(2,392,498,210,158,'M289 421 L495 422 L494 550 Q473 540 448 551 L432 573 L310 573 L321 563 L286 554Z')
      script(136,93,52,216)
      break
    case 18:
      masked(0,282,268,296,388,'M158 78 Q190 119 214 118 Q239 112 256 79 L428 79 L428 420 L334 420 Q321 420 321 435 L321 449 L310 457 L137 457 L137 134 Q150 129 158 78Z',0,true)
      script(407,478,41,135,'#faeacf')
      break
    case 19:
      print(0,290,213,257,190,-3,'oval')
      script(288,398,42,200)
      break
    case 20:
      print(0,376,421,199,256,7.35,'crop')
      break
    case 21:print(0,271,294,217,333,0,'crop',true);break
    case 22:
      masked(0,285,382,278,315,'M205 229 Q294 229 384 248 C462 368 398 536 285 536 C167 536 97 329 205 229 Z',0,true)
      break
    case 23:print(0,277,174,340,158,0,'arch');break
    case 24:
      masked(0,279,204,226,232,'M172 94 L230 94 L232 98 L333 95 L335 91 L384 90 L387 315 L176 317Z',-1)
      break
    case 25:print(0,276,568,272,161,0,'crop');break
    case 26:
      print(0,280,313,241,254,-5)
      break
    case 27:
      masked(0,144,320,174,211,'M133 276 C88 261 58 264 61 305 C63 345 153 407 208 420 C219 422 235 289 214 243 C196 207 162 213 151 251 Q145 276 133 276Z')
      masked(1,386,279,205,206,'M383 221 C327 170 289 188 288 232 C289 269 320 324 381 375 Q389 380 397 371 C454 317 491 259 479 214 C471 176 427 171 392 218 Q388 222 383 221Z')
      break
    case 28:
      masked(0,171,372,201,219,'M53 292 L244 248 L260 322 L253 458 L100 498Z',-13)
      print(1,375,446,201,230,1.9,'crop')
      break
    case 29:
      masked(0,280,229,370,292,'M281 159 C226 55 101 79 101 179 C101 250 187 307 281 369 C372 309 461 247 461 177 C461 77 336 57 281 159Z')
      break
    case 30:
      masked(0,214,190,111,104,'M218 158 C202 134 164 139 165 171 C165 196 192 221 212 235 C237 217 266 193 266 169 C265 142 239 139 218 158Z')
      masked(1,332,214,105,104,'M334 181 C315 155 283 165 284 195 C284 217 309 244 320 256 C348 239 378 217 378 194 C378 172 352 162 334 181Z')
      break
    case 31:
      masked(0,286,194,380,250,'M145 73 Q175 83 224 72 H445 Q441 78 446 85 Q433 93 438 106 L440 112 Q412 99 428 143 Q429 126 449 119 Q444 141 473 154 V269 C457 273 468 293 459 302 Q458 312 469 318 H96 C94 308 115 287 96 277 V136 Q101 128 114 118 Q154 129 144 91 Q155 88 145 73Z')
      break
    case 32:
      script(280,101,42,270)
      masked(0,270,294,329,294,'M271 199 C225 116 109 149 109 235 Q108 266 130 299 Q151 261 155 321 L169 334 Q207 346 221 394 Q244 416 275 437 Q323 401 359 366 Q348 347 336 364 Q347 377 333 376 C310 363 340 329 366 356 L386 334 Q384 274 408 308 C495 154 321 100 271 199Z')
      break
    case 33:script(280,82,54,392);print(0,280,267,278,278,0,'crop');break
    case 35:print(0,282,251,168,164,0,'crop');break
    case 37:print(0,285,188,269,174,0,'oval');script(226,432,55,276);break
    case 38:script(266,210,42,173);break
    case 39:script(283,525,49,316);break
    case 40:script(280,81,48,362);break
  }

  const plan={frames,captions}
  cache.set(key,plan)
  return plan
}

const clamp=(x,min,max)=>Math.max(min,Math.min(x,max))

// x and y are normalized source coordinates at the frame center. They follow
// the uploaded photo, so a new slot, mask or output resolution can reuse them.
export function placement(frame,frames,im,entry={},mode='cover'){
  const {w,h}=frame,iw=im.naturalWidth,ih=im.naturalHeight
  const cover=Math.max(w/iw,h/ih)
  const base=mode==='contain'?Math.min(w/iw,h/ih):cover
  let x=.5,y=.5,zoom=1
  if(entry[mode]){
    const custom=entry[mode]
    x=custom.x;y=custom.y;zoom=custom.zoom
  }else if(entry.face&&mode==='contain'){
    // Slide within unused space, keeping the entire photo inside the print.
    // Leave a little more room when an edge of the print is under another layer.
    const face=entry.face,safe=safeBox(frame,frames,face.w*iw/(face.h*ih))
    const fit=(size,extent,mid,range,aim,span)=>Math.min(
      span*.96/range,
      (size/2+aim+span*.48)/(mid+range/2),
      (size/2-aim+span*.48)/(1-mid+range/2)
    )/extent
    zoom=Math.min(1,fit(w,iw*base,face.x,face.w,safe.x,safe.w),fit(h,ih*base,face.y,face.h,safe.y,safe.h))
    const align=(size,extent,mid,aim)=>{
      const edge=size/2/extent
      return clamp(mid-aim/extent,1-edge,edge)
    }
    x=align(w,iw*base*zoom,face.x,safe.x)
    y=align(h,ih*base*zoom,face.y,safe.y)
  }else if(entry.face){
    const face=entry.face,safe=safeBox(frame,frames,face.w*iw/(face.h*ih))
    const maxZoom=Math.min(1.22,safe.w*.94/(face.w*iw*base),safe.h*.91/(face.h*ih*base))
    // Prefer a full-bleed photo. For close-ups or groups, use a soft fill
    // behind the subject instead of clipping the outside faces.
    const targetX=safe.x,targetY=safe.y-safe.h*.035
    const needed=(size,aim,pixel,t)=>Math.max((size/2+aim)/Math.max(.01,t*pixel),(size/2-aim)/Math.max(.01,(1-t)*pixel))
    zoom=clamp(Math.min(maxZoom,Math.max(1,needed(w,targetX,iw*base,face.x),needed(h,targetY,ih*base,face.y))),.25,1.22)
    if(zoom<1&&face.w*iw*base<=safe.w&&face.h*ih*base<=safe.h*.94)zoom=1
    const align=(size,extent,aim,mid,range,span)=>{
      const ideal=mid-aim/extent
      const edge=size/2/extent
      const room=Math.min(span*.09/extent,Math.max(0,span*.48/extent-range/2))
      const bleed=clamp(ideal,Math.min(edge,.5),Math.max(1-edge,.5))
      return clamp(bleed,ideal-room,ideal+room)
    }
    x=align(w,iw*base*zoom,targetX,face.x,face.w,safe.w)
    y=align(h,ih*base*zoom,targetY,face.y,face.h,safe.h)
  }
  return {x,y,zoom,dw:iw*base*zoom,dh:ih*base*zoom,cover}
}

// Extend just the visible edge colours into unused space. A blurred second
// copy of the whole image can put another face beside the one in the frame.
const surround=document.createElement('canvas')
surround.width=surround.height=192
const detail=document.createElement('canvas')
function paintWithEdges(ctx,im,w,h,x,y,dw,dh,mono,printScale){
  const bg=surround.getContext('2d',{willReadFrequently:true}),n=surround.width
  // The portion beyond the print keeps the blur opaque right to the mask.
  const span=Math.max(w,h)*1.3,k=n/span
  const strips=(size,pos,length)=>{
    const a=n/2-pos*length*k,b=a+length*k,edge=Math.max(1,size*.025)
    const parts=[[0,size,a,b-a]]
    if(a>0)parts.push([0,edge,0,a])
    if(b<n)parts.push([size-edge,edge,b,n-b])
    return parts
  }
  bg.clearRect(0,0,n,n)
  const cols=strips(im.naturalWidth,x,dw),rows=strips(im.naturalHeight,y,dh)
  for(const [sx,sw,dx,width] of cols)for(const [sy,sh,dy,height] of rows){
    bg.drawImage(im,sx,sy,sw,sh,dx,dy,width,height)
  }
  const {a,b}=ctx.getTransform(),res=Math.hypot(a,b)
  ctx.filter='blur('+Math.max(2,res*span*.024)+'px)'+(mono==='none'?'':' '+mono)
  ctx.drawImage(surround,-span/2,-span/2,span,span)

  // Only feather exposed edges, never the interior or the template itself.
  const pw=Math.ceil(w*res),ph=Math.ceil(h*res)
  if(detail.width!==pw||detail.height!==ph){detail.width=pw;detail.height=ph}
  const fg=detail.getContext('2d',{willReadFrequently:true})
  fg.save()
  if(printScale>1)fg.imageSmoothingQuality='high'
  fg.scale(pw/w,ph/h)
  fg.clearRect(0,0,w,h)
  const l=w/2-x*dw,t=h/2-y*dh
  fg.drawImage(im,l,t,dw,dh)
  fg.globalCompositeOperation='destination-out'
  const fade=(x1,y1,x2,y2)=>{
    const gradient=fg.createLinearGradient(x1,y1,x2,y2)
    gradient.addColorStop(0,'black');gradient.addColorStop(1,'transparent')
    fg.fillStyle=gradient
    fg.fillRect(0,0,w,h)
  }
  const soft=Math.min(w,h,dw,dh)*.07
  if(l>.01)fade(l,0,l+soft,0)
  if(l+dw<w-.01)fade(l+dw,0,l+dw-soft,0)
  if(t>.01)fade(0,t,0,t+soft)
  if(t+dh<h-.01)fade(0,t+dh,0,t+dh-soft)
  fg.restore()
  ctx.filter=mono
  ctx.drawImage(detail,-w/2,-h/2,w,h)
  if(printScale>1)detail.width=detail.height=1
}

export function paintFrame(ctx,frame,frames,p,images,printScale=1){
  const {index,w,h,transform,rect,path,border,bw}=frame
  const tile=images[index],im=tile.source||tile
  const iw=tile.source?im.naturalWidth/3:im.naturalWidth,ih=tile.source?im.naturalHeight/2:im.naturalHeight
  const ox=tile.source?iw*(tile.n%3):0,oy=tile.source?ih*Math.floor(tile.n/3):0
  ctx.save()
  if(border){
    ctx.shadowColor='rgba(20,10,5,.28)';ctx.shadowBlur=11*printScale;ctx.shadowOffsetY=5*printScale
    ctx.fillStyle='#fff9ed';ctx.fill(border);ctx.shadowColor='transparent'
  }
  ctx.clip(rect)
  ctx.clip(path)
  ctx.transform(transform.a,transform.b,transform.c,transform.d,transform.e,transform.f)
  const mono=bw?'grayscale(1) contrast(1.08)':'none'
  if(tile.print){
    // The direct QR holds the visible, already positioned pixels of each frame.
    const {bitmap,cols,cell}=tile.print
    const n=frames.indexOf(frame)
    ctx.drawImage(bitmap,n%cols*cell,Math.floor(n/cols)*cell,cell,cell,-w/2,-h/2,w,h)
  }else if(tile.source){
    const k=Math.max(w/iw,h/ih)
    ctx.filter=mono
    ctx.drawImage(im,ox,oy,iw,ih,-iw*k/2,-ih*k/2,iw*k,ih*k)
  }else{
    const {x,y,dw,dh}=placement(frame,frames,im,p.framing?.[index],p.fit)
    if(Math.min(x,1-x)*dw<w/2-.01||Math.min(y,1-y)*dh<h/2-.01){
      paintWithEdges(ctx,im,w,h,x,y,dw,dh,mono,printScale)
    }else{
      ctx.filter=mono
      ctx.drawImage(im,-x*dw,-y*dh,dw,dh)
    }
  }
  ctx.restore()
}
