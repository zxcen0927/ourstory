import {prepareType} from './typography.js'

// 按索引保存用户选中的字体，新增款式时在末尾追加。
export const postFonts = [
  {name:'手写', family:'OS Letter', weight:500},
  {name:'圆体', family:'OS Round', weight:500},
  {name:'宋体', family:'OS Serif', weight:500},
  {name:'海报黑', family:'OS Sans', weight:900}
]

async function register(file, {family, weight}){
  try{
    const {default:data} = await import('./assets/type-'+file+'-v1.mjs')
    const bytes = Uint8Array.fromBase64
      ? Uint8Array.fromBase64(data)
      : Uint8Array.from(atob(data), char=>char.charCodeAt(0))
    const face = new FontFace(family, bytes, {weight:String(weight)})
    document.fonts.add(await face.load())
  }catch{
    console.warn('未能载入 '+family+'，已使用系统备用字体')
  }
}

let loading
export async function preparePostFonts(){
  loading ??= Promise.all([
    prepareType({kind:'card'}),
    register('Letter', postFonts[0]),
    register('RoundMedium', postFonts[1]),
    register('Script', {family:'OS Script', weight:400})
  ])
  await loading
}
