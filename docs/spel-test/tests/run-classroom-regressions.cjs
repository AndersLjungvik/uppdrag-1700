'use strict';
// Node 20+ only. Unpacks diagnostic inputs without replacing tracked tests
// with the older copies embedded in the chapter source packs.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const {createHash}=require('node:crypto'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
function unpack(bytes,expected){
 if(expected&&createHash('sha256').update(bytes).digest('hex')!==expected)throw Error('Source-pack checksum mismatch');
 return JSON.parse(zlib.gunzipSync(bytes));
}
function diagnostic(name,code){
 const file=path.join(root,name);fs.mkdirSync(path.dirname(file),{recursive:true});
 if(fs.existsSync(file)&&fs.readFileSync(file,'utf8')!==code)throw Error('Refusing to overwrite differing diagnostic source '+name);
 fs.writeFileSync(file,code);
}
const delta=unpack(Buffer.concat([1,2,3,4].map(i=>fs.readFileSync(path.join(root,`delta-${i}.bin`)))),
 'ad272c757bf30bd6b8abc9b6f4270deb162d99ddf22bf55c5a0c611b5f0761c9');
for(const name of fs.readdirSync(path.join(root,'base'))){
 if(!/\.(?:js|mjs|css|html)$/.test(name))continue;
 let code=fs.readFileSync(path.join(root,'base',name),'utf8');const patch=delta.patches[name];
 if(patch){
  const hash=s=>createHash('sha256').update(s).digest('hex');
  if(hash(code)!==patch.before)throw Error('Base checksum mismatch '+name);
  const chars=Array.from(code);for(const [a,b,v]of [...patch.edits].reverse())chars.splice(a,b-a,...Array.from(v));code=chars.join('');
  if(hash(code)!==patch.after)throw Error('Delta checksum mismatch '+name);
 }
 diagnostic('_decoded/'+name,code);
}
for(const [name,code]of Object.entries(delta.extra))diagnostic('_decoded/'+name,code);
const questions=unpack(fs.readFileSync(path.join(root,'questions/snapshot.json.gz')));
for(const [name,code]of Object.entries(questions.scripts))diagnostic('_decoded/'+name,code);
for(const [file,expected]of [
 ['chapter7-sourcepack.json.gz','678be96d10e0f13292466bb544785757ceb1dbef4e3b3ec308a397e69bbe13c6'],
 ['chapter8-sourcepack.json.gz','196241975ca5c96a422dffffee8bdd8968e6c4c3f3cfb7071aa37cf498f07ecf']]){
 const pack=unpack(fs.readFileSync(path.join(root,file)),expected);
 for(const [name,code]of Object.entries(pack.scripts))if(!name.startsWith('tests/'))diagnostic(name,code);
}
const tests=['class-links','free-chapter-choice','self-practice','later-chapters-self-practice',
 'chapter-progress-gate','chapter6-classroom','chapter6','chapter7','chapter7-war-rule','chapter7-manus',
 'chapter8','chapter8-build','chapter8-dialogue','chapter9-letter','finale',
 'mastery-progression','mastery-apple-retry','mastery-review-recovery',
 'answer-language','power-language','pupil-language','language-consistency',
 'event-engine','event-approach','event-recurrence','world-layout','room-master-regression'];
let failures=0;
for(const name of tests){
 const result=spawnSync(process.execPath,[path.join(__dirname,name+'.cjs')],{cwd:path.resolve(root,'../..'),encoding:'utf8'});
 process.stdout.write(result.stdout||'');process.stderr.write(result.stderr||'');
 if(result.status!==0){failures++;console.error('FAIL '+name+(result.error?': '+result.error.message:''));}
}
console.log(`${tests.length-failures}/${tests.length} classroom regression scripts passed`);
if(failures)process.exitCode=1;
