import {stickers,stickerLimit,paintStickerThumb,vintage,loadCutouts} from './post-stickers.js'
import {papers,groupFor,paperURL} from './post-print.js'
import {postFonts} from './post-fonts.js'

// Keep hit areas, outlines and resizing controls out of the exported canvas.
export function fontChoices(p){
  return '<div class="post-fonts" role="group" aria-label="艺术字体">'+postFonts.map((f,i)=>
    `<button type="button" data-act="postFont:${i}" class="post-font" aria-pressed="${(p.font??2)===i}"><span style="font-family:'${f.family}';font-weight:${f.weight}">${f.name}</span></button>`).join('')+'</div>'
}

// Paper indices are stable in saved drafts. The first three motifs also appear
// on the editing rail. Keep the rest accessible even without a matching paper.
const accents=[
  [34,35,150,88,64,93,135,32,33,36,210,37], // 派对剪贴簿
  [33,51,117,89,36,98,140,14,32,34,202,35], // 草莓剧场
  [46,40,112,103,85,43,205,105,41,42,187,44], // 星夜相片树
  [43,44,130,41,92,61,201,40,42,45,112,46], // 冬青与灯火
  [96,99,165,52,89,50,183,49,48,94,115,60], // 蕾丝心事
  [52,94,143,53,60,95,159,83,48,49,207,51], // 花邮情书
  [82,99,145,79,87,63,119,100,81,86,209,80], // 天鹅湖畔
  [61,62,201,58,50,85,205,71,70,93,134,49], // 烛光序曲
  [91,81,208,99,95,83,211,96,82,86,206,60], // 橄榄蕾丝
  [79,100,119,90,80,78,209,87,81,82,160,83], // 蓝花手札
  [68,83,206,69,72,95,116,91,64,93,208,80], // 山野来信
  [72,95,212,68,93,64,159,53,67,69,167,90], // 远方邮票
  [54,50,165,70,108,92,128,53,49,51,168,52], // 红桃 A
  [63,52,119,53,94,96,124,49,48,59,146,51], // 信鸽与心
  [49,48,145,46,62,54,201,57,50,51,205,52], // 鎏金双心
  [50,53,146,54,51,92,165,61,48,49,207,52], // 丝绒情书
  [93,64,153,88,51,70,197,108,71,58,143,107], // 圈住这天
  [70,71,142,104,64,105,197,93,58,92,134,110], // 黑胶三连拍
  [83,96,113,95,99,81,206,52,86,60,147,59], // 手稿花边
  [58,62,145,49,61,50,114,47,48,96,201,57], // 双心晚宴
  [67,69,156,72,65,90,136,103,66,64,124,68], // 云端毕业照
  [104,65,201,105,110,64,139,103,66,67,196,68], // 银星年鉴
  [34,32,148,39,37,106,154,102,33,35,195,36], // 许愿派对
  [90,79,143,100,87,101,114,80,78,81,160,82], // 蓝兔邮戳
  [40,103,114,42,90,44,163,101,41,43,209,45], // 企鹅之约
  [85,69,205,46,34,107,112,103,40,41,176,105], // 月下气球
  [60,51,209,59,94,86,113,99,32,33,140,34], // 丝带花园
  [109,49,203,106,104,111,196,56,105,110,142,107], // 银色心匣
  [64,66,197,93,67,69,204,68,65,72,153,90], // 那年与今天
  [48,51,209,96,49,59,145,57,56,58,210,60], // 心钥花结
  [56,58,145,57,49,62,156,63,59,60,119,61], // 双心喜宴
  [59,53,156,50,52,54,146,51,56,57,165,58], // 玫瑰喜报
  [55,84,207,57,56,51,149,60,58,59,159,61], // 猫咪证婚人
  [57,63,119,99,81,62,145,56,58,59,209,60], // 象牙留影
  [62,71,134,61,46,85,205,58,56,57,201,59], // 灯下舞会
  [47,58,164,34,105,70,201,110,56,57,195,59], // 微醺派对
  [63,48,112,52,96,49,165,106,56,57,180,58], // 丘比特之约
  [89,102,137,94,98,106,143,84,51,99,183,38], // 粉格明信片
  [77,74,125,76,73,75,118,111,107,86,123,106], // 海底来信
  [80,86,211,83,79,87,206,81,78,82,113,84], // 窗边花语
  [32,35,148,37,33,34,135,89,36,38,150,39], // 蛋糕搬运队
]
const topics=[
  ['生日派对',[32,33,34,35,36,37,38,39,88,51,102,106,5,14,1,27,148,135,150,154,155,151,161,202]],
  ['圣诞冬夜',[40,41,42,43,44,45,46,47,92,85,103,13,112,130,201,205]],
  ['心动情书',[48,49,50,51,52,53,54,55,97,108,96,94,11,15,3,2,115,165,180,183,112,145,117,129]],
  ['纪念时光',[64,70,71,93,58,107,105,85,49,89,98,102,30,19,23,20,197,134,142,204]],
  ['花园来信',[78,79,80,81,82,83,84,86,87,95,91,100,4,8,21,24,208,211,113,206,116,198,120,130]],
  ['毕业远行',[65,66,67,64,68,69,72,90,93,95,104,103,153,156,136,124,166,207,159,160]],
  ['婚礼祝愿',[56,57,58,59,60,61,62,63,48,49,51,96,99,110,111,12,145,119,156,209]],
  ['海底星光',[73,74,75,76,77,111,107,39,101,105,10,31,125,118,123,126]]
]
const textures=[
  ['毛绒布艺',[97,98,101,102,50,96,99,100,199,204,198,200]],
  ['镜面金属',[104,105,109,110,56,49,48,54,201,205]],
  ['果冻幻彩',[106,107,108,111,39,77,54,105,203,202,210,214]],
  ['刺绣蕾丝',[96,99,100,103,46,102,101,57,211,213]],
  ['纸胶票根',[88,89,90,91,92,93,94,95,197,206,207,212]],
  ['丝绒缎带',[50,51,37,43,57,60,63,66,16,19,22,0,209]],
  ['复古剪贴',Array.from({length:16},(_,i)=>i+16),'romantic'],
  ['手绘日常',Array.from({length:16},(_,i)=>i),'doodle']
]
const fresh=[
  ['童话印记',[112,113,114,115,116,117,118,119,120,121,122,123,124,125,126,127,128,129,130]],
  ['波点女孩',[131,132,133,134,135,136]],
  ['手绘女孩',[137,138,139,140,141,142]],
  ['祝福印章',[143,144,145,146,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,165,166,167,168,169,170]],
  ['颜文字',[171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196]],
  ['幸运拼贴',[197,198,199,200,201,202,203,204,205,206,207,208,209,210,211,212,213,214]]
]
const ins=[104,106,109,107,97,92,111,93,102,110,108,105,100,89,101,98,96,94,99,103,88,91,90,95]
function recommend(post,group){
  return accents[post]||(topics[group]||topics[0])[1].slice(0,12)
}
const lastShelf=new WeakMap()

