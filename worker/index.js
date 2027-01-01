import {emailApi} from './email.js';
import {paymentsApi} from './payments.js';
import {serviceEnquiriesApi} from './service-enquiries.js';
import {validServiceCatalogue} from '../shared/service-catalogue.js';
import {notificationsApi} from './notifications.js';
import {isScholarshipExpired} from '../shared/scholarship-deadline.js';
import {scholarshipExtract} from './scholarship-extract.js';
import {scholarshipImport} from './scholarship-import.js';
import {teamSession,teamApi} from './team.js';
import {feedbackApi} from './feedback.js';
import {bookingsApi} from './bookings.js';
import {callRequests} from './call-requests.js';
import {defaultDestinations} from '../shared/destinations.js';
import {dashboardApi} from './dashboard.js';
import {questionsApi} from './questions.js';
import {plansDashboard} from './plans-dashboard.js';
import {studyPlan} from './study-plan.js';
const json=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store'}});
export default {async fetch(request,env){
 const url=new URL(request.url);
 const headerOwner=!!env.ADMIN_EMAIL && request.headers.get('oai-authenticated-user-email')?.toLowerCase()===env.ADMIN_EMAIL.toLowerCase();
 const actor=await teamSession(request,env);const owner=headerOwner&&!actor;const allowed=owner||!!actor;if(actor)env={...env,TEAM_MEMBER_ID:actor.member_id,TEAM_ACCOUNT_ID:actor.id};
 if(env.LOCAL_PREVIEW&&url.pathname==='/api/logout'&&request.method==='POST')return Response.json({ok:true},{headers:{'Set-Cookie':'pathway_team=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'}});
 if(['/api/team','/api/team-login'].includes(url.pathname))return teamApi(request,env,owner);
 if(url.pathname==='/api/scholarship-extract')return scholarshipExtract(request,env,owner);
 if(url.pathname==='/api/scholarship-import')return scholarshipImport(request,owner);
 if(url.pathname==='/api/feedback')return feedbackApi(request,env,allowed);
 if(url.pathname==='/api/bookings')return bookingsApi(request,env,allowed);
 if(url.pathname==='/api/call-requests')return callRequests(request,env,allowed);
 if(url.pathname==='/api/email')return emailApi(request,env,owner);
 if(url.pathname.startsWith('/api/payments'))return paymentsApi(request,env,owner);
 if(url.pathname==='/api/service-enquiries')return serviceEnquiriesApi(request,env,allowed);
 if(url.pathname==='/api/notifications')return notificationsApi(request,env,allowed,owner);
 if(url.pathname==='/api/dashboard')return dashboardApi(request,env,allowed);
 if(['/api/questions','/api/faqs'].includes(url.pathname))return questionsApi(request,env,allowed);
 if(url.pathname==='/api/study-plans')return plansDashboard(request,env,allowed);
 if(url.pathname==='/api/study-plan'){if(env.ENABLE_PLAN_EMAILS!=='true')return json(request.method==='GET'?{emailEnabled:false}:{error:'Email sending is paused. Please save your plan in the dashboard.'},request.method==='GET'?200:410);return studyPlan(request,env);}
 if(url.pathname==='/api/session') return json({admin:allowed,role:owner?'owner':actor?'adviser':null,memberId:actor?.member_id,name:actor?.name,loginMethod:env.LOCAL_PREVIEW?'local':'password',configured:env.LOCAL_PREVIEW||typeof env.ADMIN_PASSWORD==='string'&&env.ADMIN_PASSWORD.length>=16});
 if(url.pathname==='/api/content'){
  if(request.method==='GET'){
   const row=await env.DB.prepare('SELECT content FROM site_content WHERE id = 1').first();
   const content=row?JSON.parse(row.content):null;if(content&&!allowed&&Array.isArray(content.scholarships))content.scholarships=content.scholarships.filter(s=>s.published&&!isScholarshipExpired(s));return json(content);
  }
  if(request.method==='PUT'){
   if(!owner)return json({error:'Sign in with the site owner account to edit content.'},403);
   if(request.headers.get('origin')!==url.origin)return json({error:'Invalid request origin.'},403);
   if(!request.headers.get('content-type')?.includes('application/json'))return json({error:'JSON required.'},415);
   const text=await request.text();if(text.length>4000000)return json({error:'Content is too large.'},413);
   let data;try{data=JSON.parse(text)}catch{return json({error:'Invalid JSON.'},400)}
   if(!data || typeof data!=='object'||Array.isArray(data))return json({error:'Invalid content.'},400);
   const fields=['brand','heroTitle','heroAccent','heroDescription','email','phone','address','whatsapp','instagram','tiktok'];
   const cleaned={};for(const key of fields){if(typeof data[key]!=='string'||data[key].length>3000)return json({error:'Invalid '+key},400);cleaned[key]=data[key]}
   for(const key of ['linkedin','messenger','snapchat']){const value=data[key]??'';if(typeof value!=='string'||value.length>2000)return json({error:'Invalid '+key},400);if(value){let parsed;try{parsed=new URL(value)}catch{return json({error:'Invalid social URL.'},400)}const hosts={linkedin:['linkedin.com','www.linkedin.com'],messenger:['m.me','facebook.com','www.facebook.com'],snapchat:['snapchat.com','www.snapchat.com']};if(parsed.protocol!=='https:'||!hosts[key].includes(parsed.hostname)||parsed.username||parsed.password)return json({error:'Use the official '+key+' HTTPS profile URL.'},400)}cleaned[key]=value;}
   if(cleaned.whatsapp&&!/^https:\/\/chat\.whatsapp\.com\/[a-zA-Z0-9_-]+(?:\?.*)?$/.test(cleaned.whatsapp))return json({error:'Use a valid WhatsApp group invitation URL.'},400);
   for(const key of ['instagram','tiktok'])if(cleaned[key]&&!/^https:\/\/(www\.)?(instagram\.com|tiktok\.com)\//.test(cleaned[key]))return json({error:'Use an official social profile URL.'},400);
   if(!Array.isArray(data.testimonials)||data.testimonials.length>20)return json({error:'Maximum 20 testimonials.'},400);
   if(data.testimonials.some(t=>!t||typeof t!=='object'||(t.image&& !/^https:\/\//i.test(t.image)&&!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(t.image))))return json({error:'Student photos must be an uploaded photo or HTTPS image URL.'},400);
   cleaned.testimonials=data.testimonials.map(t=>({name:String(t.name||'').slice(0,120),detail:String(t.detail||'').slice(0,200),quote:String(t.quote||'').slice(0,2000),image:String(t.image||'').slice(0,35000)})).filter(t=>t.name&&t.quote);
   if(data.consultations){
    const c=data.consultations,validSlots=slots=>Array.isArray(slots)&&slots.length<=250&&slots.every(s=>typeof s==='string'&&s.length<=40&&Number.isFinite(Date.parse(s)));
    if(typeof c.price!=='string'||c.price.length>80||(!c.members&&!validSlots(c.slots)))return json({error:'Check the consultation price and availability.'},400);
    cleaned.consultations={price:c.price};
    if(c.members!==undefined){
     if(!Array.isArray(c.members)||c.members.length>20||c.members.some(m=>!m||typeof m.id!=='string'||!m.id||m.id.length>100||typeof m.name!=='string'||!m.name.trim()||m.name.length>120||typeof m.role!=='string'||m.role.length>200||!validSlots(m.slots))||new Set(c.members.map(m=>m.id)).size!==c.members.length)return json({error:'Check team names and schedules (maximum 20 people and 250 slots each).'},400);
     cleaned.consultations.members=c.members.map(m=>({id:m.id,name:m.name.trim(),role:m.role,slots:[...new Set(m.slots.map(s=>new Date(s).toISOString()))].sort()}));
    }else cleaned.consultations.slots=[...new Set(c.slots.map(s=>new Date(s).toISOString()))].sort();
   }
   if(data.serviceCatalogue!==undefined){if(!validServiceCatalogue(data.serviceCatalogue))return json({error:'Check service titles, pricing, inclusions and availability (maximum 40 offers).'},400);cleaned.serviceCatalogue=data.serviceCatalogue;}
   if(data.scholarships!==undefined){const list=data.scholarships;if(!Array.isArray(list)||list.length>500||list.some(s=>!s||['id','title','provider','country','level','subject','funding','eligibility','deadline','url','checked'].some(k=>typeof s[k]!=='string'||s[k].length>(k==='url'?2000:1000))||!s.id||!s.title.trim()||!s.eligibility.trim()||!/^https:\/\//.test(s.url)||typeof s.published!=='boolean')||new Set(list.map(s=>s.id)).size!==list.length)return json({error:'Check scholarship details and official HTTPS URLs (maximum 500 listings).'},400);if(list.some(s=>['studyCountries','eligibleNationalities'].some(k=>s[k]!==undefined&&(typeof s[k]!=='string'||s[k].length>1000))))return json({error:'Check study countries and eligible nationalities.'},400);if(list.some(s=>s.extraction!==undefined&&(typeof s.extraction!=='string'||s.extraction.length>15000)))return json({error:'Invalid extraction evidence.'},400);cleaned.scholarships=list.map(s=>({...Object.fromEntries(['id','title','provider','country','level','subject','funding','eligibility','deadline','url','checked','published'].map(k=>[k,s[k]])),extraction:s.extraction||'',studyCountries:s.studyCountries||'',eligibleNationalities:s.eligibleNationalities||''}));}
   const destinations=data.destinations??defaultDestinations;
   if(!Array.isArray(destinations)||destinations.length>30)return json({error:'Maximum 30 destinations.'},400);
   if(destinations.some(d=>!d||['name','region','tag','text','image'].some(k=>typeof d[k]!=='string')||!d.name.trim()||!d.region.trim()||d.name.length>120||d.region.length>60||d.tag.length>200||d.text.length>3000||d.image.length>2000||!(/^(https:\/\/|\/images\/)/i.test(d.image))))return json({error:'Each destination needs a name, region, description, and HTTPS image URL.'},400);
   cleaned.destinations=destinations.map(({name,region,tag,text,image})=>({name:name.trim(),region:region.trim(),tag,text,image}));
   await env.DB.prepare('INSERT INTO site_content (id, content, updated_at) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET content = excluded.content, updated_at = excluded.updated_at').bind(JSON.stringify(cleaned),new Date().toISOString()).run();return json({ok:true});
  }return json({error:'Method not allowed'},405);
 }
 const path=url.pathname==='/admin'||url.pathname==='/'?'/index.html':url.pathname;
 const asset=ASSETS[path];if(!asset)return new Response('Not found',{status:404});
 const bytes=Uint8Array.from(atob(asset.data),c=>c.charCodeAt(0));return new Response(bytes,{headers:{'Content-Type':asset.type,'Cache-Control':path==='/index.html'?'no-cache':'public, max-age=3600'}});
}};
