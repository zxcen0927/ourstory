import {postFonts} from './post-fonts.js'
import {paintStickers} from './post-stickers.js'
import {designs,captions} from './store.js'
import {paintFrame} from './post-frames.js'
const colors={
  sunset:['#282641','#fff1de','#f7b788'],lilac:['#e4e2f1','#32395f','#655591'],
  white:['#fffcf5','#32395f','#9b7151'],pink:['#ffebf2','#4b3048','#bd396a'],paper:['#f5e6cc','#523638','#8b5740']
}
// Read the same stacks as the UI. Canvas pixels don't update after a font swap.
const type=getComputedStyle(document.documentElement)
const reading=type.getPropertyValue('--face-reading').trim()||'sans-serif'
const letterFace=type.getPropertyValue('--face-letter').trim()||reading
const stampFace=type.getPropertyValue('--face-stamp').trim()||'serif'
const font=(size,weight=500,face=reading)=>weight+' '+size+'px '+face
const stampFont='italic '+font(66,400,stampFace)
export function loadImage(src){
  const im=new Image()
  im.src=src
  return im.decode().then(()=>im)
}
export function photoFile(file){
  if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('请选择 JPG、PNG 或 WebP 照片')
  if(file.size>15*1024*1024)throw Error('单张照片不能超过 15 MB')
  return createImageBitmap(file).then(async bitmap=>{
    try {
      if(!bitmap.width||!bitmap.height)throw Error()
      const scale=Math.min(1,2560/Math.max(bitmap.width,bitmap.height))
      if(scale===1)return file
      const surface=document.createElement('canvas')
      try{
        surface.width=Math.max(1,Math.round(bitmap.width*scale))
        surface.height=Math.max(1,Math.round(bitmap.height*scale))
        const ctx=surface.getContext('2d')
        ctx.imageSmoothingQuality='high'
        ctx.drawImage(bitmap,0,0,surface.width,surface.height)
        return await toBlob(surface,'image/png')
      }finally{surface.width=surface.height=1}
    }finally{bitmap.close()}
  }).catch(()=>{throw Error('无法读取这张照片，请更换文件后重试')})
}
function toBlob(c,type='image/png'){
  return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('无法导出图片')),type))
}
export const png=c=>toBlob(c)
function photo(ctx,source,x,y,w,h,fit,zoom=1){
  const {image=source,pic}=source
  const a=pic==null?image.width:512, b=pic==null?image.height:512
  const scale=(fit==='contain'?Math.min:Math.max)(w/a,h/b)*zoom
  ctx.save()
  ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()
  ctx.drawImage(image,pic==null?0:pic%3*512,pic==null?0:Math.floor(pic/3)*512,a,b,x+(w-a*scale)/2,y+(h-b*scale)/2,a*scale,b*scale)
  ctx.restore()
}
// Canvas has no CSS line-break support. Keep emoji intact and move the
// preceding character with a closing mark if it would start the next line.
const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh-CN'):null
const opening=/[（【「『《〈“‘(\[]/u
const closing=/[，。、；：？！…％）】」』》〉”’.,;:!?%)\]]/u
function wrap(ctx,text,width){
  const lines=[]
  for(const para of text.split('\n')){
    const chars=segmenter?Array.from(segmenter.segment(para),part=>part.segment):Array.from(para)
    let line=''
    for(let i=0;i<chars.length;i++){
      if(line&&ctx.measureText(line+chars[i]).width>width){
        let end=i
        while(end>0&&(opening.test(chars[end-1])||closing.test(chars[end])))end--
        const carry=chars.slice(end,i).join('')
        if(carry.length&&carry.length<line.length){
          lines.push(line.slice(0,-carry.length))
          line=carry
        }else{
          lines.push(line)
          line=''
        }
      }
      line+=chars[i]
    }
    lines.push(line)
  }
  return lines
}
function message(ctx,text,y,w,h,size,align='center',serif=false,face){
  let lines,lh
  // A 1080px master is shown at roughly a third of its original size.
  for(;size>=30;size-=2){
    ctx.font=face?font(size,face.weight,'"'+face.family+'", '+letterFace):serif?font(size,500,letterFace):font(size,550)
    lines=wrap(ctx,text,w)
    lh=size*(size<=48?1.5:1.3)
    if(lines.length*lh<=h)break
  }
  if(size<30)return false
  ctx.textAlign=align
  lines.forEach((line,i)=>ctx.fillText(line,align==='center'?540:100,y+h/2+(i-(lines.length-1)/2)*lh+size*.34,w))
  ctx.textAlign='center'
  return true
}
function surface(el,h,fill,ink){
  const ctx=el.getContext('2d',{alpha:false})
  ctx.setTransform(el.width/1080,0,0,el.height/h,0,0)
  ctx.fillStyle=fill;ctx.fillRect(0,0,1080,h);ctx.fillStyle=ink;ctx.textAlign='center'
  return ctx
}
function stamp(ctx,t,x,y,color){
  ctx.save()
  ctx.translate(x,y);ctx.rotate(-.038)
  ctx.fillStyle=color;ctx.font=stampFont
  ctx.fillText(t.en,0,0,880);ctx.restore()
}
// Classic cards use a 1080-pixel master. Express the tilted print on the
// same 560-pixel grid used for dragging and for stationery.
export function classicFrame(p){
  const style=designs[p.template].style,angle=style==='pink'?-.036:style==='paper'?.04:0
  const k=560/1080,w=894*k,h=592*k
  const transform=new DOMMatrix().translate(540*k,392*k).rotate(angle*180/Math.PI)
  const local=new Path2D(),rect=new Path2D()
  local.rect(-w/2,-h/2,w,h)
  rect.addPath(local,transform)
  // Leave headroom for the tape across the top of the print.
  return {index:0,w,h,transform,path:rect,rect,angle,safe:{x:0,y:24*k,w,h:h-48*k}}
}
export function drawCard(el,p,img){
  const t=designs[p.template], [bg,ink,accent]=colors[t.style]
  const ctx=surface(el,1350,bg,ink)
  const letter=t.style==='paper',frame=classicFrame(p)
  ctx.save()
  ctx.translate(540,392);ctx.rotate(frame.angle)
  ctx.fillStyle='#fff';ctx.shadowColor='#30244628';ctx.shadowBlur=36;ctx.shadowOffsetY=12
  ctx.fillRect(-463,-312,926,628);ctx.shadowColor='transparent'
  if(img.pic!=null)photo(ctx,img,-447,-296,894,592,p.fit)
  else{
    ctx.save()
    ctx.setTransform(el.width/560,0,0,el.height/700,0,0)
    paintFrame(ctx,frame,[frame],p,[img])
    ctx.restore()
  }
  ctx.fillStyle=letter?'#d8be92b8':'#f7d4b2ba'
  ctx.rotate(.13);ctx.fillRect(-145,-331,220,56)
  ctx.restore()
  stamp(ctx,t,540,824,accent)
  ctx.fillStyle=ink
  if(p.to){ctx.font=font(36,650);ctx.fillText('亲爱的'+p.to,540,902,884)}
  const ok=message(ctx,p.text,p.to?926:870,886,p.to?272:328,54,letter?'left':'center',true,postFonts[p.font])
  ctx.fillStyle=accent;ctx.font=font(40,500,letterFace)
  ctx.fillText(p.from?'—  '+p.from:'✦',540,1272,890)
  ctx.save()
  ctx.scale(1080/560,1350/700)
  paintStickers(ctx,p.stickers)
  ctx.restore()
  return ok
}
export function sceneSources(p,images){
  return captions(p).map(s=>({...s,src:images[s.photo]}))
}
export function frame(el,p,scenes,seconds){
  const t=designs[p.template], [bg,ink,accent]=colors[t.style]
  const idx=Math.min(2,Math.floor(seconds/4)), part=(seconds-4*idx)/4
  const {src,text}=scenes[idx]
  const ctx=surface(el,1920,bg,ink)
  const full=t.style==='sunset',letter=t.style==='paper'
  const phase=idx===1?1-part:part
  const zoom=p.fit==='contain'?.94+.06*phase:1+.07*phase
  if(full&&p.fit==='contain'){
    // Show the whole photo on a softly tinted background in portrait videos.
    ctx.save()
    ctx.globalAlpha=.25
    photo(ctx,src,0,0,1080,1920,'cover',1.35)
    ctx.globalAlpha=1
    const shade=ctx.createLinearGradient(0,0,0,1920)
    shade.addColorStop(0,'#17172bbb');shade.addColorStop(.4,'#18172c22');shade.addColorStop(1,'#15152daa')
    ctx.fillStyle=shade;ctx.fillRect(0,0,1080,1920)
    ctx.translate(540,834)
    ctx.rotate((idx-1)*.022)
    photo(ctx,src,-525,-563,1050,1126,p.fit,zoom)
    ctx.restore()
  }else if(full){
    photo(ctx,src,0,0,1080,1920,p.fit,zoom)
    const g=ctx.createLinearGradient(0,0,0,1920)
    g.addColorStop(0,'#19182d77');g.addColorStop(.32,'#19182d00');g.addColorStop(.54,'#19182d00');g.addColorStop(1,'#15142ccf')
    ctx.fillStyle=g;ctx.fillRect(0,0,1080,1920)
  }else{
    ctx.save();ctx.translate(540,785)
    if(letter||t.scene==='毕业')ctx.rotate((idx%2?1:-1)*.048)
    ctx.fillStyle='white';ctx.shadowColor='#2c264026';ctx.shadowBlur=26
    ctx.fillRect(-492,-544,984,1100);ctx.shadowColor='transparent'
    photo(ctx,src,-475,-527,950,1040,p.fit,zoom)
    ctx.restore()
    stamp(ctx,t,540,170,accent)
  }
  if(full&&t.id!==0)stamp(ctx,t,540,310,accent)
  ctx.fillStyle=ink
  ctx.font=font(44,650)
  if(p.to && idx===0)ctx.fillText('给 '+p.to,540,full?198:1430,920)
  if(idx===2 && p.from)ctx.fillText('— '+p.from,540,1780,900)
  ctx.globalAlpha=Math.min(1,.5+part*5, .55+(1-part)*5)
  if(full){ctx.shadowColor='#171731ba';ctx.shadowBlur=14}
  const ok=message(ctx,text,1450,934,275,62,'center',letter)
  ctx.globalAlpha=1;ctx.shadowColor='transparent'
  // A short dip between the three four-second scenes.
  const fade=Math.max(0,1-Math.min(part,1-part)*24)
  if(fade&&seconds>.25&&seconds<11.75){
    ctx.globalAlpha=fade*.68;ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1920);ctx.globalAlpha=1
  }
  if(!ok)throw Error('第 '+(idx+1)+' 幕换行过多，请减少换行')
}

