// Keep only the bundled app files here. Photos, messages and drafts stay in IndexedDB.
const isPages=self.location.hostname.endsWith('.github.io')
const namespace=isPages?'ourstory-pages-'+self.registration.scope:'ourstory-shell-'
const cacheName=namespace+'v39'
const files=[
  'post-words.js','post-stickers.js','post-decorate.js','assets/type-Labels-v1.mjs','assets/romance.png',
  ...['Joy','Brush','Long','Butter'].map(name=>'assets/type-'+name+'-v1.mjs'),
  'library.js','assets/post-prints.jpg','post.js','post.css','post-print.js','post-fonts.js','post-file.js','post-qr.js','vendor/qrcode-generator.mjs',
  'post-frames.js','post-focus.js','post-detect.js','post-arrange.js','post-cloud.js','post-direct.js','post-send.js',
  'vendor/face-api-0.22.2.min.js','vendor/tiny-face-weights.js',
  'gift.html','gift.js','letter.js','letter.css',
  ...['Letter','RoundMedium','Script'].map(face=>'assets/type-'+face+'-v1.mjs'),
  ...Array.from({length:41},(_,i)=>'assets/post-face-'+i+'.png'),
  ...Array.from({length:16},(_,i)=>'assets/post-env-'+i+'.png'),
  './','index.html','app.js','views.js','store.js','media.js','motion.js','gallery.js','sheets.js','sheets.css',
  'styles.css','motion.css','gallery.css','memory.css','surfaces.css','access.css','typography.css',
  'typography.js','lettering.js','headers.css','library.css','glass.css','assets/pocket.svg','assets/memory-strip.svg',
  ...['grid','prints','stamp'].map(name=>'assets/header-'+name+'.svg'),
  ...['Numbers','Display','Sans','Serif'].map(face=>'assets/type-'+face+'-v2.mjs'),
  'assets/starlight.svg','assets/grain.svg','vendor/mp4-muxer.mjs','vendor/webm-muxer.mjs',
  ...['logo1','logo2','logo3','scene4','album17','mail17','train17','photos',
      'yi1','yi2','yi3','yi4','yi5','yi6'].map(name=>'assets/'+name+'.png')
]
const urls=new Set(files.map(file=>new URL(file,self.registration.scope).href))
// Save individual cutouts on first use, never fetch the entire collection on install.
for(let i=32;i<215;i++)urls.add(new URL('assets/post-cut-'+i+'.webp',self.registration.scope).href)
self.addEventListener('install',e=>e.waitUntil((async()=>{
  // Keep offline caching local. Pages uses native browser HTTP caching.
  if(!isPages){
    const cache=await caches.open(cacheName)
    await cache.addAll(files)
  }
  await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const name of await caches.keys()){
    if(name.startsWith(namespace)&&name!==cacheName)await caches.delete(name)
  }
  await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
  if(isPages)return
  const request=e.request
  if(request.method!=='GET'||!urls.has(request.url.split('#')[0]))return
  e.respondWith((async()=>{
    const cache=await caches.open(cacheName)
    if(request.url.includes('/assets/')){
      const saved=await cache.match(request)
      if(saved)return saved
    }
    try{
      const response=await fetch(request)
      if(response.status>=500){
        const saved=await cache.match(request)
        if(saved)return saved
      }
      if(response.ok)await cache.put(request,response.clone()).catch(()=>{})
      return response
    }catch(error){
      const saved=await cache.match(request)
      if(saved)return saved
      throw error
    }
  })())
})
