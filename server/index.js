import express from 'express';
import { DatabaseSync } from 'node:sqlite';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { mkdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { seed } from './seed.js';

export function createApp({ dbPath = process.env.DB_PATH || resolve(process.env.RAILWAY_VOLUME_MOUNT_PATH || 'data', 'kuon.sqlite'), password = process.env.ADMIN_PASSWORD } = {}) {
 if (dbPath !== ':memory:') mkdirSync(resolve(dbPath, '..'), {recursive:true});
 const db = new DatabaseSync(dbPath);
 db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;');
 db.exec(`CREATE TABLE IF NOT EXISTS items (id TEXT PRIMARY KEY, data TEXT NOT NULL); CREATE TABLE IF NOT EXISTS bookings (id TEXT PRIMARY KEY, data TEXT NOT NULL);`);
 if (!db.prepare('SELECT count(*) AS n FROM items').get().n) {
  const insert=db.prepare('INSERT INTO items VALUES (?,?)'); seed.forEach(i=>insert.run(i.id,JSON.stringify(i)));
 }
 const app=express(), sessions=new Map(), attempts=new Map();
 app.disable('x-powered-by');
 if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);
 app.use(express.json({limit:'100kb'}));
 app.use((req,res,next)=>{res.set('X-Content-Type-Options','nosniff');res.set('Referrer-Policy','same-origin');next()});
 app.use('/api',(req,res,next)=>{res.set('Cache-Control','no-store');next()});
 app.get('/api/health',(req,res)=>{db.prepare('SELECT 1').get();res.json({status:'ok'})});
 const all=table=>db.prepare(`SELECT data FROM ${table}`).all().map(r=>JSON.parse(r.data));
 const auth=(req,res,next)=>{const token=req.headers.authorization?.replace('Bearer ','');if(!token || !sessions.has(token) || sessions.get(token)<Date.now())return res.status(401).json({error:'Please sign in to continue.'});next()};
 app.get('/api/items',(req,res)=>res.json(all('items').filter(i=>i.available)));
 app.post('/api/admin/login',(req,res)=>{
  if(!password)return res.status(503).json({error:'Set ADMIN_PASSWORD on the server to enable administrator access.'});
  const previous=attempts.get(req.ip);if(previous && previous.count>=10 && previous.until>Date.now())return res.status(429).json({error:'Too many attempts. Try again in 15 minutes.'});
  const value=typeof req.body.password==='string'?req.body.password:'';
  const a=Buffer.from(value), b=Buffer.from(password);
  if(a.length!==b.length || !timingSafeEqual(a,b)){const current=previous?.until>Date.now()?previous:{count:0,until:Date.now()+900000};current.count++;attempts.set(req.ip,current);return res.status(401).json({error:'Incorrect password.'})}
  attempts.delete(req.ip);const token=randomBytes(32).toString('hex');sessions.set(token,Date.now()+8*3600000);res.json({token});
 });
 app.post('/api/admin/logout',auth,(req,res)=>{sessions.delete(req.headers.authorization.slice(7));res.json({ok:true})});
 app.get('/api/admin/items',auth,(req,res)=>res.json(all('items')));
 app.get('/api/admin/bookings',auth,(req,res)=>res.json(all('bookings').reverse()));
 const clean=(s,n=500)=>typeof s==='string'?s.trim().slice(0,n):'';
 app.post('/api/admin/items',auth,(req,res)=>{
  const b=req.body;const price=Number(b.price);
  if(!clean(b.name,100)||!['food','wine','merch'].includes(b.type)||!Number.isFinite(price)||price<=0||!clean(b.category,80))return res.status(400).json({error:'Add a name, category, type and positive price.'});
  if(b.image && !/^https?:\/\//.test(b.image))return res.status(400).json({error:'Use a valid http or https image URL.'});
  const id=b.id||randomBytes(12).toString('hex');
  if(b.id&&!db.prepare('SELECT id FROM items WHERE id=?').get(id))return res.status(404).json({error:'Item not found.'});
  const item={id,name:clean(b.name,100),type:b.type,category:clean(b.category,80),description:clean(b.description),image:clean(b.image,2000),price,special:!!b.special,available:b.available!==false};
  db.prepare('INSERT OR REPLACE INTO items VALUES (?,?)').run(id,JSON.stringify(item));res.json(item);
 });
 app.delete('/api/admin/items/:id',auth,(req,res)=>{db.prepare('DELETE FROM items WHERE id=?').run(req.params.id);res.json({ok:true})});
 app.post('/api/bookings',(req,res)=>{
  const b=req.body, date=clean(b.date,10), guests=Number(b.guests), today=new Date().toLocaleDateString('en-CA',{timeZone:'Africa/Nairobi'});
  if(!clean(b.name,100)||!/^\S+@\S+\.\S+$/.test(b.email||'')||!/^\+?[\d\s()-]{7,25}$/.test(b.phone||'')||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||date<today||!['12:00','13:00','14:00','18:00','19:00','20:00','21:00'].includes(b.time)||!Number.isInteger(guests)||guests<1||guests>12)return res.status(400).json({error:'Enter your contact details, a future date, a seating time and 1–12 guests.'});
  const pending=all('bookings').filter(x=>x.email===b.email&&x.date===date&&x.status!=='cancelled');if(pending.length>=3)return res.status(429).json({error:'You already have booking requests for this day. Please wait for our team to respond.'});
  const booking={id:randomBytes(5).toString('hex').toUpperCase(),name:clean(b.name,100),email:clean(b.email,200),phone:clean(b.phone,25),date,time:b.time,guests,notes:clean(b.notes),status:'pending',createdAt:new Date().toISOString()};
  db.prepare('INSERT INTO bookings VALUES (?,?)').run(booking.id,JSON.stringify(booking));res.status(201).json({id:booking.id,status:booking.status});
 });
 app.patch('/api/admin/bookings/:id',auth,(req,res)=>{
  if(!['pending','confirmed','cancelled'].includes(req.body.status))return res.status(400).json({error:'Invalid booking status.'});
  const row=db.prepare('SELECT data FROM bookings WHERE id=?').get(req.params.id);if(!row)return res.status(404).json({error:'Booking not found.'});const booking={...JSON.parse(row.data),status:req.body.status};db.prepare('UPDATE bookings SET data=? WHERE id=?').run(JSON.stringify(booking),req.params.id);res.json(booking);
 });
 app.use('/api',(req,res)=>res.status(404).json({error:'Endpoint not found.'}));
 if (existsSync(resolve('dist/index.html'))) {
  app.use(express.static(resolve('dist')));app.get('/{*path}',(req,res)=>res.sendFile(resolve('dist/index.html')));
 } else {
  app.get('/',(req,res)=>res.json({service:'KUON API',status:'ok'}));
  app.use((req,res)=>res.status(404).json({error:'Endpoint not found.'}));
 }
 app.use((err,req,res,next)=>res.status(500).json({error:'Something went wrong. Please try again.'}));
 return {app,db};
}
if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 if (process.env.RAILWAY_ENVIRONMENT_ID && !process.env.RAILWAY_VOLUME_MOUNT_PATH) throw new Error('Attach a persistent Railway volume before starting KUON.');
 if (process.env.NODE_ENV === 'production' && !process.env.ADMIN_PASSWORD) throw new Error('Set ADMIN_PASSWORD before starting KUON in production.');
 const {app,db}=createApp();
 const server=app.listen(process.env.PORT||3001,'0.0.0.0',()=>console.log('KUON backend listening on port '+(process.env.PORT||3001)));
 const shutdown=()=>{server.close(()=>{db.close();process.exit(0)});setTimeout(()=>process.exit(1),10000).unref()};
 process.once('SIGTERM',shutdown);process.once('SIGINT',shutdown);
}
