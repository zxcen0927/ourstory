// Paper cutouts on the same 560 × 700 coordinate system as the print.
// IDs travel in existing direct links, so append future motifs to this list.
export const stickers=['缎带结','樱桃','信鸽','爱心邮票','雏菊','奶油蛋糕','格纹胶带','小猫','蝴蝶','金色星光','贝壳','粉色情书','双人举杯','冬青','小草莓','红玫瑰']
export const vintage=stickers.length
stickers.push('粉缎带','双鹿','云朵花心','丝带天鹅','香水瓶','樱花枝','雾蓝蝴蝶结','湖畔来信','郁金香','白草莓','垂耳兔','马卡龙','桃心纽扣','格纹纽扣','金钥匙','珍珠贝壳')
const themed=stickers.length
stickers.push(
  '樱桃蛋糕','草莓杯糕','彩色气球','派对小熊','奶油蛋卷','缎带礼物','粉糖拐杖','软糖星星',
  '星顶松树','冬青礼盒','姜饼人','缎带金铃','姜饼小屋','拐杖糖','金绣月亮','星光香槟',
  '星芒心坠','双心相匣','红丝绒结','樱桃红结','蔷薇情书','玫瑰火漆','红宝石心','丝带猫咪',
  '银色对戒','丝绸戒枕','香槟对杯','牡丹捧花','丝带花束','金色烛灯','蔷薇烛台','双鸽花结',
  '复古相机','学士帽','缎带学帽','毕业礼','旧行李箱','热气球','星光黑胶','留声机',
  '双翼飞机','珊瑚海星','粉贝壳','花纹海螺','小蓝鲸','糖果水母','靛蓝兰花','雾蓝花枝',
  '水彩蓝花','白玉兰','睡莲','小野花','橘子猫','月亮先生','浅紫蝶','凤尾蝶',
  '朱红格纹','粉格胶带','蓝格胶带','橄榄和纸','酒红格纹','幸福票根','天鹅邮票','蓝蝶邮票',
  '玫瑰绣心','莓果绒心','桃粉绒心','蕾丝蝶','蓝边绣蝶','薄荷星猫','粉格布星','星月布章',
  '水银星群','银色星轨','蜜桃果冻','粉晶星球','莓红琉璃','镜银缎带','液态银结','珍珠蝶翼'
)
stickers.push('星夜双兔','花间小猫','相拥小熊','花花兔','荷叶小蛙','树莓心','花花海豚','衔枝白鸽','红萝卜','小番茄','香蕉方印','海星方印','蓝心飞鸟','泡泡海螺','粉粉小鱼','红耳兔','红色旋涡','抱花小兔','红果树') // 童话印记
stickers.push('天使女孩','购物女孩','幸运女孩','音乐女孩','蛋糕女孩','冠军女孩') // 波点女孩
stickers.push('粉发波点','熊猫发髻','星星头巾','草莓头巾','薄荷双辫','小花耳机') // 手绘女孩
stickers.push('双兔邮票','初次见面','天鹅之爱','送给你','小花致谢','生日蛋糕','双猫印章','生日花云','小猪礼物','金色谢谢','彗星票根','蝶舞生日','小象生日','恭喜你','最近好吗','花朵谢谢','猫咪邮戳','刺猬邮戳','羊驼礼物','动物票根','小熊你好','快乐太阳','爱心印章','苹果再见','幸运小象','瓢虫邮票','猫咪徽章','小鸟邮票') // 祝福印章
stickers.push('慌张脸','疑问泡泡','开心大笑','蓝色坐猫','粉色狗狗','魔法星星','心事泡泡','摊摊手','俏皮吐舌','天使翅膀','嗷呜一声','星星眼','爱心花链','肌肉兔兔','招手猫咪','亲亲泡泡','星屑泡泡','委屈哭哭','花花猫脸','喵喵叫','得意一笑','闭眼微笑','捏捏脸','掀桌啦','举手欢呼','紫星花边') // 颜文字
stickers.push('乐队小票','幸运发夹','笑脸白猫','蝴蝶结猫','金色双星','草莓糖串','苜蓿琉璃','玩伴合照','金色星芒','幸运邮票','双猫邮票','四叶幸运','雾蓝丝带','粉星纽扣','绣线苜蓿','猫咪邮票','牛仔猫咪','橙星纽扣') // 幸运拼贴
export const stickerLimit=8
const cache=new Map()
let sheet,loading
// Request only the visible motifs. The original 16 vintage stickers share one atlas.
const pending=new Map()
function loadOne(id){
  if(cache.has(id))return Promise.resolve()
  if(!pending.has(id)){
    const job=new Promise((resolve,reject)=>{
      const image=new Image()
      const finish=ok=>{
        clearTimeout(timer)
        image.onload=image.onerror=null
        if(!ok)return reject(Error('sticker '+id))
        cache.set(id,image)
        resolve()
      }
      const timer=setTimeout(()=>finish(false),11000)
      image.onload=()=>finish(true)
      image.onerror=()=>finish(false)
      image.src='assets/post-cut-'+id+'.webp'
    })
    pending.set(id,job.finally(()=>pending.delete(id)))
  }
  return pending.get(id)
}
export function loadCutouts(id=vintage){
  if(id>=themed)return loadOne(id)
  if(sheet)return Promise.resolve()
  if(!loading)loading=new Promise((resolve,reject)=>{
    const image=new Image()
    const timer=setTimeout(()=>{loading=null;reject(Error('stickers'))},11000)
    image.onload=()=>{clearTimeout(timer);sheet=image;resolve()}
    image.onerror=()=>{
      if(image.src.endsWith('.webp'))image.src='assets/romance.png'
      else{clearTimeout(timer);loading=null;reject(Error('stickers'))}
    }
    image.src=location.hostname.endsWith('.github.io')?'assets/romance.webp':'assets/romance.png'
  })
  return loading
}
const needed=list=>[...new Set((list||[]).map(([id])=>id).filter(id=>id>=vintage))]
export const prepareCutouts=list=>Promise.all(needed(list).map(loadCutouts))
export const cutoutReady=id=>id<vintage||(id<themed?!!sheet:cache.has(id))

