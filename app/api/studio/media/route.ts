import { NextResponse } from 'next/server'
import { randomUUID } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import { requireUser,checkOrigin } from '@/lib/studio/auth'
import { db,studioDirectory } from '@/lib/studio/store'
import { studioStorageIssue } from '@/lib/studio/environment'
export const runtime='nodejs'
export const dynamic='force-dynamic'
export async function GET(){const issue=studioStorageIssue();if(issue)return NextResponse.json({error:issue},{status:503});try{await requireUser();return NextResponse.json(db().prepare('SELECT * FROM media ORDER BY created DESC').all(),{headers:{'Cache-Control':'no-store'}})}catch{return NextResponse.json({error:'Sign in to continue.'},{status:401})}}
export async function POST(request:Request){
 const issue=studioStorageIssue();if(issue)return NextResponse.json({error:issue},{status:503})
 try{
  await requireUser();checkOrigin(request)
  if(Number(request.headers.get('content-length')||0)>31*1024*1024)throw new Error('Maximum upload size is 30 MB.')
  const data=await request.formData();const file=data.get('file');if(!(file instanceof File)||file.size>30*1024*1024||!file.size)throw new Error('Choose a file up to 30 MB.')
  const bytes=Buffer.from(await file.arrayBuffer());let mime=''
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
  else if(file.name.toLowerCase().endsWith('.svg')){
   const svg=bytes.toString('utf8');if(!/<svg[\s>]/i.test(svg)||/<(script|foreignObject|iframe|object|embed|style)|\bon\w+\s*=|(?:href|src)\s*=\s*["']\s*(?!#)|<!ENTITY|<!DOCTYPE/i.test(svg))throw new Error('SVG must be self-contained and contain no scripts, styles or external references.');mime='image/svg+xml'
  }
  if(!mime)throw new Error('Use PNG, JPG, WebP, AVIF, GIF, a safe SVG, MP4, WebM or GLB.')
  const id=randomUUID();await writeFile(path.join(studioDirectory,id),bytes,{flag:'wx'})
  const item={id,name:file.name.slice(0,160),mime,size:file.size,created:new Date().toISOString()}
  db().prepare('INSERT INTO media VALUES(?,?,?,?,?)').run(item.id,item.name,item.mime,item.size,item.created)
  return NextResponse.json(item)
 }catch(error){return NextResponse.json({error:(error as Error).message},{status:(error as Error).message==='UNAUTHORIZED'?401:400})}
}
