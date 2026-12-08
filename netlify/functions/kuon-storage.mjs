import {getDatabase} from '@netlify/database';
import {timingSafeEqual} from 'node:crypto';
import {seed} from '../../server/seed.js';

export function createStorageHandler({database=getDatabase,token=process.env.STORAGE_API_TOKEN}={}){
 return async(request)=>{
  const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
  if(request.method!=='POST')return reply({error:'Method not allowed.'},405);
  const supplied=request.headers.get('authorization')?.replace('Bearer ','')||'';
  const a=Buffer.from(supplied),b=Buffer.from(token||'');
  if(!token||a.length!==b.length||!timingSafeEqual(a,b))return reply({error:'Unauthorized.'},401);
  if(Number(request.headers.get('content-length')||0)>100000)return reply({error:'Request too large.'},413);
  let payload;try{const text=await request.text();if(text.length>100000)return reply({error:'Request too large.'},413);payload=JSON.parse(text)}catch{return reply({error:'Invalid JSON.'},400)}
  if(!payload||!['initialize','all','get','put','remove'].includes(payload.operation))return reply({error:'Invalid storage operation.'},400);
  const {operation,table,id,item}=payload;
  if(operation!=='initialize'&&!['items','bookings','reviews'].includes(table))return reply({error:'Invalid collection.'},400);
  if(['get','remove'].includes(operation)&&(typeof id!=='string'||id.length>100))return reply({error:'Invalid record ID.'},400);
  if(operation==='put'&&(!item||typeof item!=='object'||typeof item.id!=='string'||item.id.length>100))return reply({error:'Invalid record.'},400);
  let client;
  try{
   client=await database().pool.connect();
   if(operation==='initialize'){
    await client.query('BEGIN');
    const marker=await client.query("INSERT INTO kuon_meta (key) VALUES ('seeded') ON CONFLICT DO NOTHING RETURNING key");
    if(marker.rowCount)for(const value of seed)await client.query('INSERT INTO items (id,data) VALUES ($1,$2) ON CONFLICT DO NOTHING',[value.id,JSON.stringify(value)]);
    await client.query('COMMIT');return reply({ok:true});
   }
   if(operation==='all')return reply({items:(await client.query(`SELECT data FROM ${table} ORDER BY created_at,id`)).rows.map(row=>row.data)});
   if(operation==='get')return reply({item:(await client.query(`SELECT data FROM ${table} WHERE id=$1`,[id])).rows[0]?.data??null});
   if(operation==='put')await client.query(`INSERT INTO ${table} (id,data) VALUES ($1,$2) ON CONFLICT (id) DO UPDATE SET data=EXCLUDED.data`,[item.id,JSON.stringify(item)]);
   if(operation==='remove')await client.query(`DELETE FROM ${table} WHERE id=$1`,[id]);
   return reply({ok:true});
  }catch(error){if(operation==='initialize'&&client)await client.query('ROLLBACK').catch(()=>{});console.error('Storage request failed:',error.code||error.name);return reply({error:'Hosted storage is temporarily unavailable.'},503)}finally{client?.release()}
 };
}
export default createStorageHandler();
