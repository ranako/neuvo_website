// Updates only the approved theme and emblem material; does not publish draft content.
const fs=require('node:fs'),assert=require('node:assert/strict');
require('@next/env').loadEnvConfig(process.cwd());
const {createClient}=require('@supabase/supabase-js'),palette=require('../lib/studio/brand-palette.json');
assert.equal(palette['--neuvo-paper'],'#F3EFE6');
const db=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SECRET_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const check=result=>{if(result.error)throw result.error;return result.data};
const unchanged=body=>{const copy=structuredClone(body);delete copy.brand.colors;delete copy.scene.color;return copy};
(async()=>{
 const documents=check(await db.from('studio_documents').select('id,body,revision,updated'));
 const releases=check(await db.from('studio_releases').select('id,body,note,created'));
 console.log(JSON.stringify({mode:process.argv.includes('--apply')?'apply':'dry-run',documents:documents.map(({id,revision})=>({id,revision})),historyEntries:releases.length}));
 const updates=documents.filter(row=>['draft','published'].includes(row.id)).map(row=>{
  const body=structuredClone(row.body);body.brand.colors={...palette,...Object.fromEntries(Object.entries(body.brand.colors).filter(([key])=>key.startsWith('--studio-project-')))};
  body.scene.color=palette['--neuvo-border'];assert.deepEqual(unchanged(body),unchanged(row.body));return {row,body};
 }).filter(({row,body})=>JSON.stringify(row.body.brand.colors)!==JSON.stringify(body.brand.colors)||row.body.scene.color!==body.scene.color);
 assert(documents.some(row=>row.id==='published')&&documents.some(row=>row.id==='draft'));
 if(!process.argv.includes('--apply')||!updates.length)return;
 fs.mkdirSync('.studio/backups',{recursive:true});fs.writeFileSync('.studio/backups/cream-apply-'+Date.now()+'.json',JSON.stringify({documents,releases},null,2),{flag:'wx'});
 const previous=updates.find(item=>item.row.id==='published');
 if(previous)check(await db.from('studio_releases').insert({body:previous.row.body,note:'Before warm ivory theme',created:new Date().toISOString()}));
 for(const {row,body}of updates){
  const result=check(await db.from('studio_documents').update({body,revision:row.revision+1,updated:new Date().toISOString()}).eq('id',row.id).eq('revision',row.revision).select('id,body,revision'));
  assert.equal(result.length,1,'Concurrent edit detected; existing content was not overwritten.');assert.deepEqual(result[0].body,body);
  console.log('Updated '+row.id+' theme; text, fonts, images, links, model geometry and motion settings preserved.');
 }
 const count=await db.from('studio_releases').select('id',{head:true,count:'exact'});check(count);
 console.log('Publish history preserved; entries: '+count.count);
})().catch(error=>{console.error(error.message);process.exitCode=1});
