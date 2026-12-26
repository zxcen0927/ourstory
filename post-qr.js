import qrcode from './vendor/qrcode-generator.mjs'

// Only encode the recipient URL. The card, link and revocation key never go
// through a QR service. Leave at least four modules of white margin.
export function qrData(url,previewWidth=0){
  const address=new URL(url)
  if(!/^https?:$/.test(address.protocol))throw new TypeError('需要有效的贺卡链接')
  const qr=qrcode(0,'M')
  qr.addData(address.href,'Byte')
  qr.make()
  // Snap each module to whole preview pixels and put any spare space in the
  // quiet zone. Keep a high-resolution PNG for saving or zooming in.
  const size=qr.getModuleCount(), units=size+8
  const step=Math.max(1,Math.floor(previewWidth/units))
  const span=Math.max(units*step,previewWidth)
  const cell=10*step, offset=10*Math.floor((span-size*step)/2)
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=span*10
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#fff'
  ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.fillStyle='#291c3f'
  for(let y=0;y<size;y++){
    for(let x=0;x<size;x++){
      if(qr.isDark(y,x))ctx.fillRect(offset+x*cell,offset+y*cell,cell,cell)
    }
  }
  return canvas.toDataURL('image/png')
}
