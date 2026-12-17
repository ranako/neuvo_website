// Original texture remains untouched. Run only after recording the baseline.
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict'),sharp=require('sharp');
const source='public/hero-scene/ivory-bird-relief.png';
const hash=buffer=>crypto.createHash('sha256').update(buffer).digest('hex');
(async()=>{
 const original=fs.readFileSync(source),meta=await sharp(original).metadata();
 const optimized=await sharp(original).keepMetadata().png({compressionLevel:9,adaptiveFiltering:true,palette:false,effort:10}).toBuffer();
 const [a,b]=await Promise.all([sharp(original).ensureAlpha().raw().toBuffer({resolveWithObject:true}),sharp(optimized).ensureAlpha().raw().toBuffer({resolveWithObject:true})]);
 assert.deepEqual(a.info,b.info);assert(a.data.equals(b.data),'Reject: decoded pixel mismatch');assert(optimized.length<original.length,'Reject: derivative is not smaller');
 const name='ivory-bird-relief.lossless.'+hash(optimized).slice(0,12)+'.png',file='public/hero-scene/'+name;
 fs.writeFileSync(file,optimized);const candidate=await sharp(optimized).metadata();
 const manifest={source,derivative:file,sourceSHA256:hash(original),derivativeSHA256:hash(optimized),rgbaSHA256:hash(a.data),sourceBytes:original.length,derivativeBytes:optimized.length,savedBytes:original.length-optimized.length,sourceMetadata:meta,derivativeMetadata:candidate};
 fs.mkdirSync('.studio/performance/group-1',{recursive:true});fs.writeFileSync('.studio/performance/group-1/asset.json',JSON.stringify(manifest,null,2));console.log(JSON.stringify({file,original:original.length,optimized:optimized.length,pixelExact:true}));
})().catch(e=>{console.error(e.message);process.exitCode=1});
