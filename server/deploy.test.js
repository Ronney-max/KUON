import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from './index.js';
import { createRedirects } from '../scripts/netlify-routing.mjs';

test('Netlify proxies API paths before falling back to the React app',()=>{
 assert.equal(createRedirects('https://kuon-api.example.test/'),'/api/* https://kuon-api.example.test/api/:splat 200\n/* /index.html 200\n');
 for(const value of [undefined,'http://example.test','https://example.test/api','https://name:secret@example.test','https://example.test/?secret=value','https://example.test/#fragment']){
  assert.throws(()=>createRedirects(value));
 }
});

test('local file storage survives application restarts',async()=>{
 const directory=mkdtempSync(join(tmpdir(),'kuon-persistence-'));
 let db;
 try{
  ({db}=await createApp({dbPath:join(directory,'kuon.sqlite'),password:'test-only-secret'}));
  db.prepare('INSERT INTO bookings VALUES (?,?)').run('PERSISTENT',JSON.stringify({id:'PERSISTENT',status:'confirmed'}));
  db.prepare('INSERT INTO reviews VALUES (?,?)').run('REVIEW',JSON.stringify({id:'REVIEW',status:'approved',comment:'A memorable meal.'}));
  db.prepare('UPDATE items SET data=? WHERE id=?').run(JSON.stringify({id:'dish-1',name:'Updated seasonal dish',available:true}),'dish-1');
  db.close();db=null;
  ({db}=await createApp({dbPath:join(directory,'kuon.sqlite'),password:'test-only-secret'}));
  assert.equal(JSON.parse(db.prepare('SELECT data FROM reviews WHERE id=?').get('REVIEW').data).status,'approved');
  assert.equal(JSON.parse(db.prepare('SELECT data FROM bookings WHERE id=?').get('PERSISTENT').data).status,'confirmed');
  assert.equal(JSON.parse(db.prepare('SELECT data FROM items WHERE id=?').get('dish-1').data).name,'Updated seasonal dish');
 }finally{if(db)db.close();rmSync(directory,{recursive:true,force:true})}
});

test('hosted storage rejects unauthorized requests before touching the database',async()=>{
 const {createStorageHandler}=await import('../netlify/functions/kuon-storage.mjs');
 const handler=createStorageHandler({token:'test-storage-key',database:()=>{throw new Error('Database must not be accessed')}});
 assert.equal((await handler(new Request('https://example.test/storage'))).status,405);
 assert.equal((await handler(new Request('https://example.test/storage',{method:'POST',body:'{"operation":"all","table":"bookings"}'}))).status,401);
 assert.equal((await handler(new Request('https://example.test/storage',{method:'POST',headers:{Authorization:'Bearer test-storage-key'},body:'{"operation":"all","table":"arbitrary_table"}'}))).status,400);
});
