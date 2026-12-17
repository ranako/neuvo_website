// Palette-only migration. Dry run by default; never copies draft content to published.
const fs = require('node:fs');
const assert = require('node:assert/strict');
require('@next/env').loadEnvConfig(process.cwd());
const { createClient } = require('@supabase/supabase-js');
const palette = require('../lib/studio/brand-palette.json');
const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false, autoRefreshToken: false }
});
const check = result => { if (result.error) throw result.error; return result.data; };
const withoutColors = body => {
  const copy = structuredClone(body);
  delete copy.brand.colors;
  delete copy.scene.color;
  return copy;
};
(async () => {
  const documents = check(await db.from('studio_documents').select('id,body,revision,updated'));
  const releases = check(await db.from('studio_releases').select('id,body,note,created'));
  assert(documents.some(row => row.id === 'draft') && documents.some(row => row.id === 'published'));
  console.log(JSON.stringify({ mode: process.argv.includes('--apply') ? 'apply' : 'dry-run',
    documents: documents.map(({id,revision}) => ({id,revision})), releases: releases.length }));
  if (!process.argv.includes('--apply')) return;
  fs.mkdirSync('.studio/backups', {recursive:true});
  const backup = '.studio/backups/crimson-apply-' + Date.now() + '.json';
  fs.writeFileSync(backup, JSON.stringify({documents,releases},null,2), {flag:'wx'});
  for (const row of documents.filter(row => ['draft','published'].includes(row.id))) {
    const body = structuredClone(row.body);
    body.brand.colors = {...palette,...Object.fromEntries(Object.entries(body.brand.colors)
      .filter(([key]) => key.startsWith('--studio-project-')))};
    body.scene.color = palette['--neuvo-brand'];
    assert.deepEqual(withoutColors(body),withoutColors(row.body));
    const updated = check(await db.from('studio_documents').update({body,
      revision:row.revision+1,updated:new Date().toISOString()})
      .eq('id',row.id).eq('revision',row.revision).select('id,body,revision'));
    assert.equal(updated.length,1,'Concurrent edit detected; history retained.');
    assert.deepEqual(updated[0].body,body);
    console.log('Updated '+row.id+' palette; content and media preserved.');
  }
  // Delete only snapshots backed up above, protecting any concurrent new release.
  if (process.argv.includes('--clear-history') && releases.length) {
    const removed = check(await db.from('studio_releases').delete()
      .in('id',releases.map(row=>row.id)).select('id'));
    assert.equal(removed.length,releases.length);
    console.log('Cleared '+removed.length+' previous Publish history entries.');
  }
  const remaining = await db.from('studio_releases').select('id',{count:'exact',head:true});
  check(remaining);
  console.log('Remaining history entries: '+remaining.count);
})().catch(error => {console.error(error.message); process.exitCode=1;});
