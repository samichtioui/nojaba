import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {setTimeout as delay} from 'node:timers/promises';
import {randomInt} from 'node:crypto';
import {fileURLToPath} from 'node:url';
test('serveur HTTP : pages, modules, données et en-têtes',async()=>{
  const port=randomInt(18000,26000),base='http://127.0.0.1:'+port;
  const server=spawn(process.execPath,[fileURLToPath(new URL('../scripts/serve.mjs',import.meta.url))],{env:{...process.env,PORT:String(port)},stdio:'pipe'});
  try{
    let response;
    for(let i=0;i<50;i++){try{response=await fetch(base);break;}catch{await delay(60);}}
    assert.ok(response,'Le serveur doit répondre');
    assert.equal(response.status,200);assert.match(response.headers.get('content-type'),/text\/html/);assert.match(response.headers.get('content-security-policy'),/script-src 'self'/);
    assert.match(await response.text(),/Math Atlas/);
    for(const page of ['play.html','teacher.html','classroom.html','play']){const res=await fetch(base+'/'+page);assert.equal(res.status,200);}
    const script=await fetch(base+'/assets/js/play.js');assert.equal(script.status,200);assert.match(script.headers.get('content-type'),/javascript/);
    const lesson=await fetch(base+'/assets/data/lesson.json');assert.equal((await lesson.json()).stations.length,4);
    assert.equal((await fetch(base+'/missing')).status,404);
    assert.equal((await fetch(base+'/_headers')).status,404);
    assert.equal((await fetch(base+'/',{method:'POST'})).status,405);
    assert.equal((await fetch(base+'/',{method:'HEAD'})).status,200);
  }finally{server.kill();await once(server,'exit').catch(()=>{});}
});
