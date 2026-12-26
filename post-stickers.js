// Paper cutouts on the same 560 × 700 coordinate system as the print.
// IDs travel in existing direct links, so append future motifs to this list.
export const stickers=['缎带结','樱桃','信鸽','爱心邮票','雏菊','奶油蛋糕','格纹胶带','小猫','蝴蝶','金色星光','贝壳','粉色情书','双人举杯','冬青','小草莓','红玫瑰']
export const vintage=stickers.length
stickers.push('粉缎带','双鹿','云朵花心','丝带天鹅','香水瓶','樱花枝','雾蓝蝴蝶结','湖畔来信','郁金香','白草莓','垂耳兔','马卡龙','桃心纽扣','格纹纽扣','金钥匙','珍珠贝壳')
export const stickerLimit=8
const cache=new Map()
let sheet,loading
export function loadCutouts(){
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
export const prepareCutouts=list=>list?.some(([id])=>id>=vintage)?loadCutouts():Promise.resolve()
// Readers only. Keep slow sticker downloads from holding up the letter.
// An editor always waits for full resolution before it can export a card.
export async function readerCutouts(list){
  if(!list.some(([id])=>id>=vintage))return true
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
    case 3:
      for(let i=0;i<8;i++){
        dot(19+i*9,14,5.9,ruby,ruby);dot(19+i*9,86,5.9,ruby,ruby)
        dot(18,18+i*9,5.9,ruby,ruby);dot(82,18+i*9,5.9,ruby,ruby)
      }
      add('M18 14H82V86H18Z',ruby,ruby)
      add('M21 17H79V83H21Z',cream)
      add('M50 70C-3 30 37 16 50 36C65 12 101 34 50 70Z',pink,ruby,2)
      line('M29 75H71M29 22H71M34 42Q34 35 41 35',ruby,2)
      star(50,46,9,cream)
      break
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
    case 6:
      add('M8 31H92L89 38L93 43L89 49L92 56L89 61L92 69H8L11 62L7 56L11 49L8 42L11 37Z',cream,'#b36375')
      for(let x=16;x<90;x+=14)line('M'+x+' 32v36','#cf4c6d83',7)
      for(let y=36;y<70;y+=13)line('M11 '+y+'h78','#cf4c6d83',7)
      break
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
  // Shared die-cut border around the full silhouette.
  for(const border of [true,false]){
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
    ctx.shadowColor='#41203142'
    ctx.shadowBlur=3
    ctx.shadowOffsetY=2
    ctx.drawImage(tile(id),-width/2,-width/2,width,width)
    ctx.restore()
  }
}
export const validStickers=list=>Array.isArray(list)&&list.length<=stickerLimit&&list.every(s=>
  Array.isArray(s)&&s.length===5&&s.every(Number.isInteger)&&s[0]>=0&&s[0]<stickers.length&&
  s[1]>=0&&s[1]<=560&&s[2]>=0&&s[2]<=700&&s[3]>=55&&s[3]<=195&&Math.abs(s[4])<=180)
