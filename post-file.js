import {envelopes,envURL} from './post-print.js'
// Bundle only the finished card, the selected envelope and the recipient view.
async function asset(path,binary=false){
  const response=await fetch(new URL(path,import.meta.url))
  if(!response.ok)throw new Error('贺卡素材暂时无法读取，请稍后重试。')
  return binary?response.blob():response.text()
}

function dataURL(blob,type){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader()
    reader.onload=()=>resolve(reader.result)
    reader.onerror=()=>reject(reader.error)
    reader.readAsDataURL(blob.slice(0,blob.size,type))
  })
}

export async function downloadLetter(p){
  if(!(p.output instanceof Blob)||!p.output.size||!Number.isInteger(p.envelope)||!envelopes[p.envelope]){
    throw new Error('请先完成贺卡并选择信封。')
  }
  const [html,css,letter,gift,card,envelope]=await Promise.all([
    asset('gift.html'),asset('letter.css'),asset('letter.js'),asset('gift.js'),
    dataURL(p.output,'image/png'),
    asset(envURL(p.envelope),true).then(blob=>dataURL(blob,'image/png'))
  ])
  // An inline module with no imports works from file:// without a web server.
  // Only fixed MIME types and base64 bytes enter the markup.
  const source=gift.replace(/^import\s*\{[^}]*\}\s*from\s*['"]\.?\/letter\.js['"];?/m,()=>letter)
  const documentText=html
    .replace(/<!--reader-->[\s\S]*?<!--\/reader-->/,'<script type="module" src="./gift.js"></script>')
    .replace(/<link rel="stylesheet" href="\.?\/letter\.css">/,()=>'<style>'+css+'</style>')
    .replace(/<script type="module" src="\.?\/gift\.js"><\/script>/,()=>
      '<template id="enclosed" data-card="'+card+'" data-envelope="'+envelope+'"></template>'+
      '<script type="module">'+source+'</script>')
  if(source===gift||!documentText.includes('id="enclosed"')||!documentText.includes(css)){
    throw new Error('请刷新页面后重新下载贺卡。')
  }
  const link=document.createElement('a')
  const url=URL.createObjectURL(new Blob([documentText],{type:'text/html;charset=utf-8'}))
  link.href=url
  link.download=(String(p.name||'').replace(/[<>:"/\\|?*\x00-\x1f]/g,'').trim().slice(0,60)||'OurStory')+'-贺卡.html'
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(()=>URL.revokeObjectURL(url),60000)
}
