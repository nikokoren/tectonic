import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const [rows,refs]=readFileSync('docs/rotation.txt','utf8').trim().split('\n\nReferences\n');
const data={};
for(const line of rows.split('\n')){
  const [key,title,body]=line.split('|');
  const [age,ref]=key.split(' ');
  assert.ok(refs.split('\n').some(r=>r.startsWith(ref+' https://')),ref);
  assert.ok(Number(age)%5===0 && body && title && !/[–—]|<|\{[%{]/.test(title+body));
  (data[age]??=[]).push([title,body]);
}
const path='src/shared.liquid',s=readFileSync(path,'utf8');
const start='// BEGIN rotation',end='// END rotation';
const block=start+'\n     const extras='+JSON.stringify(data).replaceAll(']],"',']],\n       "')+';\n     '+end;
const result=s.replace(/\/\/ BEGIN rotation[\s\S]*?\/\/ END rotation/,()=>block);
assert.ok(result.includes(block));
if(process.argv.includes('--write'))writeFileSync(path,result);
else assert.ok(s===result,'run node trials/rotation.mjs --write');
console.log(rows.split('\n').length,'additional stories');
