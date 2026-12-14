// Preview is read-only. --apply imports an untouched hosted Studio; local files remain.
const {loadEnvConfig}=require('@next/env');loadEnvConfig(process.cwd(),false,console);
const {createClient}=require('@supabase/supabase-js');const {DatabaseSync}=require('node:sqlite');const fs=require('node:fs');const path=require('node:path');const {createHash}=require('node:crypto');
const check=({data,error})=>{if(error)throw new Error(error.message);return data};
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
(async()=>{
 const filename=path.join(process.env.STUDIO_DATA_DIR||path.join(process.cwd(),'.studio'),'studio.sqlite');
 if(!fs.existsSync(filename))throw new Error('No local Studio database found. Nothing was imported.');
 const db=new DatabaseSync(filename,{readOnly:true});let payload;
 try{db.exec('BEGIN');const documents=db.prepare('SELECT * FROM documents').all().map(row=>({...row,body:JSON.parse(row.body)}));const releases=db.prepare('SELECT * FROM releases').all().map(row=>({...row,body:JSON.parse(row.body)}));payload={documents,releases,users:db.prepare('SELECT * FROM users').all(),media:db.prepare('SELECT * FROM media').all()};db.exec('COMMIT')}finally{db.close()}
 console.log(`Local import plan: ${payload.documents.length} documents, ${payload.releases.length} releases, ${payload.users.length} owner, ${payload.media.length} media files. Sessions are not copied.`);
 if(!process.argv.includes('--apply')){console.log('Preview only. After applying the SQL migration, rerun with --apply to import. Stop local editing while importing.');return}
 if(!process.env.SUPABASE_URL||!(process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY))throw new Error('Set SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local first.');
 const client=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}}),bucket=process.env.SUPABASE_MEDIA_BUCKET||'studio-media';
 for(const table of ['studio_users','studio_media','studio_releases'])if(check(await client.from(table).select('id').limit(1)).length)throw new Error('Hosted Studio is already in use. No data changed.');
 if(check(await client.from('studio_documents').select('revision')).some(row=>row.revision!==0))throw new Error('Hosted documents were edited. No data changed.');
 for(const item of payload.media){
  if(!/^[\da-f-]{36}$/.test(item.id))throw new Error('Invalid local media ID.');
  const bytes=fs.readFileSync(path.join(path.dirname(filename),item.id));if(bytes.length!==item.size)throw new Error('A local media file is missing or incomplete.');
  const existing=await client.storage.from(bucket).download(item.id);
  if(existing.data){if(digest(Buffer.from(await existing.data.arrayBuffer()))!==digest(bytes))throw new Error('A destination file has different contents. No overwrite was made.');continue}
  check(await client.storage.from(bucket).upload(item.id,bytes,{contentType:item.mime,upsert:false}));
 }
 check(await client.rpc('studio_import_local',{payload}));console.log('Import complete. Local data was retained. Hosted sign-in requires approved Supabase Authentication users; legacy passwords are not transferred to Auth.');
})().catch(error=>{console.error(error.message);process.exitCode=1});
