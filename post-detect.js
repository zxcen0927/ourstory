// Dedicated worker. Only face boxes are needed, no identity or feature vectors.
importScripts('vendor/face-api-0.22.2.min.js','vendor/tiny-face-weights.js')

async function loadDetector(){
  const {tf,nets}=faceapi
  // Tensor input avoids DOM image/canvas creation in workers.
  faceapi.env.setEnv({Image:ImageBitmap,ImageData,Canvas:self.OffscreenCanvas||class {},Video:class {}})
  await tf.setBackend('cpu')
  const weights=Uint8Array.from(atob(tinyWeights),c=>c.charCodeAt(0))
  nets.tinyFaceDetector.loadFromWeightMap(tf.io.decodeWeights(weights.buffer,tinyManifest))
  return nets.tinyFaceDetector
}
let detector
self.onmessage=async({data:{pixels,w,h}})=>{
  let input
  try{
    const net=await (detector??=loadDetector())
    const {tf}=faceapi
    input=tf.tidy(()=>tf.tensor3d(pixels,[h,w,4],'int32').slice([0,0,0],[h,w,3]))
    const hits=await net.locateFaces(input,new faceapi.TinyFaceDetectorOptions({inputSize:288,scoreThreshold:.4}))
    self.postMessage({boxes:hits.map(({box:b})=>[b.x/w,b.y/h,b.width/w,b.height/h])})
  }catch(e){
    self.postMessage({error:e.message})
  }finally{input?.dispose()}
}
