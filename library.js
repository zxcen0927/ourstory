import {designs,styles,kinds} from './store.js'
import {papers,paperSets,occasions,isWedding,groupFor,limitFor,proofAssets,printPost,suggestions} from './post-print.js'
import {drawCard,loadImage} from './media.js'
import {prepareType} from './typography.js'
import {classicWords} from './post-words.js'

// The original IDs and proof sheet slots are still used by saved projects.
// Only the active designs can be selected, searched or opened as new cards.
const originalCards=designs.filter(d=>d.kind==='card')
const classic=originalCards.filter(d=>d.id===2||d.id===5)
const films=designs.filter(d=>d.kind==='film')
const stationery=papers.map(([name,en],post)=>{
  const group=groupFor(post)
  const scene=['生日','节日','表白','纪念日','感谢','毕业','婚礼'][group]
  return {id:1000+post,post,name,en,scene,kind:'card',group}
})
export const library=[...films,...[6,0,1,2,3,4,5].flatMap(group=>paperSets[group].map(i=>stationery[i])),...classic]
const available=new Map(library.map(t=>[String(t.id),t]))
export const templateById=id=>available.get(String(id))
export const previewGroup=t=>t.post!=null?paperSets[t.group].map(i=>stationery[i]):t.kind==='film'?films:classic
// One or two picks per occasion. Search and filters still use the full catalog.
export const recommended=[6,1029,1040,3,5,1038,1,2,1017,0,1020,1002,1039].map(templateById)
export const countLabel=i=>!limitFor(i)?'无需照片':(limitFor(i)===1?'1':'1–'+limitFor(i))+' 张照片'
export const cardType=t=>t.post!=null&&isWedding(t.post)?'婚礼请柬':'电子贺卡'
export const cardCount=t=>t.post==null?'1 张照片':countLabel(t.post)
export const specs=t=>t.kind==='film'?'纪念短片 · 12 秒':cardType(t)+' · '+cardCount(t)
export function matches(t,{filter,format,query}){
  if(format!=='全部'&&t.kind!==format)return false
  if(!['推荐','全部',t.scene,t.kind==='card'?'贺卡':'短片'].includes(filter))return false
  const terms=[t.name,t.scene,t.en,kinds[t.kind],styles[t.style],specs(t)]
  if(t.kind==='film')terms.push('视频 祝福短片')
  else terms.push('卡片',cardType(t)==='婚礼请柬'?'请帖 喜帖':'')
  if(t.post!=null){
    terms.push(...occasions[t.group].slice(0,2),limitFor(t.post)>1?'多图拼贴':limitFor(t.post)?'单张照片':'免照片 无图')
  }
  const text=terms.join(' ').toLowerCase()
  return query.trim().toLowerCase().split(/\s+/).every(word=>text.includes(word))
}

// The same 4:5 proofs are used for thumbnails, the active print and zoom.
// The JPEG contact sheet is built from these samples in a clean browser.
export const prints=[...stationery,...originalCards]
export function thumbnail(t){
  const n=prints.indexOf(t)
  return `background-image:url('assets/post-prints.jpg');background-size:500% ${Math.ceil(prints.length/5)*100}%;background-position:${n%5*25}% ${Math.floor(n/5)*100/(Math.ceil(prints.length/5)-1)}%`
}
export function samplePost(i){
  const model={post:i,font:0,fit:'cover',text:suggestions(i)[0]}
  if(isWedding(i))Object.assign(model,{weddingOne:'Lin',weddingTwo:'Yu',weddingDate:'2027-05-20',weddingTime:'16:00'})
  return model
}
let atlas
export async function renderPrint(canvas,t,personal,src){
  if(t.post!=null){
    return printPost(canvas,samplePost(t.post),await proofAssets(t.post))
  }
  const model=personal?{...personal,template:t.id}:{template:t.id,fit:'cover',text:classicWords(t.id)[0]}
  const [image]=await Promise.all([src?loadImage(src):(atlas??=loadImage('assets/photos.webp')),prepareType(t)])
  return drawCard(canvas,model,src?image:{image,pic:t.pic})
}
