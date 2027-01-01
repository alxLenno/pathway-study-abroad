import {sendGmailMessage,verifyGmailConnection} from './server/gmail-smtp.mjs';
import {readPdf} from './server/pdf-reader.mjs';
import{defineConfig,loadEnv}from'vite';
import{randomBytes}from'node:crypto';
import{existsSync,readFileSync,writeFileSync}from'node:fs';
import worker from './worker/index.js';
export default defineConfig({plugins:[{name:'local-content-api',async configureServer(server){
 if(!existsSync('.local-payment-key'))writeFileSync('.local-payment-key',randomBytes(32).toString('hex'),{mode:0o600});
 const paymentKey=readFileSync('.local-payment-key','utf8').trim();
 const{DatabaseSync}=await import('node:sqlite');const db=new DatabaseSync('.local-preview.db');
 db.exec('CREATE TABLE IF NOT EXISTS preview_migrations (name TEXT PRIMARY KEY)');
 const journal=JSON.parse(readFileSync('drizzle/meta/_journal.json','utf8'));
 for(const migration of journal.entries){if(!db.prepare('SELECT name FROM preview_migrations WHERE name = ?').get(migration.tag)){db.exec(readFileSync('drizzle/'+migration.tag+'.sql','utf8'));db.prepare('INSERT INTO preview_migrations (name) VALUES (?)').run(migration.tag)}}
 if(existsSync('.local-content.json')&&!db.prepare('SELECT id FROM site_content WHERE id = 1').get())db.prepare('INSERT INTO site_content (id,content,updated_at) VALUES (1,?,?)').run(readFileSync('.local-content.json','utf8'),new Date().toISOString());
 const adapter={prepare(sql){
  const bind=(...args)=>({first:async()=>db.prepare(sql).get(...args)||null,all:async()=>({results:db.prepare(sql).all(...args)}),run:async()=>({meta:{changes:Number(db.prepare(sql).run(...args).changes)}})});
  return {bind,first:async()=>db.prepare(sql).get()||null};
 }};
 server.middlewares.use(async(req,res,next)=>{if(!req.url.startsWith('/api/'))return next();try{let body='';for await(const chunk of req)body+=chunk;const origin='http://'+req.headers.host;const headers=new Headers({'oai-authenticated-user-email':'local-owner',origin});if(req.headers.cookie)headers.set('cookie',req.headers.cookie);if(req.headers['content-type'])headers.set('content-type',req.headers['content-type']);const response=await worker.fetch(new Request(origin+req.url,{method:req.method,headers,...(body?{body}:{})}),{...loadEnv('development',process.cwd(),''),PAYMENT_SETTINGS_KEY:paymentKey,ADMIN_EMAIL:'local-owner',DB:adapter,LOCAL_PREVIEW:true,PDF_TEXT_READER:readPdf,SEND_GMAIL_MESSAGE:sendGmailMessage,VERIFY_GMAIL_CONNECTION:verifyGmailConnection});res.statusCode=response.status;res.setHeader('Content-Type','application/json');if(response.headers.get('set-cookie'))res.setHeader('Set-Cookie',response.headers.get('set-cookie'));res.end(await response.text())}catch{res.statusCode=500;res.end(JSON.stringify({error:'Local preview service error'}))}});
 server.httpServer?.once('close',()=>db.close());
 }}]});
