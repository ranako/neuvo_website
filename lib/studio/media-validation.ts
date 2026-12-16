import 'server-only'
const maxFontBytes=5*1024*1024
export function verifiedFontType(bytes:Buffer,name:string):string|null{
 if(!/\.(ttf|otf|woff2?)$/i.test(name))return null
 const invalid=()=>{throw new Error('This font file is damaged or unsupported. Use a valid TTF, OTF, WOFF or WOFF2 file.')}
 if(bytes.length<12)invalid()
 if(bytes.length>maxFontBytes)throw new Error('Choose a font file up to 5 MB.')
 const signature=bytes.toString('ascii',0,4)
 if((signature==='wOFF'&&bytes.length<44)||(signature==='wOF2'&&bytes.length<48))invalid()
 const count=bytes.readUInt16BE(signature==='wOFF'||signature==='wOF2'?12:4)
 if(!count||count>512)invalid()
 if(signature==='wOF2'){
  if(bytes.length<48||bytes.readUInt32BE(8)!==bytes.length||!bytes.readUInt32BE(16)||bytes.readUInt32BE(16)>50*1024*1024)invalid()
  return 'font/woff2'
 }
 if(signature==='wOFF'){
  if(bytes.length<44+count*20||bytes.readUInt32BE(8)!==bytes.length)invalid()
  for(let i=0;i<count;i++){const at=44+i*20,offset=bytes.readUInt32BE(at+4),size=bytes.readUInt32BE(at+8);if(offset<44+count*20||offset+size>bytes.length||size>bytes.readUInt32BE(at+12))invalid()}
  return 'font/woff'
 }
 if(signature!=='OTTO'&&signature!=='true'&&bytes.readUInt32BE(0)!==0x00010000)invalid()
 if(bytes.length<12+count*16)invalid()
 const tables=new Set<string>()
 for(let i=0;i<count;i++){const at=12+i*16,offset=bytes.readUInt32BE(at+8),size=bytes.readUInt32BE(at+12);if(offset<12+count*16||offset+size>bytes.length)invalid();tables.add(bytes.toString('ascii',at,at+4))}
 if(!tables.has('head')||!tables.has('cmap')||!tables.has('name'))invalid()
 return signature==='OTTO'?'font/otf':'font/ttf'
}

export function verifiedMediaType(bytes:Buffer,name:string){
 const font=verifiedFontType(bytes,name);if(font)return font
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
  if(!mime)throw new Error('Use PNG, JPG, WebP, AVIF, GIF, a safe SVG, MP4, WebM, GLB or a TTF, OTF, WOFF or WOFF2 font.')
 return mime
}
