import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {validateLesson} from '../public/assets/js/model.js';
const root=fileURLToPath(new URL('../',import.meta.url));
const lesson=JSON.parse(await fs.readFile(path.join(root,'public/assets/data/lesson.json'),'utf8'));
validateLesson(lesson);
let checked=0;
for(const name of await fs.readdir(path.join(root,'public/assets/js')))if(name.endsWith('.js')){
  const p=path.join(root,'public/assets/js',name);
  const check=spawnSync(process.execPath,['--check',p],{stdio:'inherit'});if(check.status!==0)process.exit(1);checked++;
  const src=await fs.readFile(p,'utf8');
  for(const [,ref] of src.matchAll(/from\s+['"](\.[^'"]+)['"]/g))await fs.access(path.resolve(path.dirname(p),ref));
}
for(const page of ['index.html','play.html','teacher.html','classroom.html']){
  const src=await fs.readFile(path.join(root,'public',page),'utf8');
  for(const [,ref] of src.matchAll(/(?:src|href)="(assets\/[^"]+)"/g))await fs.access(path.join(root,'public',ref));
}
console.log(`OK : ${checked} modules, 4 pages, données et imports valides.`);
