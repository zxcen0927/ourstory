// WOFF2 subsets travel as local modules so existing offline installations can
// use the same type without restarting the server or changing the origin.
async function register(family,weight){
  try{
    const {default:data}=await import('./assets/type-'+family+'-v2.mjs')
    const bytes=Uint8Array.fromBase64
      ? Uint8Array.fromBase64(data)
      : Uint8Array.from(atob(data),char=>char.charCodeAt(0))
    const face=new FontFace('OS '+family,bytes,{weight})
    document.fonts.add(await face.load())
  }catch{
    console.warn('未能载入 '+family+'，已使用系统备用字体')
  }
}

export const uiType=Promise.all([
  register('Numbers','100 900'),
  register('Display','700'),
  register('Sans','100 900')
])

// Only the printed cards and the letter-style film use Chinese serif text.
let letterType
export function prepareType(template){
  if(template.kind!=='card'&&template.style!=='paper')return uiType
  return letterType??=Promise.all([uiType,register('Serif','500')])
}
