import {test} from 'node:test';
import assert from 'node:assert/strict';
import app from '../server.js';
import {once} from 'node:events';

test('partage : Success, Failure, catalogue', async t => {
  const server=app.listen(0,'127.0.0.1');
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  await once(server,'listening');
  const url=`http://127.0.0.1:${server.address().port}/api/books`;
  const data=(failure=false, cover=true)=>{
    const form=new FormData();form.set('title','Test');form.set('author','Auteur');form.set('description','Description');
    if(cover) form.set('cover',new Blob([Uint8Array.of(255,216,255,217)],{type:'image/jpeg'}),'cover.jpg');
    if(failure)form.set('simulateFailure','yes');return form;
  };
  for(const form of [data(true),data(false,false)]){
    const r=await fetch(url,{method:'POST',body:form});assert.equal(r.status,400);assert.equal((await r.json()).status,'Failure');
  }
  const r=await fetch(url,{method:'POST',body:data()});assert.equal(r.status,201);const result=await r.json();assert.equal(result.status,'Success');
  const list=await (await fetch(url)).json();assert.equal(list[0].id,result.book.id);
});
