import qrcode from './vendor/qrcode-generator.mjs'

// Only encode the recipient URL. The card, link and revocation key never go
// through a QR service. The white margin is four modules on each edge.
export function qrData(url){
  const address=new URL(url)
  if(!/^https?:$/.test(address.protocol))throw new TypeError('需要有效的贺卡链接')
  const qr=qrcode(0,'M')
  qr.addData(address.href,'Byte')
  qr.make()
  const size=qr.getModuleCount(), cell=10, margin=4
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=(size+margin*2)*cell
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#fff'
  ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.fillStyle='#291c3f'
  for(let y=0;y<size;y++){
    for(let x=0;x<size;x++){
      if(qr.isDark(y,x))ctx.fillRect((x+margin)*cell,(y+margin)*cell,cell,cell)
    }
  }
  return canvas.toDataURL('image/png')
}
