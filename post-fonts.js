// 按索引保存用户选中的字体，新增款式时在末尾追加。
export const postFonts = [
  {name:'手写', family:'OS Letter', weight:500},
  {name:'圆体', family:'OS Round', weight:500},
  {name:'宋体', family:'OS Serif', weight:500},
  {name:'海报黑', family:'OS Sans', weight:900}
]

async function register(file, {family, weight},version='v1'){
  try{
    const {default:data} = await import('./assets/type-'+file+'-'+version+'.mjs')
    const bytes = Uint8Array.fromBase64
      ? Uint8Array.fromBase64(data)
      : Uint8Array.from(atob(data), char=>char.charCodeAt(0))
    const face = new FontFace(family, bytes, {weight:String(weight)})
    document.fonts.add(await face.load())
  }catch{
    console.warn('未能载入 '+family+'，已使用系统备用字体')
  }
}

const script={family:'OS Script',weight:400}
let loading
export function preparePostFonts(font,wedding){
  if(font!=null)return prepareReaderFonts(font,wedding)
  return loading??=Promise.all([
    import('./typography.js').then(({prepareType})=>prepareType({kind:'card'})),
    register('Letter',postFonts[0]),
    register('RoundMedium',postFonts[1]),
    register('Script',script)
  ])
}

// The viewer needs only the printed text, not the editor or its font picker.
const readerFonts=new Map()
function prepareReaderFonts(font,wedding){
  const ids=new Set([font,4])
  if(wedding)ids.add(2)
  return Promise.all([...ids].map(id=>{
    if(!readerFonts.has(id)){
      const file=['Letter','RoundMedium','Serif','Sans','Script'][id]
      const face=id===4?script:postFonts[id]
      readerFonts.set(id,register(file,face,id===2||id===3?'v2':'v1'))
    }
    return readerFonts.get(id)
  }))
}
