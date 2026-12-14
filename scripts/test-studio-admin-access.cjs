const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const compiled=ts.transpileModule(fs.readFileSync('lib/studio/admin-access.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
const mod={exports:{}};new Function('exports','module',compiled)(mod.exports,mod);
const allowed=mod.exports.approvedAdminEmail,original=process.env.STUDIO_ADMIN_EMAILS,originalUrl=process.env.SUPABASE_URL;
try{
 process.env.STUDIO_ADMIN_EMAILS=' Owner@Gmail.com, second@gmail.com ';
 assert(allowed('owner@gmail.com'));assert(allowed('SECOND@GMAIL.COM'));
 for(const email of ['other@gmail.com','owner@gmail.com.evil.example','owner+extra@gmail.com','owner@gmail.co',''])assert(!allowed(email));
 process.env.STUDIO_ADMIN_EMAILS='';assert(!allowed('owner@gmail.com'));
 process.env.STUDIO_ADMIN_EMAILS='broken-address';assert(!allowed('broken-address'));
 process.env.STUDIO_ADMIN_EMAILS='other@gmail.com';assert(!allowed('owner@gmail.com'));
 delete process.env.STUDIO_ADMIN_EMAILS;delete process.env.SUPABASE_URL;assert(allowed('existing-owner@example.com'));
 process.env.SUPABASE_URL='https://fixture.supabase.co';assert(!allowed('existing-owner@example.com'));
 console.log('Passed approved-email checks: exact matching, normalization, removed accounts, empty/invalid deny lists, and existing-installation compatibility.');
}finally{if(original===undefined)delete process.env.STUDIO_ADMIN_EMAILS;else process.env.STUDIO_ADMIN_EMAILS=original;if(originalUrl===undefined)delete process.env.SUPABASE_URL;else process.env.SUPABASE_URL=originalUrl}
