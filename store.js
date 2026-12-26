let db
const open = new Promise((resolve,reject)=>{
  const req=indexedDB.open('OurStory-Local',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('items',{keyPath:'id'})
  req.onerror=()=>reject(req.error)
  req.onsuccess=()=>{ db=req.result;resolve() }
})
async function transaction(mode,action){
  if(!db)await open
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('items',mode)
    const request=action(tx.objectStore('items'))
    if(mode==='readwrite')tx.commit?.()
    tx.oncomplete=()=>resolve(request.result)
    tx.onabort=()=>reject(tx.error)
    tx.onerror=()=>reject(tx.error)
  })
}
export const readAll=()=>transaction('readonly',s=>s.getAll())
export const put=item=>transaction('readwrite',s=>s.put(item))
export const remove=id=>transaction('readwrite',s=>s.delete(id))
// Older mobile webviews have getRandomValues but lack randomUUID.
export const uid=()=>crypto.randomUUID?.()||'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{
  const n=crypto.getRandomValues(new Uint8Array(1))[0]
  return (c==='x'?n&15:8|(n&3)).toString(16)
})
export const prefs={id:'settings',name:'',sign:'',favs:[],history:[],fit:'cover',record:true}
export const scenes=['生日','婚礼','旅行','纪念日','毕业','感谢','节日']
export const designs=[
  ['日落胶片','film','纪念日',0,'sunset','Sunset'],
  ['婚礼手记','film','婚礼',5,'white','Wedding'],
  ['许个愿吧','card','生日',4,'pink','Happy Birthday'],
  ['海风日记','film','旅行',2,'lilac','Sea Breeze'],
  ['生日放映室','film','生日',4,'sunset','Birthday'],
  ['写给你的信','card','感谢',1,'paper','Thank You'],
  ['那年夏天','film','毕业',3,'lilac','Summer'],
  ['并肩的日子','card','纪念日',0,'white','Together'],
  ['一路有你','film','感谢',1,'paper','For You'],
  ['节日来信','card','节日',5,'pink','Best Wishes'],
  ['奔赴山海','card','旅行',2,'lilac','Postcard'],
  ['下一站见','card','毕业',3,'paper','See You'],
  ['爱的誓言','card','婚礼',5,'white','Forever'],
  ['团聚时光','film','节日',4,'sunset','Reunion']
].map(([name,kind,scene,pic,style,en],id)=>({id,name,kind,scene,pic,style,en}))
export const styles={sunset:'日落胶片',pink:'玫瑰奶油',paper:'手写来信',white:'纯白相册',lilac:'雾紫柔光'}
export const kinds={card:'电子贺卡',film:'纪念短片'}
export function project(index){
  const t=designs[index]
  return {id:uid(),kind:t.kind,template:t.id,name:t.name,to:'',relation:'',from:prefs.sign,photos:[],fit:prefs.fit,
    step:'photos',answers:[],turn:0,text:'',edits:{},order:[0,1,2],output:null}
}
export const firstLines=['你最想记住这张照片里的什么？','看到这张照片，你想对谁说句话？','还记得按下快门时的心情吗？']
export function question(p,i,alt=0){
  const last=p.answers.slice(0,i).reverse().find(a=>a?.value)
  if(alt)return ['如果用一个词形容当时，你会选什么？','有没有一句一直没来得及说的话？','你希望对方看完后，有什么感觉？'][i]
  if(i===0)return firstLines[p.template%3]
  if(i===2)return '最后，有什么想对'+(p.to||p.relation||'对方')+'说的吗？'
  if(!last)return '再看一眼照片，哪个细节让你停了下来？'
  const hint=Array.from(last.value).slice(0,14).join('')+(Array.from(last.value).length>14?'…':'')
  return '你说「'+hint+'」，'+(/谢谢|感谢|陪伴/.test(hint)?'最想感谢的是哪一点？':/开心|笑|快乐|幸福/.test(hint)?'是什么让你这么开心？':'说到这里，你又想起了什么？')
}
export const captions=p=>p.order.map(i=>({i,photo:p.edits[i]?.photo??i%p.photos.length,text:p.edits[i]?.hidden?'':p.edits[i]?.text??(p.answers[i]?.keep?p.answers[i].value:'')}))