const thumb=id=>`<canvas data-motif="${id}" width="144" height="144" aria-hidden="true"></canvas>`
function drawThumbs(root){
  const draw=c=>{if(c.isConnected)paintStickerThumb(c,+c.dataset.motif)}
  for(const c of root.querySelectorAll('[data-motif]')){
    if(+c.dataset.motif<vintage)draw(c)
    else loadCutouts(+c.dataset.motif).then(()=>draw(c)).catch(()=>{
      c.hidden=true
      c.parentElement?.classList.add('retry-sticker')
    })
  }
}
export function board(canvas,group,post){
  const picks=recommend(post,group).slice(0,3)
  return `<div class="paper-stage">
    <div class="print-surface">${canvas}<div class="cutouts"></div></div>
    <aside class="sticker-rail" aria-label="手账贴纸">
      <button type="button" data-act="postStickers" aria-label="全部贴纸"><svg aria-hidden="true" width="21" height="21"><use href="#Sparkles"/></svg>贴纸</button>
      ${picks.map(id=>`<button type="button" data-act="postPaste:${id}" aria-label="贴上${stickers[id]}">${thumb(id)}</button>`).join('')}
    </aside>
  </div>
  <div class="sticker-tools" hidden>
    <button type="button" data-change="shrink" aria-label="缩小贴纸">－</button>
    <button type="button" data-change="grow" aria-label="放大贴纸">＋</button>
    <button type="button" data-change="rotate">旋转</button>
    <button type="button" data-change="remove">删除</button>
    <button type="button" data-change="done">完成</button>
  </div>`
}

