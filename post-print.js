import {paintFrame,photoLayout} from './post-frames.js'
import {paintStickers} from './post-stickers.js'
import {prepareEditorFonts,postFonts} from './post-fonts.js'
import {openings,words} from './post-words.js'

export const occasions=[
  ['生日快乐','Birthday',2],
  ['圣诞祝福','Christmas',9],
  ['心动表白','Love',12],
  ['纪念日','Anniversary',7],
  ['说声谢谢','Thank you',5],
  ['毕业赠言','Graduation',11],
  ['婚礼请柬','Wedding',12]
].map((entry,index)=>entry.concat(words[index].slice(0,2)))
export const envelopes=['丝绒天鹅','象牙火漆','雾蓝透纸','蔷薇信鸽','云端来信','勿忘我','雾蓝蕾丝','钴蓝丝带',
  '天使来信','粉雾小鹿','花体邮戳','白纱蕾丝','柠檬丝带','樱桃格纹','日光波纹','绣花缎带']
// Positions refer to the 560 × 700 print grid, independent of preview size.
// name, caption, ink, heading baseline, copy box (center x, top, width, bottom), sample photos, envelope
export const papers=[
  ['派对剪贴簿','Happy Birthday','#223563',488,[292,516,462,674],[3],3],
  ['草莓剧场','Make a Wish','#632343',0,[360,561,341,687],[4],3],
  ['星夜相片树','Merry Christmas','#102748',514,[280,556,494,685],[3,4,5,2,0,1],2],
  ['冬青与灯火','Merry Christmas','#ffefc8',519,[280,540,494,685],[4,3,5,1,0,2],1],
  ['蕾丝心事','Love You','#fff7df',0,[280,519,490,685],[0],0],
  ['花邮情书','With Love','#89242d',0,[280,532,492,685],[5],1],
  ['天鹅湖畔','Always Us','#fffde7',510,[280,536,480,683],[0],2],
  ['烛光序曲','Our Anniversary','#67182c',531,[280,550,466,684],[4],0],
  ['橄榄蕾丝','Thank You','#fff9df',466,[312,504,439,675],[5],1],
  ['蓝花手札','With Thanks','#173462',495,[300,525,459,674],[3],2],
  ['山野来信','See You Soon','#fff6d7',525,[280,544,472,681],[3],1],
  ['远方邮票','Bon Voyage','#fff3de',534,[280,549,486,687],[3,1,2],0],
  ['红桃 A','Lucky to Have You','#91172b',0,[280,511,392,658],[0],1],
  ['信鸽与心','Be My Valentine','#ffe8ce',93,[280,439,451,654],[3],3],
  ['鎏金双心','Only You','#203955',487,[280,510,466,669],[0,5],7],
  ['丝绒情书','Love Letter','#651022',0,[296,420,282,565],[3,5],0],
  ['圈住这天','Our Day','#fff1d3',0,[280,3,522,88],[0,1,3],0],
  ['黑胶三连拍','Our Mixtape','#ffedce',0,[135,224,219,480],[3,0,1],0],
  ['手稿花边','With Love','#871925',0,[280,530,454,675],[3],3],
  ['双心晚宴','Just Us','#94192d',0,[289,407,347,562],[0],1],
  ['云端毕业照','Class of','#fff4ce',0,[125,312,208,523],[3],4],
  ['银星年鉴','To the Stars','#fff2d8',551,[280,565,470,685],[3],6],
  ['许愿派对','Party Time','#593c62',0,[280,555,472,682],[3],7],
  ['蓝兔邮戳','Thank You','#25456b',0,[226,388,393,560],[5],6],
  ['企鹅之约','Merry Christmas','#5d3342',0,[280,537,438,675],[0],5],
  ['月下气球','Christmas Eve','#744129',0,[278,90,384,222],[4],4],
  ['丝带花园','Make a Wish','#763248',0,[280,539,447,667],[4],5],
  ['银色心匣','Always Us','#193551',536,[280,545,470,678],[3,0],6],
  ['那年与今天','The End','#fff8e3',0,[280,598,513,697],[1,3],4],
  ['心钥花结','Our Wedding','#60322d',0,[280,382,365,555],[0],15],
  ['双心喜宴','Together Forever','#781022',0,[280,271,378,476],[0,5],11],
  ['玫瑰喜报','The Wedding Journal','#902b48',0,[280,332,366,565],[0],10],
  ['猫咪证婚人','Save the Date','#251712',0,[280,453,414,625],[0],13],
  ['象牙留影','Wedding Invitation','#84213a',0,[280,423,447,582],[0],1],
  ['灯下舞会','Dance with Us','#482813',0,[276,182,348,420],[],14],
  ['微醺派对','Cheers to Us','#213e55',0,[280,371,340,517],[0],12],
  ['丘比特之约','Save the Date','#392224',0,[271,557,265,667],[],9],
  ['粉格明信片','With Love','#81263d',0,[285,457,407,630],[5],9],
  ['海底来信','My Love','#85303b',0,[266,219,211,365],[],12],
  ['窗边花语','Thank You','#294414',0,[280,539,421,657],[],15],
  ['蛋糕搬运队','Happy Birthday','#79213d',0,[280,91,443,205],[],13]
]
// Keep saved IDs stable. A collection can grow without renumbering other occasions.
export const paperSets=[
  [40,22,1,26,0], [2,24,25,3], [38,12,14,15,13,4,5],
  [37,16,17,27,19,6,7], [39,18,23,8,9], [20,28,21,10,11],
  [29,30,31,32,33,34,35,36]
]
export const groupFor=i=>paperSets.findIndex(list=>list.includes(i))
export const isWedding=i=>groupFor(i)===6
export const limitFor=i=>papers[i][5].length
export const suggestions=i=>[openings[i],...words[groupFor(i)]]
export function today(){
  const d=new Date()
  return [d.getFullYear(), d.getMonth()+1, d.getDate()].map(v=>String(v).padStart(2,'0')).join('-')
}
export const paperURL=i=>'assets/post-face-'+i+'.png'
export const envURL=i=>'assets/post-env-'+i+'.png'
let atlas
// Also used by the stand-alone recipient page, without opening the editor database.
export function loadImage(src){
  return new Promise((resolve,reject)=>{
    const image=new Image()
    image.onload=()=>resolve(image)
    image.onerror=()=>reject(Error('image'))
    image.src=src
  })
}
export async function proofAssets(i,photos=[],font=0){
  const [paper,images]=await Promise.all([loadImage(paperURL(i)), !limitFor(i)?[]:photos.length ?
    Promise.all(photos.map(loadImage)) :
    (atlas??=loadImage('assets/photos.webp')).then(source=>papers[i][5].map(n=>({source,n}))),prepareEditorFonts(font)])
  return {paper,images}
}
function wrapText(ctx,message,width){
  const lines=[]
  for(const paragraph of message.split(/\r?\n/)){
    let line=''
    for(const char of paragraph){
      if(line && ctx.measureText(line+char).width>width){lines.push(line);line=''}
      line+=char
    }
    lines.push(line)
  }
  return lines
}
// The calendar uses local calendar components, never UTC conversion of a date string.
function calendar(ctx,date){
  const [year,month,day]=date.split('-').map(Number)
  const first=new Date(year,month-1,1).getDay()
  const days=new Date(year,month,0).getDate()
  const rows=Math.ceil((first+days)/7)
  ctx.save()
  ctx.translate(420,329)
  ctx.rotate(.104)
  ctx.textBaseline='middle'
  ctx.font='bold 21px Georgia'
  ctx.fillStyle='#56151c'
  ctx.fillText(year+'  /  '+String(month).padStart(2,'0'),0,-75)
  const red='#ac1e36',black='#401b22'
  for(let col=0;col<7;col++){
    ctx.fillStyle=col===0||col===6?red:black
    ctx.font='bold 12px Georgia'
    ctx.fillText('SMTWTFS'[col],(col-3)*29,-48)
  }
  for(let n=1;n<=days;n++){
    const k=first+n-1,col=k%7,x=(col-3)*29,y=-25+Math.floor(k/7)*108/(rows-1)
    if(n===day){
      ctx.beginPath()
      ctx.arc(x,y,11,0,Math.PI*2)
      ctx.fillStyle=red
      ctx.fill()
    }
    ctx.fillStyle=n===day?'white':col===0||col===6?red:black
    ctx.font=(n===day?'bold ':'')+'15px Georgia'
    ctx.fillText(n,x,y)
  }
  ctx.restore()
}
// fitText preserves the natural width of each glyph. Canvas fillText's
// maxWidth parameter would squeeze a long name or script title horizontally.
function fitText(ctx,text,x,y,width){
  const scale=width/ctx.measureText(text).width
  if(scale>=1){ctx.fillText(text,x,y);return}
  const font=ctx.font
  ctx.font=font.replace(/[\d.]+px/,px=>parseFloat(px)*scale+'px')
  ctx.fillText(text,x,y)
  ctx.font=font
}
// The Cupid invitation prints the event in the heart and the note on the address label.
// Other invitations share one area, resizing the lettering and note together.
function invitation(ctx,p,box,linesHeight){
  const i=p.post, [,caption,ink]=papers[i]
  const [cx,top,width,bottom]=i===36?[183,131,207,282]:box
  const names=[p.weddingOne,p.weddingTwo].map(v=>v?.trim()).filter(Boolean)
  const couple=names.join('  &  ')
  const when=[p.weddingDate?.replace(/-/g,' · '),p.weddingTime].filter(Boolean).join('    ')
  const place=p.weddingPlace?.trim()
  ctx.font='500 17px Georgia, "OS Serif", serif'
  const details=[when,...(place?wrapText(ctx,place,width-2):[])].filter(Boolean)
  const heading=couple||([32,33].includes(i)?'Our Wedding':caption)
  const latin=/^[\x20-\x7e]+$/.test(heading)
  const gap=i===36?0:8
  const room=bottom-top-(i===36?0:linesHeight)-gap
  const split=names.length===2&&ctx.measureText(couple).width>width
  const titles=split?[names[0],'& '+names[1]]:[heading]
  const titleLine=split?32:latin?63:49
  const natural=titleLine*titles.length+details.length*30
  const scale=Math.min(1,room/natural)
  if(scale<.57)return false
  const height=natural*scale
  const start=top+(room-height)/2
  ctx.fillStyle=ink
  ctx.textBaseline='middle'
  ctx.font=latin?'400 '+Math.round((split?27:55)*scale)+'px "OS Script", Georgia, serif':
    '500 '+Math.round((split?24:37)*scale)+'px "OS Serif", serif'
  titles.forEach((line,j)=>fitText(ctx,line,cx,start+titleLine*scale*(j+.54),width-5))
  ctx.font='500 '+Math.round(21*scale)+'px Georgia, "OS Serif", serif'
  details.forEach((line,j)=>fitText(ctx,line,cx,start+(titleLine*titles.length+15+j*30)*scale,width))
  return i===36?(box[1]+box[3]-linesHeight)/2:start+height+gap
}
function write(ctx,p){
  const [,,ink,,box]=papers[p.post]
  const [cx,top,width,bottom]=box
  const font=postFonts[p.font]||postFonts[0]
  const text=p.text.trim()||'写下你的祝福'
  const wedding=isWedding(p.post)
  for(let size=wedding?24:p.post===1?22:p.post===16?25:28;size>=12;size--){
    ctx.font=font.weight+' '+size+'px "'+font.family+'", "Microsoft YaHei", sans-serif'
    const lines=wrapText(ctx,text,width)
    if(size>21&&lines.some((line,i)=>i&&line.length<3&&lines[i-1].length>=6))continue
    if(size>17&&lines.some(l=>/^[。！？…，、；！,.!?]/.test(l)))continue
    if(size<16&&p.to&&p.from&&ctx.measureText('致 '+p.to+'    — '+p.from).width<=width){
      lines.push('致 '+p.to+'    — '+p.from)
    }else{
      if(p.to)lines.unshift('致 '+p.to)
      if(p.from)lines.push('— '+p.from)
    }
    const height=size*(size<16?1.26:1.36)
    if(lines.length*height>bottom-top||lines.some(l=>ctx.measureText(l).width>width+1))continue
    ctx.fillStyle=ink
    ctx.textBaseline='middle'
    const textFont=ctx.font
    const start=wedding?invitation(ctx,p,box,height*lines.length):(top+bottom-height*lines.length)/2
    if(start===false)continue
    ctx.font=textFont
    const y=start+height/2
    lines.forEach((line,n)=>ctx.fillText(line,cx,y+n*height))
    return true
  }
  return false
}
export function printPost(canvas,p,{paper,images}){
  const ctx=canvas.getContext('2d'),i=p.post
  const printScale=Math.max(1,canvas.width/960)
  const [,caption,ink,heading]=papers[i]
  ctx.save()
  if(printScale>1)ctx.imageSmoothingQuality='high'
  ctx.scale(canvas.width/560,canvas.height/700)
  ctx.drawImage(paper,0,0,560,700)
  ctx.textAlign='center'
  function script(x,y,size,w,color=ink){
    ctx.font='400 '+size+'px "OS Script", Georgia, serif'
    ctx.fillStyle=color
    fitText(ctx,caption,x,y,w)
  }
  const {frames,captions}=photoLayout(i,images.length)
  for(const frame of frames)paintFrame(ctx,frame,frames,p,images,printScale)
  for(const caption of captions)script(...caption)
  if(i===16)calendar(ctx,p.postDate||today())
  if(heading)script(i===0?303:i===8?307:280,heading,i===2||i===3?58:63,i===0?302:425,i===2?'#ffcfb5':ink)
  if(i===17){
    // Tone down the printed label on the record behind the message.
    const shade=ctx.createRadialGradient(144,354,54,144,354,156)
    shade.addColorStop(0,'rgba(41,3,10,.85)')
    shade.addColorStop(1,'rgba(41,3,10,0)')
    ctx.fillStyle=shade
    ctx.fillRect(0,194,271,320)
  }
  if(i===17||i===28){
    ctx.shadowColor='rgba(24,7,4,.97)'
    ctx.shadowBlur=5*printScale
  }
  const ok=write(ctx,p)
  paintStickers(ctx,p.stickers)
  ctx.restore()
  return ok
}
