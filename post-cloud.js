/* A portable, encrypted copy of the finished print. Drafts and original
   uploads are never read here. The key only travels in the URL fragment. */
const prefix='OurStory-v1.'
const site='https://zxcen0927.github.io/ourstory/'
export const pages=!!document.querySelector('meta[name="ourstory-host"][content="pages"]')
export const local=['localhost','127.0.0.1'].includes(location.hostname)
export const readURL=()=>pages?new URL('gift.html',document.baseURI).href:site+'gift.html'
export const gistPattern=/^[a-f0-9]{32}$/
export function gistAddress(str){
  try{
    const u=new URL(str.trim())
    if(u.protocol!=='https:'||u.host!=='gist.github.com')return
    const match=u.pathname.match(/^\/(?:([a-z0-9-]{1,39})\/)?([a-f0-9]{32})\/?$/i)
    if(match)return {owner:match[1]||'',id:match[2].toLowerCase()}
  }catch{return}
}
function encode(bytes){
  let binary=''
  for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192))
  return btoa(binary).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
const decode=str=>Uint8Array.from(atob(str.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))

export async function packLetter(p){
  if(!crypto.subtle||!Number.isInteger(p.envelope)||p.envelope<0||p.envelope>15)throw Error('请在支持加密的浏览器里打开。')
  const img=new Image(),url=URL.createObjectURL(p.output)
  img.src=url
  const c=document.createElement('canvas')
  c.width=960;c.height=1200
  try{
    await img.decode()
    c.getContext('2d').drawImage(img,0,0,960,1200)
  }finally{URL.revokeObjectURL(url)}
  let jpeg
  for(const q of [.94,.86,.76,.64]){
    jpeg=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',q))
    if(jpeg?.type==='image/jpeg'&&jpeg.size<=690000)break
  }
  if(jpeg?.type!=='image/jpeg'||jpeg.size>690000)throw Error('图片太大，请直接发送动态信件文件。')
  const plain=new Uint8Array(jpeg.size+1)
  plain[0]=p.envelope
  plain.set(new Uint8Array(await jpeg.arrayBuffer()),1)
  const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},true,['encrypt'])
  const iv=crypto.getRandomValues(new Uint8Array(12))
  const encrypted=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,plain))
  const payload=new Uint8Array(iv.length+encrypted.length)
  payload.set(iv);payload.set(encrypted,iv.length)
  return {content:prefix+encode(payload),key:encode(new Uint8Array(await crypto.subtle.exportKey('raw',key)))}
}

// GitHub hosts the ciphertext. Neither the complete link nor the key is part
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
  const match=hash.match(/^#(?:([a-zA-Z0-9-]{1,39})\.)?([0-9a-f]{32})\.([A-Za-z0-9_-]{43})$/)
  if(!match)throw Error('invalid')
  const content=await fetchLetter(match[2],match[1])
  try{
    const data=decode(content.slice(prefix.length))
    const key=await crypto.subtle.importKey('raw',decode(match[3]),'AES-GCM',false,['decrypt'])
    const plain=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:data.subarray(0,12)},key,data.subarray(12)))
    if(plain[0]>15||plain[1]!==255||plain[2]!==216||plain[3]!==255)throw Error()
    return {
      card:URL.createObjectURL(new Blob([plain.subarray(1)],{type:'image/jpeg'})),
      envelope:'./assets/post-env-'+plain[0]+'.png'
    }
  }catch{throw Error('invalid')}
}
