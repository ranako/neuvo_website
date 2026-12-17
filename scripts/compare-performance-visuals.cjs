const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),sharp=require('sharp');
const root=path.resolve('.studio/performance'),after=process.env.PERF_MODE||'group-1';
(async()=>{
 const before=JSON.parse(fs.readFileSync(path.join(root,'before/visuals.json'))),candidate=JSON.parse(fs.readFileSync(path.join(root,after,'visuals.json')));assert(candidate.results.length>0);assert.deepEqual(candidate.errors,[]);
 // Legacy captures used textContent and can contain the Cal embed's non-visible style.
 // New captures exclude script/style nodes at collection time; retain raw legacy evidence.
 const geometry=[];const text=s=>s.replace(/\.cal-inline-container::-webkit-scrollbar\{display:none\}\.cal-inline-container\{scrollbar-width:none\}/g,'').replace(/Loading available times\.{2,3}/g,'').replace(/\s+/g,'');
 for(const b of candidate.results){
  const a=before.results.find(a=>a.route===b.route&&a.width===b.width);assert(a,'Missing baseline');assert.equal(a.route,b.route);assert.equal(a.width,b.width);
  if(text(a.text)!==text(b.text)||JSON.stringify(a.geometry)!==JSON.stringify(b.geometry))geometry.push({route:a.route,width:a.width,textEqual:text(a.text)===text(b.text),before:a.geometry,after:b.geometry});
 }
 const images=[];
 for(const name of fs.readdirSync(path.join(root,'before')).filter(n=>n.endsWith('.png'))){
  const target=path.join(root,after,name);if(!fs.existsSync(target))continue;
  const [a,b]=await Promise.all([sharp(path.join(root,'before',name)).ensureAlpha().raw().toBuffer({resolveWithObject:true}),sharp(target).ensureAlpha().raw().toBuffer({resolveWithObject:true})]);assert.deepEqual(a.info,b.info,name+' dimensions');
  let pixels=0,maxDelta=0;for(let i=0;i<a.data.length;i+=4){let differs=false;for(let j=0;j<4;j++){const d=Math.abs(a.data[i+j]-b.data[i+j]);if(d){differs=true;maxDelta=Math.max(maxDelta,d)}}if(differs)pixels++}
  images.push({name,changedPixels:pixels,totalPixels:a.info.width*a.info.height,maxChannelDelta:maxDelta});
 }
 fs.writeFileSync(path.join(root,after,'visual-comparison.json'),JSON.stringify({geometryDifferences:geometry,images,notes:'Pixel differences are flags for review, not automatic acceptance. No content is masked. Ordinary 3D rotation, film grain, orbiting service pills, video and entrances require aligned/manual review.'},null,2));
 console.log(JSON.stringify({views:candidate.results.length,geometryDifferences:geometry.length,screenshots:images.length,pixelExact:images.filter(r=>!r.changedPixels).length,flagged:images.filter(r=>r.changedPixels).length}));
 if(geometry.length)process.exitCode=1;
})().catch(e=>{console.error(e.stack);process.exitCode=1});