export function showStickers(sheet,p){
  const post=p?.post,group=groupFor(post)
  const labels=['本款推荐','INS 风','按主题','按材质','新贴纸']
  const prev=p&&lastShelf.get(p)
  const state=prev&&prev.post===post?prev:{post,tab:0,topic:post===38?7:Math.max(0,group),texture:0,fresh:0,scroll:{}}
  if(p)lastShelf.set(p,state)
  const action=(name,key,pressed)=>'<button type="button" data-act="'+key+'" aria-pressed="'+pressed+'">'+name+'</button>'
  const actions={}
  labels.forEach((label,i)=>{actions['shelf'+i]=()=>select(i)})
  for(const [tab,items] of [[2,topics],[3,textures],[4,fresh]]){
    items.forEach((item,i)=>{
      const key=item[2]||'filter'+tab+'-'+i
      actions[key]=()=>{state[tab===2?'topic':tab===4?'fresh':'texture']=i;select(tab)}
    })
  }
  function select(tab){
    state.tab=tab
    const root=document.getElementById('modal')
    const filters=root.querySelector('.sticker-filters')
    const book=root.querySelector('.sticker-book')
    const foot=root.querySelector('.sticker-foot')
    const items=tab===2?topics:tab===4?fresh:textures
    const index=tab===2?state.topic:tab===4?state.fresh:state.texture
    const ids=tab===0?recommend(post,group):tab===1?ins:items[index][1]
    const title=tab===1?'银光、果冻与绒面':papers[post]?.[0]||'手账精选'
    root.querySelectorAll('.sticker-tabs button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.act==='shelf'+tab)))
    const previous=document.activeElement?.dataset.act
    filters.classList.toggle('choices',tab>=2)
    filters.classList.toggle('fresh',tab===4)
    book.classList.toggle('roomy',tab===4&&index!==0)
    filters.innerHTML=tab>=2?items.map((item,i)=>action(item[0],item[2]||'filter'+tab+'-'+i,i===index)).join(''):
      '<div class="sticker-pair">'+(tab===0&&papers[post]?'<img alt="" src="'+paperURL(post)+'">':'<i aria-hidden="true">✦</i>')+
      '<strong>'+title+'</strong><small>'+ids.length+' 枚</small></div>'
    if(previous)Array.from(filters.children).find(el=>el.dataset.act===previous)?.focus({preventScroll:true})
    book.innerHTML=ids.map(id=>'<button type="button" data-act="postPaste:'+id+'">'+thumb(id)+'<span>'+stickers[id]+'</span></button>').join('')
    book.setAttribute('aria-label',tab<2?title:items[index][0])
    const section=tab+'-'+(tab<2?0:index)
    book.scrollTop=state.scroll[section]||0
    book.onscroll=()=>{if(book.isConnected&&root.open)state.scroll[section]=book.scrollTop}
    book.onpointerdown=()=>{state.scroll[section]=book.scrollTop}
    foot.innerHTML=tab===4?ids.length+' 枚 · 轻点贴上，拖动调整位置':tab===0?'经典系列'+textures.slice(-2).map(item=>action(item[0],item[2],false)).join(''):tab===1?'上下滑动挑选，轻点贴到贺卡':'轻点贴上，拖动到喜欢的位置'
    drawThumbs(book)
  }
  sheet('手账贴纸','<div class="sticker-tabs" role="group" aria-label="浏览方式">'+
    [0,4,1,2,3].map(i=>action(labels[i],'shelf'+i,i===state.tab)).join('')+
    '</div><div class="sticker-filters" role="group" aria-label="贴纸分类"></div>'+
    '<div class="sticker-book" role="group"></div><div class="sticker-foot"></div>',actions,'stickers')
  select(state.tab)
}

const clamp=(n,a,b)=>Math.round(Math.max(a,Math.min(b,n)))
function place(s,x,y){
  const pad=s[3]*.42
  s[1]=clamp(x,pad,560-pad)
  s[2]=clamp(y,pad,700-pad)
}
export function mountStickers({canvas,project:p,redraw},save){
  const stage=canvas.closest('.paper-stage')
  if(!stage)return
  drawThumbs(stage)
  const layer=stage.querySelector('.cutouts'),tools=stage.nextElementSibling
  const list=p.stickers??=[]
  let selection=null
  const commit=()=>{redraw();save(p)}
  function update(){
    tools.hidden=!selection
    tools.querySelector('[data-change=shrink]').disabled=selection?.[3]<=55
    tools.querySelector('[data-change=grow]').disabled=selection?.[3]>=195
    if(!selection)return
    const node=layer.children[list.indexOf(selection)]
    const [,x,y,size,angle]=selection
    node.style.cssText='left:'+x/5.6+'%;top:'+y/7+'%;width:'+size/5.6+'%;transform:translate(-50%,-50%) rotate('+angle+'deg)'
  }
  function select(s){
    selection=s
    for(const [i,b] of Array.from(layer.children).entries())b.classList.toggle('editing',list[i]===s)
    update()
  }
  function rebuild(active){
    layer.replaceChildren()
    for(const s of list){
      const b=document.createElement('button')
      b.type='button'
      b.setAttribute('aria-label','调整贴纸 '+stickers[s[0]])
      layer.append(b)
      selection=s
      update()
      let drag
      b.onpointerdown=e=>{
        if(e.button!==0||drag)return
        const rect=layer.getBoundingClientRect()
        drag={id:e.pointerId,x:e.clientX,y:e.clientY,sx:s[1],sy:s[2],w:rect.width,h:rect.height}
        b.setPointerCapture(e.pointerId)
        select(s)
      }
      b.onpointermove=e=>{
        if(drag?.id!==e.pointerId)return
        place(s,drag.sx+(e.clientX-drag.x)*560/drag.w,drag.sy+(e.clientY-drag.y)*700/drag.h)
        update();redraw()
      }
      b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>{
        if(drag?.id!==e.pointerId)return
        drag=null;save(p)
      }
      b.onclick=()=>select(s)
      b.onkeydown=e=>{
        const d={ArrowUp:[0,-6],ArrowDown:[0,6],ArrowLeft:[-6,0],ArrowRight:[6,0]}[e.key]
        if(!d)return
        e.preventDefault();select(s)
        place(s,s[1]+d[0],s[2]+d[1]);update();commit()
      }
    }
    select(active)
  }
  rebuild(null)
  tools.onclick=e=>{
    const how=e.target.dataset.change
    if(!selection||!how)return
    if(how==='done')return select(null)
    if(how==='remove'){
      list.splice(list.indexOf(selection),1)
      rebuild(null)
    }else{
      if(how==='rotate')selection[4]=selection[4]>=165?selection[4]-345:selection[4]+15
      else selection[3]=clamp(selection[3]+(how==='grow'?20:-20),55,195)
      place(selection,selection[1],selection[2])
      update()
    }
    commit()
  }
  return async function paste(id,notify){
    if(!stickers[id])return
    if(id>=vintage){
      try{await loadCutouts(id)}catch{return notify('贴纸暂时无法载入，请稍后重试')}
      if(!canvas.isConnected)return
    }
    if(list.length>=stickerLimit)return notify('最多贴 8 张，点选已有贴纸可以删除')
    const [x,y]=quietSpot(canvas,list)
    const wide=(id>=153&&id<=160)||[162,176,180,181,183,186,187,190,194,196].includes(id)
    const sticker=[id,x,y,wide?155:115,x<280?-12:12]
    list.push(sticker)
    rebuild(sticker);commit()
    if(stage.getBoundingClientRect().top<0)stage.scrollIntoView({block:'center'})
  }
}

// Sample the print at low resolution. High contrast areas usually contain
// faces, lettering or an illustration, so start near a quieter margin.
function quietSpot(canvas,list){
  const small=document.createElement('canvas')
  small.width=112;small.height=140
  const ctx=small.getContext('2d')
  ctx.drawImage(canvas,0,0,112,140)
  const data=ctx.getImageData(0,0,112,140).data
  let best=Infinity,spot=[478,90]
  for(const x of [476,84,398,162])for(let y=84;y<632;y+=59){
    const d=list.reduce((min,s)=>Math.min(min,Math.hypot(s[1]-x,s[2]-y)-s[3]/2),999)
    let score=Math.max(0,67-d)*2000+Math.min(x,560-x)*3
    for(let row=-9;row<=9;row++)for(let col=-9;col<=9;col++){
      const k=(Math.round(y/5+row)*112+Math.round(x/5+col))*4
      score+=Math.abs(data[k+1]-data[k+5])+Math.abs(data[k+1]-data[k+449])
    }
    if(score<best){best=score;spot=[x,y]}
  }
  return spot
}
