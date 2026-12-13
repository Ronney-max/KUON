import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from './index.js';
test('menu, protected administration, persistent mutations and booking lifecycle',async()=>{
 const {app,db}=await createApp({dbPath:':memory:',password:'test-only-secret'});const server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));const base=`http://127.0.0.1:${server.address().port}/api`;
 const request=async(path,body,token,method=body?'POST':'GET')=>{const r=await fetch(base+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{})},...(body?{body:JSON.stringify(body)}:{})});return {status:r.status,data:await r.json()}};
 try{
  const health=await request('/health');assert.equal(health.status,200);assert.equal(health.data.status,'ok');
  const healthHeaders=await fetch(base+'/health');assert.equal(healthHeaders.headers.get('cache-control'),'no-store');
  assert.equal((await request('/admin/items')).status,401);
  assert.equal((await request('/admin/login',{password:'incorrect'})).status,401);
  const {data:{token}}=await request('/admin/login',{password:'test-only-secret'});assert.ok(token);
  assert.ok((await request('/items')).data.length>=8);
  const item={type:'food',name:'Test dish',category:'Mains',description:'Fresh',price:100,image:'',special:true,available:true};
  const added=await request('/admin/items',item,token);assert.equal(added.status,200);assert.ok((await request('/items')).data.find(i=>i.id===added.data.id));
  await request('/admin/items',{...added.data,available:false},token);assert.ok(!(await request('/items')).data.find(i=>i.id===added.data.id));
  assert.equal((await request('/admin/items',{...item,price:-3},token)).status,400);
  assert.equal((await request('/bookings',{name:'Invalid'})).status,400);
  const preference={itemId:'dish-1',name:'Untrusted name',unitPrice:1,quantity:2,preparation:'Grilled',spice:'Mild',doneness:'Medium',sides:'Ugali, sauce on the side',allergies:'No nuts',notes:'Less salt'};
  const bookingBody={name:'Test Guest',email:'guest@example.com',phone:'+254712345678',date:'2099-01-01',time:'19:00',guests:2};
  assert.equal((await request('/bookings',{...bookingBody,foodPreferences:[{...preference,itemId:'missing'}]})).status,400);
  assert.equal((await request('/bookings',{...bookingBody,foodPreferences:[{...preference,quantity:0}]})).status,400);
  const wine={itemId:'wine-1',quantity:1,notes:'Pair with the ribeye',name:'Untrusted wine',unitPrice:1};
  assert.equal((await request('/bookings',{...bookingBody,winePreferences:[{...wine,itemId:'dish-1'}]})).status,400);
  const booking=await request('/bookings',{name:'Test Guest',email:'guest@example.com',phone:'+254712345678',date:'2099-01-01',time:'19:00',guests:2,notes:'No nuts',foodPreferences:[preference],winePreferences:[wine]});assert.equal(booking.status,201);assert.equal(booking.data.status,'pending');
  const list=await request('/admin/bookings',null,token);assert.equal(list.data[0].winePreferences[0].name,'The house red');assert.equal(list.data[0].winePreferences[0].unitPrice,4500);assert.equal(list.data[0].winePreferences[0].notes,'Pair with the ribeye');assert.equal(list.data[0].notes,'No nuts');assert.equal(list.data[0].foodPreferences[0].name,'Fire-grilled ribeye');assert.equal(list.data[0].foodPreferences[0].unitPrice,3200);assert.equal(list.data[0].foodPreferences[0].sides,'Ugali, sauce on the side');assert.equal(list.data[0].foodPreferences[0].allergies,'No nuts');
  const updated=await request('/admin/bookings/'+booking.data.id,{status:'confirmed'},token,'PATCH');assert.equal(updated.data.status,'confirmed');assert.equal(updated.data.winePreferences[0].quantity,1);
  await request('/admin/items/'+added.data.id,null,token,'DELETE');assert.ok(!(await request('/admin/items',null,token)).data.find(i=>i.id===added.data.id));
  await request('/admin/logout',{},token);assert.equal((await request('/admin/items',null,token)).status,401);
 }finally{await new Promise(r=>server.close(r));db.close()}
});
