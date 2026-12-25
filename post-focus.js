// Read a small local copy, then release it. Neither the pixels nor the detection
// results are posted to the delivery server. A missing detector leaves center crop usable.
const jobs=new WeakMap()
let queue=Promise.resolve(),worker,idle
function stop(){
  clearTimeout(idle)
  worker?.terminate()
  worker=null
}
async function detect(image){
  try{
    const scale=Math.min(1,512/Math.max(image.naturalWidth,image.naturalHeight))
    const canvas=document.createElement('canvas')
    const w=canvas.width=Math.max(1,Math.round(image.naturalWidth*scale))
    const h=canvas.height=Math.max(1,Math.round(image.naturalHeight*scale))
    const ctx=canvas.getContext('2d')
    ctx.drawImage(image,0,0,w,h)
    const pixels=new Uint8Array(ctx.getImageData(0,0,w,h).data.buffer)
    clearTimeout(idle)
    worker??=new Worker(new URL('./post-detect.js',import.meta.url))
    const boxes=await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('timeout')),5000)
      worker.onmessage=({data})=>{
        clearTimeout(timer)
        if(data.error)reject(Error(data.error))
        else resolve(data.boxes)
      }
      worker.onerror=e=>{clearTimeout(timer);e.preventDefault();reject(Error('detector unavailable'))}
      worker.postMessage({pixels,w,h},[pixels.buffer])
    })
    idle=setTimeout(stop,15000)
    if(!boxes.length)return null
    // Preserve a group as one subject. Disregard very small background faces.
    const largest=Math.max(...boxes.map(b=>b[2]*b[3]))
    let left=1,top=1,right=0,bottom=0
    for(const [x,y,width,height] of boxes){
      if(width*height<largest*.09)continue
      left=Math.min(left,x);top=Math.min(top,y)
      right=Math.max(right,x+width);bottom=Math.max(bottom,y+height)
    }
    left=Math.max(0,left);top=Math.max(0,top);right=Math.min(1,right);bottom=Math.min(1,bottom)
    if(right<=left||bottom<=top)return null
    return {x:(left+right)/2,y:(top+bottom)/2,w:right-left,h:bottom-top}
  }catch{
    stop()
    return null
  }
}
export function subject(file,image){
  if(!jobs.has(file)){
    queue=queue.then(()=>detect(image))
    jobs.set(file,queue)
  }
  return jobs.get(file)
}

// object-position percentages apply to the part clipped off a square thumbnail.
export function focusThumbnail(thumb,image,face){
  if(!face){thumb.style.objectPosition='';return}
  const w=image.naturalWidth,h=image.naturalHeight,side=Math.min(w,h)
  const offset=(size,mid)=>size===side?50:100*Math.max(0,Math.min(1,(mid*size-side/2)/(size-side)))
  thumb.style.objectPosition=offset(w,face.x)+'% '+offset(h,face.y)+'%'
}
