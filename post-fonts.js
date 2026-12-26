// 按索引保存用户选中的字体，新增款式时在末尾追加。
export const postFonts = [
  {name:'手写', family:'OS Letter', weight:500, file:'Letter'},
  {name:'圆体', family:'OS Round', weight:500, file:'RoundMedium'},
  {name:'宋体', family:'OS Serif', weight:500, file:'Serif', version:'v2'},
  {name:'海报黑', family:'OS Sans', weight:900, file:'Sans', version:'v2'},
  {name:'毛笔楷', family:'OS Brush', weight:400, file:'Brush', lazy:true},
  {name:'快乐体', family:'OS Joy', weight:400, file:'Joy', lazy:true},
  {name:'行草', family:'OS Long', weight:400, file:'Long', lazy:true},
  {name:'黄油体', family:'OS Butter', weight:400, file:'Butter', lazy:true}
]

async function addFace({family,weight},data,unicodeRange='U+0-10FFFF'){
  let bytes
  if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(data)
  else{
    const raw=atob(data)
    bytes=new Uint8Array(raw.length)
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
  }
  const face=new FontFace(family,bytes,{weight:String(weight),unicodeRange})
  document.fonts.add(await face.load())
}

// The four button labels share one small module. Limit each face to its own
// characters so opening the editor never requests four more full typefaces.
async function labels(){
  try{
    const {default:previews}=await import('./assets/type-Labels-v1.mjs')
    await Promise.all(postFonts.filter(f=>f.lazy).map(f=>{
      const range=Array.from(f.name,c=>'U+'+c.codePointAt(0).toString(16)).join(',')
      return addFace(f,previews[f.file],range)
    }))
  }catch{console.warn('未能载入字体预览')}
}

// Keep the English script title outside the numbered Chinese font choices.
const script={family:'OS Script',weight:400,file:'Script'}
const requests=new Map()
function register(face){
  if(!requests.has(face)){
    const file='./assets/type-'+face.file+'-'+(face.version||'v1')+'.mjs'
    const loading=import(file)
      .then(({default:data})=>addFace(face,data))
      .then(()=>true).catch(()=>{
        requests.delete(face)
        console.warn('未能载入 '+face.family+'，已使用系统备用字体')
        return false
      })
    requests.set(face,loading)
  }
  return requests.get(face)
}

let loading
export function preparePostFonts(font,wedding){
  if(font==null){
    return loading??=Promise.all([
      import('./typography.js').then(({prepareType})=>prepareType({kind:'card'})),
      register(postFonts[0]),register(postFonts[1]),register(script),labels()
    ])
  }
  const selected=postFonts[font]||postFonts[0]
  // Sans and Serif are shared with the application shell, which is absent
  // from the standalone reader. Never fetch picker previews on a gift page.
  if(loading)return selected.lazy?register(selected):loading.then(()=>true)
  return Promise.all([register(selected),register(script),wedding&&register(postFonts[2])])
    .then(([ready])=>ready)
}

export function prepareEditorFonts(font){
  const base=preparePostFonts()
  return postFonts[font]?.lazy?Promise.all([base,register(postFonts[font])]):base
}
