import express from 'express';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { seed } from './seed.js';
import {resolveMealPreferences,resolveWinePreferences} from '../shared/meal-preferences.js';
import { openStore } from './store.js';

// Render secret files keep credentials out of Git and command arguments.
if(existsSync('/etc/secrets/kuon.env'))process.loadEnvFile('/etc/secrets/kuon.env');

export async function createApp({dbPath=process.env.DB_PATH||resolve('data','kuon.sqlite'),password=process.env.ADMIN_PASSWORD,databaseUrl=process.env.DATABASE_URL}={}){
 const store=await openStore({databaseUrl,dbPath});await store.initialize(seed);
 const app=express(),sessions=new Map(),attempts=new Map();
 app.disable('x-powered-by');if(process.env.NODE_ENV==='production')app.set('trust proxy',1);
 app.use(express.json({limit:'100kb'}));
 app.use((req,res,next)=>{res.set('X-Content-Type-Options','nosniff');res.set('Referrer-Policy','same-origin');next()});
 app.use('/api',(req,res,next)=>{res.set('Cache-Control','no-store');next()});
 // Avoid keeping the free database awake solely for host health probes.
 app.get('/api/health',(req,res)=>res.json({status:'ok'}));
 const auth=(req,res,next)=>{const token=req.headers.authorization?.replace('Bearer ','');if(!token||!sessions.has(token)||sessions.get(token)<Date.now())return res.status(401).json({error:'Please sign in to continue.'});next()};
 const clean=(s,n=500)=>typeof s==='string'?s.trim().slice(0,n):'';
 app.get('/api/items',async(req,res)=>res.json((await store.all('items')).filter(i=>i.available)));
 // Reviews are published only after the team approves them.
 app.get('/api/reviews',async(req,res)=>res.json((await store.all('reviews')).filter(r=>r.status==='approved').reverse().slice(0,30).map(({id,name,rating,comment,createdAt})=>({id,name,rating,comment,createdAt}))));
 app.post('/api/reviews',async(req,res)=>{
  const b=req.body||{},name=clean(b.name,80),comment=clean(b.comment,1000),rating=Number(b.rating);
  if(!name||comment.length<10||!Number.isInteger(rating)||rating<1||rating>5)return res.status(400).json({error:'Add your name, a 1–5 star rating and at least 10 characters about your experience.'});
  if(b.website)return res.status(400).json({error:'Unable to submit this review.'});
  const key='review:'+req.ip,previous=attempts.get(key);
  if(previous?.until>Date.now()&&previous.count>=3)return res.status(429).json({error:'Thank you for sharing. Please try again in an hour.'});
  const review={id:randomBytes(12).toString('hex'),name,rating,comment,status:'pending',createdAt:new Date().toISOString()};
  await store.put('reviews',review);
  const current=previous?.until>Date.now()?previous:{count:0,until:Date.now()+3600000};current.count++;attempts.set(key,current);
  res.status(201).json({id:review.id,status:review.status});
 });
 app.get('/api/admin/reviews',auth,async(req,res)=>res.json((await store.all('reviews')).reverse()));
 app.patch('/api/admin/reviews/:id',auth,async(req,res)=>{
  if(!['pending','approved','hidden'].includes(req.body?.status))return res.status(400).json({error:'Invalid review status.'});
  const current=await store.get('reviews',req.params.id);if(!current)return res.status(404).json({error:'Review not found.'});
  const review={...current,status:req.body.status};await store.put('reviews',review);res.json(review);
 });
 app.delete('/api/admin/reviews/:id',auth,async(req,res)=>{await store.remove('reviews',req.params.id);res.json({ok:true})});
 app.post('/api/admin/login',(req,res)=>{
  if(!password)return res.status(503).json({error:'Set ADMIN_PASSWORD on the server to enable administrator access.'});
  const previous=attempts.get(req.ip);if(previous&&previous.count>=10&&previous.until>Date.now())return res.status(429).json({error:'Too many attempts. Try again in 15 minutes.'});
  const value=typeof req.body.password==='string'?req.body.password:'';const a=Buffer.from(value),b=Buffer.from(password);
  if(a.length!==b.length||!timingSafeEqual(a,b)){const current=previous?.until>Date.now()?previous:{count:0,until:Date.now()+900000};current.count++;attempts.set(req.ip,current);return res.status(401).json({error:'Incorrect password.'})}
  attempts.delete(req.ip);const token=randomBytes(32).toString('hex');sessions.set(token,Date.now()+8*3600000);res.json({token});
 });
 app.post('/api/admin/logout',auth,(req,res)=>{sessions.delete(req.headers.authorization.slice(7));res.json({ok:true})});
 app.get('/api/admin/items',auth,async(req,res)=>res.json(await store.all('items')));
 app.get('/api/admin/bookings',auth,async(req,res)=>res.json((await store.all('bookings')).reverse()));
 app.post('/api/admin/items',auth,async(req,res)=>{
  const b=req.body,price=Number(b.price);
  if(!clean(b.name,100)||!['food','wine','merch'].includes(b.type)||!Number.isFinite(price)||price<=0||!clean(b.category,80))return res.status(400).json({error:'Add a name, category, type and positive price.'});
  if(b.image&&!/^https?:\/\//.test(b.image))return res.status(400).json({error:'Use a valid http or https image URL.'});
  const id=b.id||randomBytes(12).toString('hex');if(b.id&&!await store.get('items',id))return res.status(404).json({error:'Item not found.'});
  const item={id,name:clean(b.name,100),type:b.type,category:clean(b.category,80),description:clean(b.description),image:clean(b.image,2000),price,special:!!b.special,available:b.available!==false};
  await store.put('items',item);res.json(item);
 });
 app.delete('/api/admin/items/:id',auth,async(req,res)=>{await store.remove('items',req.params.id);res.json({ok:true})});
 app.post('/api/bookings',async(req,res)=>{
  const b=req.body,date=clean(b.date,10),guests=Number(b.guests),today=new Date().toLocaleDateString('en-CA',{timeZone:'Africa/Nairobi'});
  if(!clean(b.name,100)||!/^\S+@\S+\.\S+$/.test(b.email||'')||!/^\+?[\d\s()-]{7,25}$/.test(b.phone||'')||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||date<today||!['12:00','13:00','14:00','18:00','19:00','20:00','21:00'].includes(b.time)||!Number.isInteger(guests)||guests<1||guests>12)return res.status(400).json({error:'Enter your contact details, a future date, a seating time and 1–12 guests.'});
  let foodPreferences,winePreferences;try{const menu=(b.foodPreferences?.length||b.winePreferences?.length)?await store.all('items'):[];foodPreferences=resolveMealPreferences(b.foodPreferences,menu);winePreferences=resolveWinePreferences(b.winePreferences,menu)}catch(error){return res.status(400).json({error:error.message})}
  const pending=(await store.all('bookings')).filter(x=>x.email===b.email&&x.date===date&&x.status!=='cancelled');if(pending.length>=3)return res.status(429).json({error:'You already have booking requests for this day. Please wait for our team to respond.'});
  const booking={id:randomBytes(5).toString('hex').toUpperCase(),name:clean(b.name,100),email:clean(b.email,200),phone:clean(b.phone,25),date,time:b.time,guests,notes:clean(b.notes),foodPreferences,winePreferences,status:'pending',createdAt:new Date().toISOString()};
  await store.put('bookings',booking);res.status(201).json({id:booking.id,status:booking.status});
 });
 app.patch('/api/admin/bookings/:id',auth,async(req,res)=>{
  if(!['pending','confirmed','cancelled'].includes(req.body.status))return res.status(400).json({error:'Invalid booking status.'});
  const current=await store.get('bookings',req.params.id);if(!current)return res.status(404).json({error:'Booking not found.'});
  const booking={...current,status:req.body.status};await store.put('bookings',booking);res.json(booking);
 });
 app.use('/api',(req,res)=>res.status(404).json({error:'Endpoint not found.'}));
 if(existsSync(resolve('dist/index.html'))){app.use(express.static(resolve('dist')));app.get('/{*path}',(req,res)=>res.sendFile(resolve('dist/index.html')))}
 else{app.get('/',(req,res)=>res.json({service:'KUON API',status:'ok'}));app.use((req,res)=>res.status(404).json({error:'Endpoint not found.'}))}
 app.use((err,req,res,next)=>{console.error('API error:',err.code||err.name);res.status(500).json({error:'Something went wrong. Please try again.'})});
 return {app,db:store.db,store};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 if(process.env.RENDER&&!process.env.DATABASE_URL&&!(process.env.STORAGE_API_ORIGIN&&process.env.STORAGE_API_TOKEN))throw new Error('Configure hosted database access before starting KUON on Render.');
 if(process.env.NODE_ENV==='production'&&!process.env.ADMIN_PASSWORD)throw new Error('Set ADMIN_PASSWORD before starting KUON in production.');
 const {app,store}=await createApp();
 const server=app.listen(process.env.PORT||3001,'0.0.0.0',()=>console.log('KUON backend listening on port '+(process.env.PORT||3001)));
 const shutdown=()=>{server.close(async()=>{await store.close();process.exit(0)});setTimeout(()=>process.exit(1),10000).unref()};
 process.once('SIGTERM',shutdown);process.once('SIGINT',shutdown);
}
