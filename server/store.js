import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import pg from 'pg';
import {createRemoteStore} from './remote-store.js';
const validTable = table => { if (!['items','bookings','reviews'].includes(table)) throw new Error('Invalid table'); return table; };

export async function openStore({databaseUrl,dbPath,storageOrigin=process.env.STORAGE_API_ORIGIN,storageToken=process.env.STORAGE_API_TOKEN}) {
 if(storageOrigin&&storageToken)return createRemoteStore({origin:storageOrigin,token:storageToken});
 if(databaseUrl){
  const pool=new pg.Pool({connectionString:databaseUrl,max:3,idleTimeoutMillis:10000,connectionTimeoutMillis:15000});
  // Hosted schema changes are applied through the committed Netlify migration.
  try{await pool.query('SELECT 1 FROM kuon_meta LIMIT 1')}catch(error){await pool.end();throw error}
  return {
   db:pool,
   async initialize(seed){const client=await pool.connect();try{await client.query('BEGIN');const marker=await client.query("INSERT INTO kuon_meta (key) VALUES ('seeded') ON CONFLICT DO NOTHING RETURNING key");if(marker.rowCount)for(const item of seed)await client.query('INSERT INTO items (id,data) VALUES ($1,$2) ON CONFLICT DO NOTHING',[item.id,JSON.stringify(item)]);await client.query('COMMIT')}catch(error){await client.query('ROLLBACK');throw error}finally{client.release()}},
   async all(table){return (await pool.query(`SELECT data FROM ${validTable(table)} ORDER BY created_at,id`)).rows.map(row=>row.data)},
   async get(table,id){return (await pool.query(`SELECT data FROM ${validTable(table)} WHERE id=$1`,[id])).rows[0]?.data},
   async put(table,item){await pool.query(`INSERT INTO ${validTable(table)} (id,data) VALUES ($1,$2) ON CONFLICT (id) DO UPDATE SET data=EXCLUDED.data`,[item.id,JSON.stringify(item)])},
   async remove(table,id){await pool.query(`DELETE FROM ${validTable(table)} WHERE id=$1`,[id])},
   async close(){await pool.end()}
  };
 }
 if(dbPath!==':memory:')mkdirSync(resolve(dbPath,'..'),{recursive:true});
 const db=new DatabaseSync(dbPath);db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;');
 db.exec('CREATE TABLE IF NOT EXISTS items (id TEXT PRIMARY KEY,data TEXT NOT NULL); CREATE TABLE IF NOT EXISTS bookings (id TEXT PRIMARY KEY,data TEXT NOT NULL); CREATE TABLE IF NOT EXISTS reviews (id TEXT PRIMARY KEY,data TEXT NOT NULL); CREATE TABLE IF NOT EXISTS kuon_meta (key TEXT PRIMARY KEY);');
 return {
  db,
  async initialize(seed){if(!db.prepare("SELECT key FROM kuon_meta WHERE key='seeded'").get()){db.exec('BEGIN');try{const existing=db.prepare('SELECT count(*) AS n FROM items').get().n;if(!existing){const insert=db.prepare('INSERT INTO items VALUES (?,?)');for(const item of seed)insert.run(item.id,JSON.stringify(item))}db.prepare('INSERT INTO kuon_meta VALUES (?)').run('seeded');db.exec('COMMIT')}catch(error){db.exec('ROLLBACK');throw error}}},
  async all(table){return db.prepare(`SELECT data FROM ${validTable(table)} ORDER BY rowid`).all().map(row=>JSON.parse(row.data))},
  async get(table,id){const row=db.prepare(`SELECT data FROM ${validTable(table)} WHERE id=?`).get(id);return row?JSON.parse(row.data):undefined},
  async put(table,item){db.prepare(`INSERT INTO ${validTable(table)} (id,data) VALUES (?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data`).run(item.id,JSON.stringify(item))},
  async remove(table,id){db.prepare(`DELETE FROM ${validTable(table)} WHERE id=?`).run(id)},
  async close(){db.close()}
 };
}