export async function readerCutouts(list){
  const ids=needed(list)
  if(!ids.length)return true
  const jobs=ids.filter(id=>id>=themed).map(loadOne)
  if(ids.some(id=>id<themed))jobs.push(readVintage())
  let timer
  const limit=new Promise(resolve=>{timer=setTimeout(resolve,5500)})
  try{
    // A missing sticker must not suppress any of the others.
    await Promise.race([Promise.all(jobs.map(job=>job.catch(()=>false))),limit])
    return ids.every(cutoutReady)
  }finally{clearTimeout(timer)}
}
// Readers only. Keep slow sticker downloads from holding up the letter.
// An editor always waits for full resolution before it can export a card.
async function readVintage(){
  let delay,deadline
  const mini=new Promise(resolve=>{
    delay=setTimeout(()=>{
      const img=new Image()
      img.onload=()=>{if(!sheet)sheet=img;resolve(true)}
      img.src='assets/romance-small.webp'
    },2500)
  })
  const limit=new Promise(resolve=>{deadline=setTimeout(()=>resolve(false),5500)})
  try{return await Promise.race([loadCutouts().then(()=>true,()=>mini),mini,limit])}
  finally{clearTimeout(delay);clearTimeout(deadline)}
}
function vintageTile(index){
  const x=[1,314,623,937,1253],y=[2,322,621,940,1253]
  const col=index%4,row=Math.floor(index/4)
  const w=x[col+1]-x[col],h=y[row+1]-y[row]
  const c=document.createElement('canvas')
  c.width=c.height=340
  const g=c.getContext('2d')
  const scale=sheet.naturalWidth/1254
  g.drawImage(sheet,x[col]*scale,y[row]*scale,w*scale,h*scale,(340-w)/2,(340-h)/2,w,h)
  cache.set(index+vintage,c)
  return c
}
const cream='#fff8e8',ink='#693d3c',ruby='#b42a40',pink='#ef99a9',leaf='#62815e',gold='#efbb56',blue='#93bfd5'
function tile(id){
  if(cache.has(id))return cache.get(id)
  if(id>=themed)throw Error('Sticker is not loaded')
  if(id>=vintage)return vintageTile(id-vintage)
  const c=document.createElement('canvas')
  c.width=c.height=340
  const g=c.getContext('2d')
  g.scale(3.4,3.4)
  g.lineJoin=g.lineCap='round'
  const parts=[]
  const add=(path,fill,edge=ink,lw=1.55)=>parts.push({path:typeof path==='string'?new Path2D(path):path,fill,edge,lw})
  const dot=(x,y,r,fill,edge=ink,w=1.4)=>{
    const shape=new Path2D()
    shape.arc(x,y,r,0,Math.PI*2)
    add(shape,fill,edge,w)
  }
  const line=(d,col=ink,w=1.35)=>add(d,null,col,w)
  const star=(x,y,s,color=gold)=>add('M'+x+' '+(y-s)+'q1 '+(s-1)+' '+s+' '+s+'q-'+(s-1)+' 1 -'+s+' '+s+'q-1 -'+(s-1)+' -'+s+' -'+s+'q'+(s-1)+' -1 '+s+' -'+s+'Z',color)
  switch(id){
    case 0:
      add('M45 34Q31 64 11 72L24 73L22 88Q46 77 51 40Q55 74 76 89L76 74L90 72Q69 64 56 33Z',pink)
      add('M48 32C20 5 8 12 9 34S18 62 47 43L54 43C82 64 94 53 91 30S72 11 53 31Z',pink)
      add('M43 39Q12 34 15 48Q18 56 43 39M56 39Q84 35 86 49Q81 58 56 39','#bc556f')
      line('M17 22Q26 16 39 30M61 30Q77 15 82 23M39 57L29 72M59 55L70 73',cream,2.3)
      add('M44 30Q50 27 57 31L56 44Q51 49 44 45Q41 38 44 30Z','#f9becc')
      break
    case 1:
      line('M26 65Q42 44 51 16Q75 36 71 66',ink,4)
      line('M27 65Q42 44 51 16Q75 36 71 66',leaf,2.4)
      add('M53 18Q70 3 87 17Q76 32 53 18M49 16Q26 8 17 28Q41 35 49 16',leaf)
      line('M51 17L29 24M53 18L75 16','#dad495')
      dot(30,69,20,ruby);dot(70,72,18,'#ce3544')
      line('M17 69Q17 60 24 59M58 72Q58 65 63 64','#ffe2c6',4)
      break
    case 2:
      add('M74 37Q64 28 59 39C48 35 23 7 19 12Q17 17 28 30Q8 22 8 29Q8 34 20 38Q2 38 20 47L34 51Q26 60 10 67L21 70L17 80L27 77L27 86Q39 81 45 66Q61 67 70 52L76 43L82 42Z',cream)
      line('M22 37Q43 41 42 30M27 46Q44 50 51 40M36 57Q48 55 54 48')
      line('M71 28Q84 46 89 69',leaf,2.6)
      add('M84 54Q71 54 73 43Q86 43 84 54M86 58Q95 51 91 43Q82 47 86 58',leaf)
      dot(68,39,1.7,ink);dot(72,25,10,pink);line('M65 25Q69 15 77 23Q80 30 71 30Q65 28 72 25')
      break
    case 3:{
      // Letterpress heart, with actual perforations instead of a sticker halo.
      const edge=new Path2D()
      edge.rect(13,8,74,84)
      for(let i=0;i<9;i++)for(const y of [8,92]){
        const x=17+i*8.25
        edge.moveTo(x+2.2,y);edge.arc(x,y,2.2,0,Math.PI*2)
      }
      for(let i=0;i<10;i++)for(const x of [13,87]){
        const y=12+i*8.44
        edge.moveTo(x+2.2,y);edge.arc(x,y,2.2,0,Math.PI*2)
      }
      g.beginPath();g.rect(13,8,74,84);g.clip()
      g.clip(edge,'evenodd')
      add('M13 8H87V92H13Z',cream,null)
      add('M19 14H81V86H19Z','#ffdae1','#be5263',1.2)
      line('M22 17H78V83H22Z','#c36573',.6)
      add('M50 70C43 63 27 56 27 42C27 30 43 26 50 38C57 26 73 30 73 42C73 55 57 63 50 70Z','#ca3752','#97223d',1)
      line('M32 43Q32 36 39 36',cream,2.6)
      star(52,48,9,cream)
      star(31,25,4,'#c44961');star(69,25,4,'#c44961')
      line('M31 76H43M57 76H69',ruby,1)
      star(50,76,3,ruby)
      break
    }
    case 4:
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5
        const petal=new Path2D()
        petal.ellipse(50+22*Math.cos(a),50+22*Math.sin(a),21,10,a,0,2*Math.PI)
        add(petal,cream)
      }
      dot(50,50,15,gold)
      for(const [x,y] of [[44,44],[54,43],[48,52],[56,56],[41,56]])dot(x,y,1.4,'#a46533',null)
      break
    case 5:
      add('M16 46H84V80Q47 93 16 80Z','#e4b47e')
      add('M16 61Q30 68 84 61V68Q50 76 16 68Z',pink)
      add('M16 43Q45 29 84 43Q90 56 81 55C68 44 68 67 58 56S47 64 38 55S28 65 22 55Q9 54 16 43Z','#ffb5c0')
      for(const x of [31,50,69]){
        add('M'+(x-3)+' 42v-17h6v17z',blue)
        add('M'+x+' 23q-7 -2 0 -14q9 12 0 14',gold)
        dot(x,49,2.3,cream,null)
      }
      line('M9 82Q47 96 91 82',ink,2.2)
      break
    case 6:{
      const tape=new Path2D('M5 33H95L92 38L95 43L92 49L95 55L92 61L95 67H5L8 62L5 56L8 49L5 42L8 37Z')
      g.clip(tape)
      add(tape,'#ffe8dc',null)
      for(let x=9;x<98;x+=12)line('M'+x+' 29v42','#cf4c6d77',6)
      for(let y=38;y<70;y+=12)line('M2 '+y+'h96','#cf4c6d77',6)
      break
    }
    case 7:
      add('M18 37L20 10L39 26Q52 23 61 26L83 11L82 41Q93 79 51 80Q6 79 18 37Z',cream)
      add('M24 30L25 19L34 28M68 28L78 20L78 32',pink)
      line('M33 47Q34 41 40 47M60 47Q63 41 67 47M43 55Q47 61 50 54Q54 61 58 55M8 49L25 53M9 60L25 58M75 53L92 49M75 58L91 61',ink,2.1)
      dot(50,52,2.4,ruby)
      add('M49 76Q23 60 30 90L49 81L69 90Q77 63 49 76Z',ruby)
      dot(50,79,5.5,pink)
      break
    case 8:
      add('M50 47Q8 -7 9 30Q7 55 31 54C-6 70 41 107 50 60C60 105 105 70 70 54Q94 53 91 28Q93 -6 50 47Z',blue)
      line('M49 44Q48 22 38 21M51 44Q55 24 64 21M49 54L20 32M52 54L81 33M48 58L31 70M51 58L69 70')
      line('M50 44V67',ink,4.4)
      for(const x of [23,77])dot(x,39,5,cream)
      for(const x of [32,68])dot(x,70,6,pink)
      break
    case 9:
      star(40,50,33);star(76,24,14,pink);star(72,76,12,blue)
      line('M28 50L39 44L40 34',cream,2.6)
      break
    case 10:
      add('M35 76L9 45Q4 34 15 32Q14 21 26 23Q32 10 42 17Q51 5 59 17Q72 10 76 24Q88 22 85 33Q98 34 90 47L64 76L69 87L50 83L31 87Z','#fac4c5')
      line('M15 33L42 76M26 23L45 76M42 17L48 76M59 17L52 76M75 23L56 76M85 33L59 76M34 77Q50 73 65 77','#9f5051')
      dot(51,71,9,cream);dot(48,68,2,'white',null)
      break
    case 11:
      add('M9 26H91V79H9Z','#fdf2df')
      line('M10 78L48 42L90 78')
      add('M9 26L50 60L91 26Z','#fffaf1')
      dot(50,57,13,ruby);add('M50 64Q35 50 50 54Q65 50 50 64',cream,cream)
      line('M16 33L47 59M84 33L54 59','#d58b90')
      break
    case 12:
      for(const x of [24,76]){
        const sign=x===24?1:-1
        add('M'+(x-14)+' 28h28q1 34 -14 34q-15 0 -14 -34',cream)
        add('M'+(x-12)+' 40h24q-3 19 -12 19q-10 0 -12 -19',pink,null)
        line('M'+x+' 62v21m-11 0h22',ink,2.5)
        dot(x+sign*4,47,2,cream,null)
      }
      star(50,22,11);star(51,52,6)
      break
    case 13:
      add('M45 46Q36 32 43 25Q26 26 13 11Q17 27 9 35Q24 37 18 51Q38 45 44 59M54 50Q70 45 78 57Q78 44 92 42Q84 32 88 17Q75 29 62 23Q64 37 54 50M45 56Q34 67 20 65Q27 74 20 91Q33 84 44 89Q44 78 55 78Q46 67 56 59',leaf)
      line('M18 18L49 53L81 25M48 58L29 80','#e8dc94',2)
      for(const [x,y] of [[49,43],[41,59],[59,58]]){
        dot(x,y,10,ruby);dot(x-3,y-3,2.4,cream,null)
      }
      break
    case 14:
      add('M19 39Q31 21 50 31Q83 23 82 51Q79 70 54 90Q45 94 25 66Q12 47 19 39Z','#dc4954')
      add('M50 31Q40 10 21 18L31 30L12 35L36 39L31 51L51 39L62 51L61 37L88 38L70 28L80 17Q60 12 50 31Z',leaf)
      for(const [x,y] of [[25,46],[41,51],[54,47],[72,46],[37,62],[57,61],[68,57],[50,74]])line('M'+x+' '+y+'l1 3',cream,2.4)
      break
    case 15:
      add('M48 46Q12 80 20 85Q22 90 52 50Q68 84 89 60Q80 49 56 45Q21 47 8 29Q8 60 44 57',leaf)
      line('M87 60L52 48M42 54L17 42','#bbb676')
      add('M46 15Q58 4 70 15Q89 7 85 30C99 49 76 66 62 57C41 67 23 49 33 35Q25 19 46 15Z',pink)
      line('M46 15C30 40 70 60 83 34M71 15C96 35 48 49 45 29C44 16 70 12 68 26Q64 38 53 28L60 25M33 32Q34 36 43 38M47 40Q39 54 61 57M74 42Q74 53 71 57',ink,1.8)
  }
  // Stamp and washi have their own finished paper edges.
  for(const border of id===3||id===6?[false]:[true,false]){
    for(const {path,fill,edge,lw} of parts){
      if(fill){g.fillStyle=border?cream:fill;g.fill(path)}
      if(edge||border){g.strokeStyle=border?cream:edge;g.lineWidth=border?lw+6:lw;g.stroke(path)}
    }
  }
  cache.set(id,c)
  return c
}
export function paintStickerThumb(canvas,id){
  canvas.getContext('2d').drawImage(tile(id),0,0,canvas.width,canvas.height)
}
export function paintStickers(ctx,list){
  for(const [id,x,y,width,angle] of list||[]){
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(angle*Math.PI/180)
    const flat=id===6||(id>=88&&id<=92)||(id>=143&&id<=170)
    ctx.shadowColor=flat?'transparent':'#41203142'
    ctx.shadowBlur=3
    ctx.shadowOffsetY=2
    ctx.drawImage(tile(id),-width/2,-width/2,width,width)
    ctx.restore()
  }
}
export const validStickers=list=>Array.isArray(list)&&list.length<=stickerLimit&&list.every(s=>
  Array.isArray(s)&&s.length===5&&s.every(Number.isInteger)&&s[0]>=0&&s[0]<stickers.length&&
  s[1]>=0&&s[1]<=560&&s[2]>=0&&s[2]<=700&&s[3]>=55&&s[3]<=195&&Math.abs(s[4])<=180)
