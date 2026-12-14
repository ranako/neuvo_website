// Copy bundled website media into Studio without changing published asset URLs.
// Deterministic IDs make repeat runs safe; existing files are never overwritten.
const {loadEnvConfig}=require('@next/env');loadEnvConfig(process.cwd());
const {createClient}=require('@supabase/supabase-js');
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const ts=require('typescript');
const compiled=ts.transpileModule(fs.readFileSync(path.join(process.cwd(),'lib/studio/media-validation.ts'),'utf8').replace("import 'server-only'",''),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
const validation={exports:{}};new Function('exports','require','module',compiled)(validation.exports,require,validation);
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const check=result=>{if(result.error)throw new Error(result.error.message);return result.data};
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?walk(path.join(dir,entry.name)):[path.join(dir,entry.name)])}
(async()=>{
 if(!process.env.SUPABASE_URL||!process.env.SUPABASE_SECRET_KEY)throw new Error('Configure Supabase privately in .env.local first.');
 const root=path.join(process.cwd(),'public');
 const files=walk(root).filter(file=>/\.(png|jpe?g|webp|avif|gif|svg|mp4|webm|glb)$/i.test(file));
 const client=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SECRET_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
 const bucket=client.storage.from(process.env.SUPABASE_MEDIA_BUCKET||'studio-media');
 let copied=0,existing=0;const skipped=[];
 for(const file of files){
  const name=path.relative(root,file).split(path.sep).join('/'),bytes=fs.readFileSync(file);
  let mime;try{if(bytes.length>30*1024*1024)throw new Error('Over 30 MB');mime=validation.exports.verifiedMediaType(bytes,name)}catch(error){skipped.push({name,reason:error.message});continue}
  const digest=hash(Buffer.from('neuvo-bundled-media:'+name));
  const id=`${digest.slice(0,8)}-${digest.slice(8,12)}-5${digest.slice(13,16)}-a${digest.slice(17,20)}-${digest.slice(20,32)}`;
  const registered=check(await client.from('studio_media').select('id,size').eq('id',id).maybeSingle());
  const remote=await bucket.download(id);
  if(remote.data){if(hash(Buffer.from(await remote.data.arrayBuffer()))!==hash(bytes))throw new Error(`Destination differs: ${name}. No overwrite made.`)}
  else {if(remote.error&&!/not found|does not exist|404/i.test(remote.error.message))throw new Error(remote.error.message);check(await bucket.upload(id,bytes,{contentType:mime,upsert:false}))}
  if(registered){existing++;continue}
  check(await client.from('studio_media').insert({id,name,mime,size:bytes.length,created:new Date().toISOString()}));copied++;
 }
 console.log(JSON.stringify({copied,alreadyPresent:existing,skipped}));
})().catch(error=>{console.error(error.message);process.exitCode=1});
