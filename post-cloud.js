/* A portable, encrypted copy of the finished print. Drafts and original
   uploads are never read here. The key only travels in the URL fragment. */
const prefix='OurStory-v1.'
const site='https://zxcen0927.github.io/ourstory/'
export const pages=!!document.querySelector('meta[name="ourstory-host"][content="pages"]')
export const local=['localhost','127.0.0.1'].includes(location.hostname)
export const readURL=()=>pages?new URL('gift.html',document.baseURI).href:site+'gift.html'
export const gistPattern=/^[a-f0-9]{32}$/
const relay='https://ourstory-letters-0927.honey-iris-9322.chatgpt.site/letters'
export const letterPattern=/^\d{13}-[a-f0-9]{32}$/
const keyPattern=/^[a-zA-Z0-9_-]{43}$/

// The relay receives only ciphertext. The fragment and the revocation
// credential are separate and never sent together.
async function relayRequest(path,body){
  const ctrl=new AbortController()
  const timer=setTimeout(()=>ctrl.abort(),body===undefined?12000:30000)
  try{
    const response=await fetch(relay+path,{
      method:body===undefined?'GET':'POST',body,credentials:'omit',
      referrerPolicy:'no-referrer',cache:'no-store',signal:ctrl.signal
    })
    if(response.status===404||response.status===410)throw Error('expired')
    if(response.status===429)throw Error('full')
    if(!response.ok)throw Error('http-'+response.status)
    if(Number(response.headers.get('content-length'))>950000)throw Error('response')
    return await response.text()
  }catch(e){
    if(ctrl.signal.aborted)throw Error('timeout')
    if(e instanceof TypeError)throw Error(navigator.onLine===false?'offline':'network')
    throw e
  }finally{clearTimeout(timer)}
}

export async function sendLetter(p){
  const {content,key}=await packLetter(p)
  const text=await relayRequest('',content)
  let result
  try{result=JSON.parse(text)}catch{throw Error('response')}
  const {id,secret,expiresAt}=result||{}
  if(!letterPattern.test(id)||!gistPattern.test(secret)||expiresAt!==Number(id.slice(0,13)))throw Error('response')
  return {id,secret,expiresAt,key}
}

export async function revokeLetter(info){
  if(!letterPattern.test(info?.id)||!gistPattern.test(info.secret))throw Error('invalid')
  await relayRequest('/'+info.id+'/revoke',info.secret)
}

export function letterURL(info){
  if(!info||!keyPattern.test(info.key))return ''
  if(letterPattern.test(info.id))return readURL()+'#v2.'+info.id+'.'+info.key
  if(!gistPattern.test(info.id))return ''
  return readURL()+'#'+(info.owner?info.owner+'.':'')+info.id+'.'+info.key
}

function encode(bytes){
  let binary=''
  for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192))
  return btoa(binary).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
}
const decode=str=>Uint8Array.from(atob(str.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))

const bytesOf=blob=>typeof blob.arrayBuffer==='function'?blob.arrayBuffer():new Promise((resolve,reject)=>{
  const reader=new FileReader()
  reader.onload=()=>resolve(reader.result)
  reader.onerror=()=>reject(reader.error)
  reader.readAsArrayBuffer(blob)
})

export async function finishedImage(output){
  const url=URL.createObjectURL(output)
  try{
    return await new Promise((resolve,reject)=>{
      const image=new Image()
      image.onload=()=>resolve(image)
      image.onerror=()=>reject(Error('image'))
      image.src=url
    })
  }finally{URL.revokeObjectURL(url)}
}

async function jpegBytes(canvas,quality){
  if(canvas.toBlob){
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality)).catch(()=>null)
    if(blob?.type==='image/jpeg'&&blob.size)return new Uint8Array(await bytesOf(blob))
  }
  const data=canvas.toDataURL('image/jpeg',quality)
  if(!data.startsWith('data:image/jpeg;base64,'))throw Error('image')
  return decode(data.split(',')[1])
}

