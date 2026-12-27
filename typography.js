// WOFF2 subsets travel as local modules so existing offline installations can
// use the same type without restarting the server or changing the origin.
async function register(family,weight){
  try{
    // A variable import keeps the font files out of the inline Pages bundle.
    const file='./assets/type-'+family+'-v2.mjs'
    const {default:data}=await import(file)
    const bytes=Uint8Array.fromBase64
      ? Uint8Array.fromBase64(data)
      : decode(data)
    const face=new FontFace('OS '+family,bytes,{weight})
    document.fonts.add(await face.load())
  }catch{
    console.warn('未能载入 '+family+'，已使用系统备用字体')
  }
}

function decode(data){
  const raw=atob(data),bytes=new Uint8Array(raw.length)
  for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i)
  return bytes
}

let reading
const loadReading=()=>reading??=register('Sans','100 900')
const hosted=document.querySelector('meta[name="ourstory-host"]')
export const uiType=(async()=>{
  if(hosted)await new Promise(resolve=>setTimeout(resolve,100))
  await Promise.all([
    register('Numbers','100 900'),
    register('Display','700'),
    hosted?null:loadReading()
  ])
})()
// Leave bandwidth for the cover. Respect data saver until an actual export
// or editor needs the large Chinese font. Both paths share one request.
if(hosted&&!navigator.connection?.saveData){
  setTimeout(loadReading,1500)
}

// Only the printed cards and the letter-style film use Chinese serif text.
let letterType
export function prepareType(template){
  if(template.kind!=='card'&&template.style!=='paper')return Promise.all([uiType,loadReading()])
  return letterType??=Promise.all([uiType,loadReading(),register('Serif','500')])
}
