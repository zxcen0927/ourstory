// An explicit, non-revocable copy. Only the fragment carries the print;
// sending and opening it never needs a connection to the letter relay.
import {readURL,finishedImage,sealBytes,openBytes} from './post-cloud.js'
import {papers,limitFor,isWedding,printPost,paperURL,envURL,loadImage,envelopes} from './post-print.js'
import {preparePostFonts,postFonts} from './post-fonts.js'
import {photoLayout} from './post-frames.js'
import {validStickers,readerCutouts,cutoutReady} from './post-stickers.js'

const maxLength=1850
const grid=n=>Math.ceil(Math.sqrt(n))
const fields=['text','to','from']
const wedding=['weddingOne','weddingTwo','weddingDate','weddingTime','weddingPlace']
const printedFields=i=>fields.concat(isWedding(i)?wedding:i===16?['postDate']:[])

function describe(p){
  const count=Math.min(limitFor(p.post),p.photos.length)
  // Do not include unprinted wedding fields, hidden photo areas or the draft.
  const data=[p.post,p.envelope,p.font??0,count,...printedFields(p.post).map(key=>p[key]||'')]
  if(p.stickers?.length)data.push(p.stickers)
  return data
}

function model(data){
  if(!Array.isArray(data))throw Error('invalid')
  const [post,envelope,font,count,...strings]=data
  if(!data.slice(0,4).every(Number.isInteger)||!papers[post]||!envelopes[envelope]||!postFonts[font]||
    !Number.isInteger(count)||count<0||count>limitFor(post)||(!count&&limitFor(post)))throw Error('invalid')
  const keys=printedFields(post)
  const stickers=strings.length>keys.length?strings.pop():[]
  if(!validStickers(stickers))throw Error('invalid')
  if(strings.length!==keys.length||strings.some(s=>typeof s!=='string'||s.length>100))throw Error('invalid')
  const p={post,envelope,font,stickers}
  keys.forEach((key,i)=>{p[key]=strings[i]})
  return {p,count,frames:photoLayout(post,count).frames}
}

// Sample the finished PNG once, in each frame's own axes. Keep the paper,
// lettering and decorations sharp by reusing the template on the reader.
async function thumbnails(output,frames,budget){
  const img=await finishedImage(output)
  const cols=grid(frames.length),rows=Math.ceil(frames.length/cols)
  const source=document.createElement('canvas'),side=256
  source.width=side*cols;source.height=side*rows
  const ctx=source.getContext('2d')
  ctx.fillStyle='#d6c9c0';ctx.fillRect(0,0,source.width,source.height)
  frames.forEach(({transform,path,rect,w,h},index)=>{
    const {a,b,c,d,e,f}=transform.inverse()
    ctx.save()
    ctx.translate((index%cols+.5)*side,(Math.floor(index/cols)+.5)*side)
    ctx.scale(side/w,side/h)
    ctx.transform(a,b,c,d,e,f)
    ctx.clip(rect);ctx.clip(path)
    ctx.drawImage(img,0,0,560,700)
    ctx.restore()
  })
  const small=document.createElement('canvas')
  let cell=Math.floor(200/Math.sqrt(frames.length))
  let type='image/webp'
  // Budget for the whole URL, including names and Unicode, before building a QR.
  for(const quality of [.62,.45,.34,.28,.22,.16,.10,.06,.03]){
    small.width=cols*cell;small.height=rows*cell
    const dest=small.getContext('2d')
    dest.imageSmoothingQuality='high'
    dest.drawImage(source,0,0,small.width,small.height)
    let encoded=small.toDataURL(type,quality)
    if(!encoded.startsWith('data:'+type+';base64,')){
      type='image/jpeg'
      encoded=small.toDataURL(type,quality)
    }
    const binary=atob(encoded.split(',')[1])
    if(binary.length&&binary.length<=budget)return Uint8Array.from(binary,c=>c.charCodeAt(0))
    cell=Math.max(12,Math.floor(cell*Math.min(.88,Math.sqrt(budget/binary.length)*1.1)))
  }
  throw Error('size')
}

export async function directURL(p){
  const data=describe(p),{frames}=model(data)
  const header=new TextEncoder().encode(JSON.stringify(data))
  const base=readURL()+'#d1.'
  const budget=Math.floor((maxLength-base.length-44)*.75)-28-2-header.length
  if(budget<0)throw Error('size')
  const pixels=frames.length?await thumbnails(p.output,frames,budget):new Uint8Array()
  const plain=new Uint8Array(2+header.length+pixels.length)
  new DataView(plain.buffer).setUint16(0,header.length)
  plain.set(header,2);plain.set(pixels,2+header.length)
  const {content,key}=await sealBytes(plain)
  const url=base+content+'.'+key
  if(url.length>maxLength)throw Error('size')
  return url
}

async function unpack(hash){
  if(hash.length>maxLength)throw Error('invalid')
  const match=hash.match(/^#d1\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]{43})$/)
  if(!match)throw Error('invalid')
  const bytes=await openBytes(match[1],match[2])
  const end=2+new DataView(bytes.buffer).getUint16(0)
  if(end>bytes.length)throw Error('invalid')
  const {p,count,frames}=model(JSON.parse(new TextDecoder().decode(bytes.subarray(2,end))))
  const images=[]
  if(frames.length){
    const pixels=bytes.subarray(end)
    const type=pixels[0]===255&&pixels[1]===216?'image/jpeg':pixels[0]===82&&pixels[1]===73?'image/webp':''
    if(!type)throw Error('invalid')
    const bitmap=await finishedImage(new Blob([pixels],{type}))
    const cols=grid(frames.length),cell=bitmap.naturalWidth/cols
    if(!Number.isInteger(cell)||cell<1||cell>256||bitmap.naturalHeight!==cell*Math.ceil(frames.length/cols))throw Error('invalid')
    for(let i=0;i<count;i++)images.push({print:{bitmap,cols,cell}})
  }else if(end!==bytes.length)throw Error('invalid')
  return {p,images}
}

async function readerPaper(post){
  for(let attempt=0;attempt<2;attempt++){
    let timer
    try{
      return await Promise.race([
        loadImage(paperURL(post)+(attempt?'?retry=1':'')),
        new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('paper')),attempt?9000:6500)})
      ])
    }catch{
      if(attempt)throw Error('paper')
    }finally{clearTimeout(timer)}
  }
}

export async function readDirect(hash,onCover){
  const {p,images}=await unpack(hash).catch(()=>{throw Error('invalid')})
  // Start downloading the envelope alongside the paper. Slow fonts must not
  // prevent reading the message over a mobile connection.
  const envelope='./'+envURL(p.envelope)
  const cover=loadImage(envelope).catch(()=>null)
  if(typeof onCover==='function')cover.then(img=>{if(img)onCover(img)})
  const fonts=Promise.race([preparePostFonts(p.font,isWedding(p.post)).catch(()=>{}),new Promise(r=>setTimeout(r,1500))])
  const [paper,,complete]=await Promise.all([readerPaper(p.post),fonts,readerCutouts(p.stickers)])
  if(!complete)p.stickers=p.stickers.filter(([id])=>cutoutReady(id))
  const canvas=document.createElement('canvas')
  canvas.width=960;canvas.height=1200
  if(!printPost(canvas,p,{paper,images}))throw Error('layout')
  const image=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
  if(!image)throw Error('image')
  return {card:URL.createObjectURL(image),envelope,cover,format:'png',missingStickers:!complete,compressedPhotos:images.length>0}
}
