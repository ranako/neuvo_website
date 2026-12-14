import 'server-only'
export function verifiedMediaType(bytes:Buffer,name:string){
 let mime=''
  if(bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))mime='image/png'
  else if(bytes[0]===255&&bytes[1]===216&&bytes[2]===255)mime='image/jpeg'
  else if(bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP')mime='image/webp'
  else if(/^GIF8[79]a/.test(bytes.toString('ascii',0,6)))mime='image/gif'
  else if(bytes.toString('ascii',0,4)==='glTF'){
   if(bytes.length<20||bytes.readUInt32LE(4)!==2||bytes.readUInt32LE(8)!==bytes.length||bytes.readUInt32LE(16)!==0x4e4f534a)throw new Error('Use a valid self-contained GLB 2.0 file.')
   const manifest=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)))
   if([...(manifest.buffers||[]),...(manifest.images||[])].some(item=>item.uri&&!String(item.uri).startsWith('data:')))throw new Error('Embed all model textures and buffers in the GLB file.')
   mime='model/gltf-binary'
  }
  else if(bytes.toString('ascii',4,8)==='ftyp')mime=/avif|avis/.test(bytes.toString('ascii',8,32))?'image/avif':'video/mp4'
  else if(bytes.subarray(0,4).equals(Buffer.from([26,69,223,163])))mime='video/webm'
  else if(name.toLowerCase().endsWith('.svg')){
   const svg=bytes.toString('utf8');if(!/<svg[\s>]/i.test(svg)||/<(script|foreignObject|iframe|object|embed|style)|\bon\w+\s*=|(?:href|src)\s*=\s*["']\s*(?!#)|<!ENTITY|<!DOCTYPE/i.test(svg))throw new Error('SVG must be self-contained and contain no scripts, styles or external references.');mime='image/svg+xml'
  }
  if(!mime)throw new Error('Use PNG, JPG, WebP, AVIF, GIF, a safe SVG, MP4, WebM or GLB.')
 return mime
}