export async function packLetter(p){
  if(!globalThis.crypto?.subtle)throw Error('crypto')
  if(!Number.isInteger(p.envelope)||p.envelope<0||p.envelope>15)throw Error('image')
  const c=document.createElement('canvas')
  c.width=960;c.height=1200
  let jpeg
  try{
    const img=await finishedImage(p.output)
    c.getContext('2d').drawImage(img,0,0,960,1200)
    for(const q of [.90,.80,.68,.55]){
      jpeg=await jpegBytes(c,q)
      if(jpeg.length<=420000)break
    }
  }catch{throw Error('image')}
  finally{c.width=c.height=1}
  if(!jpeg?.length||jpeg.length>690000)throw Error('image')
  const plain=new Uint8Array(jpeg.length+1)
  plain[0]=p.envelope
  plain.set(jpeg,1)
  const {content,key}=await sealBytes(plain)
  return {content:prefix+content,key}
}

export async function sealBytes(plain){
  try{
    const raw=crypto.getRandomValues(new Uint8Array(32))
    const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt'])
    const iv=crypto.getRandomValues(new Uint8Array(12))
    const encrypted=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,plain))
    const payload=new Uint8Array(iv.length+encrypted.length)
    payload.set(iv);payload.set(encrypted,iv.length)
    return {content:encode(payload),key:encode(raw)}
  }catch{throw Error('crypto')}
}

export async function openBytes(content,raw){
  const data=decode(content)
  const key=await crypto.subtle.importKey('raw',decode(raw),'AES-GCM',false,['decrypt'])
  return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:data.subarray(0,12)},key,data.subarray(12)))
}

// Legacy links only. Neither the complete link nor the key is part
// of the request to the API, even when the viewer has a signed-in session.
export async function fetchLetter(id,owner=''){
  if(!gistPattern.test(id))throw Error('invalid')
  const sources=['https://api.github.com/gists/'+id]
  if(/^[a-z0-9-]{1,39}$/i.test(owner))sources.unshift('https://gist.githubusercontent.com/'+owner+'/'+id+'/raw')
  let missing=0
  for(const url of sources){
    const ctrl=new AbortController()
    const timer=setTimeout(()=>ctrl.abort(),12000)
    try{
      const r=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:ctrl.signal})
      if(!r.ok){if(r.status===404)missing++;continue}
      if(Number(r.headers.get('content-length'))>1300000)continue
      let content
      if(url.startsWith('https://api.github.com/')){
        const gist=await r.json()
        content=Object.values(gist.files||{}).find(f=>!f.truncated&&f.content?.trim().startsWith(prefix))?.content
      }else content=await r.text()
      content=content?.trim()
      if(content?.startsWith(prefix)&&content.length<=950000)return content
    }catch{
      // Use the other GitHub delivery endpoint when this host is unavailable.
    }finally{clearTimeout(timer)}
  }
  throw Error(missing===sources.length?'expired':'unavailable')
}

export async function readLetter(hash){
  if(hash==='#demo')return {card:'./assets/letter-demo.jpg',envelope:'./assets/post-env-12.png'}
  if(!globalThis.crypto?.subtle)throw Error('crypto')
  if(hash.startsWith('#d1.'))return (await import('./post-direct.js')).readDirect(hash)
  const current=hash.match(/^#(v2)\.(\d{13}-[a-f0-9]{32})\.([A-Za-z0-9_-]{43})$/)
  const match=current||hash.match(/^#(?:([a-zA-Z0-9-]{1,39})\.)?([0-9a-f]{32})\.([A-Za-z0-9_-]{43})$/)
  if(!match)throw Error('invalid')
  const content=current?await relayRequest('/'+match[2]):await fetchLetter(match[2],match[1])
  if(!content.startsWith(prefix)||content.length>950000)throw Error('unavailable')
  try{
    const plain=await openBytes(content.slice(prefix.length),match[3])
    if(plain[0]>15||plain[1]!==255||plain[2]!==216||plain[3]!==255)throw Error()
    return {
      card:URL.createObjectURL(new Blob([plain.subarray(1)],{type:'image/jpeg'})),
      envelope:'./assets/post-env-'+plain[0]+'.png'
    }
  }catch{throw Error('invalid')}
}