const fps=24,frames=fps*12
const yieldTask=()=>new Promise(res=>setTimeout(res,0))
export async function encode(p,images,progress,signal){
  const scenes=sceneSources(p,images)
  const c=document.createElement('canvas')
  const width=c.width=1080, height=c.height=1920
  if(!window.VideoEncoder)throw Error('此浏览器无法本地编码，请在新版 Chrome 或 Edge 的本机页面中使用。')
  let failure
  for(const codec of ['avc1.420028','vp8','vp09.00.40.08']){
    signal.throwIfAborted()
    const isMP4=codec.startsWith('avc')
    const config={codec,width,height,bitrate:5000000,framerate:fps,latencyMode:'realtime',...(isMP4?{avc:{format:'avc'}}:{})}
    if(!(await VideoEncoder.isConfigSupported(config)).supported)continue
    const lib=isMP4?await import('./vendor/mp4-muxer.mjs'):await import('./vendor/webm-muxer.mjs')
    signal.throwIfAborted()
    const target=new lib.ArrayBufferTarget()
    const mux=new lib.Muxer({target,video:{codec:isMP4?'avc':codec==='vp8'?'V_VP8':'V_VP9',width,height,frameRate:fps},...(isMP4?{fastStart:'in-memory'}:{})})
    let err,n=0
    const enc=new VideoEncoder({output:(chunk,meta)=>{
      try{mux.addVideoChunk(chunk,meta);progress(++n/frames)}catch(e){err=e}
    },error:e=>{err=e}})
    try{
      enc.configure(config)
      for(let f=0;f<frames;f++){
        if(f%6===0)await yieldTask()
        while(!err && enc.encodeQueueSize>5){signal.throwIfAborted();await yieldTask()}
        signal.throwIfAborted()
        if(err)throw err
        frame(c,p,scenes,f/fps)
        const timestamp=Math.round(f*1e6/fps)
        const v=new VideoFrame(c,{timestamp,duration:Math.round((f+1)*1e6/fps)-timestamp})
        try{enc.encode(v,{keyFrame:f%(fps*2)===0})}finally{v.close()}
      }
      await enc.flush()
      signal.throwIfAborted()
      if(err||n!==frames)throw err||Error('编码未完成')
      mux.finalize()
      return new Blob([target.buffer],{type:isMP4?'video/mp4':'video/webm'})
    }catch(e){
      if(signal.aborted||e.message.includes('换行'))throw e
      failure=err||e
    }finally{if(enc.state!=='closed')enc.close()}
  }
  throw Error(failure?'设备编码失败，请关闭其他占用资源的程序后重试。':'当前环境缺少视频编码器，请换用新版 Chrome 或 Edge。')
}
