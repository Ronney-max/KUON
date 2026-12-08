import test from 'node:test';
import assert from 'node:assert/strict';
import {createApp} from './index.js';

test('client reviews validate, persist, require approval and support admin moderation',async()=>{
 const {app,store}=await createApp({dbPath:':memory:',password:'test-secret'});
 const server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
 const base=`http://127.0.0.1:${server.address().port}/api`;
 const request=async(path,body,token,method=body?'POST':'GET')=>{const r=await fetch(base+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{})},...(body?{body:JSON.stringify(body)}:{})});return {status:r.status,data:await r.json()}};
 try{
  const review={name:'Guest',rating:5,comment:'A lovely dinner with delicious flavours.'};
  assert.deepEqual((await request('/reviews')).data,[]);
  for(const invalid of [{...review,rating:6},{...review,rating:2.5},{...review,comment:'short'},{...review,name:' '},{...review,website:'spam'}])assert.equal((await request('/reviews',invalid)).status,400);
  const submitted=await request('/reviews',review);assert.equal(submitted.status,201);assert.equal(submitted.data.status,'pending');
  assert.deepEqual((await request('/reviews')).data,[]);
  assert.equal((await store.get('reviews',submitted.data.id)).comment,review.comment);
  assert.equal((await request('/admin/reviews')).status,401);
  assert.equal((await request('/admin/reviews/'+submitted.data.id,{status:'approved'},null,'PATCH')).status,401);
  const {data:{token}}=await request('/admin/login',{password:'test-secret'});
  assert.equal((await request('/admin/reviews',null,token)).data.length,1);
  assert.equal((await request('/admin/reviews/'+submitted.data.id,{status:'bad'},token,'PATCH')).status,400);
  await request('/admin/reviews/'+submitted.data.id,{status:'approved'},token,'PATCH');
  const published=(await request('/reviews')).data;assert.equal(published.length,1);assert.equal(published[0].comment,review.comment);assert.equal(published[0].status,undefined);
  await request('/admin/reviews/'+submitted.data.id,{status:'hidden'},token,'PATCH');assert.deepEqual((await request('/reviews')).data,[]);
  await request('/reviews',review);await request('/reviews',review);assert.equal((await request('/reviews',review)).status,429);
  await request('/admin/reviews/'+submitted.data.id,null,token,'DELETE');assert.equal(await store.get('reviews',submitted.data.id),undefined);
 }finally{await new Promise(r=>server.close(r));await store.close()}
});
