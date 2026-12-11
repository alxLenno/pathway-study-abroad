import {consultationMembers,suggestedSlots,consultationDefaults} from '../shared/consultations.js';
const json=(v,s=200)=>Response.json(v,{status:s,headers:{'Cache-Control':'no-store'}});
export async function bookingsApi(request,env,allowed){
 const url=new URL(request.url),admin=url.searchParams.get('admin')==='1';
 if(request.method==='GET'){
  if(admin&&!allowed)return json({error:'Sign in to manage bookings.'},401);
  const rows=await env.DB.prepare(admin?'SELECT id,member_id,member_name,slot,name,phone,price,status,created_at,meet_link FROM consultation_bookings ORDER BY created_at DESC LIMIT 250':"SELECT member_id,slot,status FROM consultation_bookings WHERE status IN ('pending','booked') AND slot >= ? ORDER BY slot").bind(...(admin?[]:[new Date(Date.now()-86400000).toISOString()])).all();return json({bookings:admin&&env.TEAM_MEMBER_ID?rows.results.filter(b=>b.member_id===env.TEAM_MEMBER_ID):rows.results});
 }
 if(!['POST','PATCH'].includes(request.method))return json({error:'Method not allowed.'},405);
 if(request.method==='PATCH'&&!allowed)return json({error:'Sign in to manage bookings.'},401);
 if(request.headers.get('origin')!==url.origin)return json({error:'Invalid request origin.'},403);
 if(!request.headers.get('content-type')?.includes('application/json'))return json({error:'JSON required.'},415);
 const raw=await request.text();if(raw.length>4000)return json({error:'Request too large.'},413);let d;try{d=JSON.parse(raw)}catch{return json({error:'Invalid request.'},400)}
 if(!d||!(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(d.id||'')))return json({error:'Invalid reference.'},400);
 if(request.method==='PATCH'){
  if(env.TEAM_MEMBER_ID){const booking=await env.DB.prepare('SELECT member_id FROM consultation_bookings WHERE id = ?').bind(d.id).first();if(!booking||booking.member_id!==env.TEAM_MEMBER_ID)return json({error:'You can manage only your own consultation bookings.'},403);}
  if(!['approve','cancel'].includes(d.action))return json({error:'Invalid action.'},400);
  if(d.action==='approve'&&(typeof d.meetLink!=='string'||!/^https:\/\/meet\.google\.com\/[a-z]{3}-[a-z]{4}-[a-z]{3}$/.test(d.meetLink)))return json({error:'Enter a valid Google Meet link, such as https://meet.google.com/abc-defg-hij.'},400);
  const r=d.action==='approve'?await env.DB.prepare("UPDATE consultation_bookings SET status = 'booked',meet_link = ? WHERE id = ? AND status = 'pending'").bind(d.meetLink||'',d.id).run():await env.DB.prepare("UPDATE consultation_bookings SET status = 'cancelled' WHERE id = ? AND status IN ('pending','booked')").bind(d.id).run();
  return r.meta?.changes?json({ok:true}):json({error:'This booking has already changed. Refresh and try again.'},409);
 }
 if(typeof d.name!=='string'||!d.name.trim()||d.name.length>120||typeof d.phone!=='string'||!/^\+?[\d ()-]{8,25}$/.test(d.phone)||d.consent!==true||typeof d.slot!=='string'||!Number.isFinite(Date.parse(d.slot)))return json({error:'Enter your name, WhatsApp number, and consent.'},400);
 const slot=new Date(d.slot).toISOString();
 const existing=await env.DB.prepare('SELECT id,member_id,slot FROM consultation_bookings WHERE id = ?').bind(d.id).first();if(existing)return existing.member_id===d.memberId&&existing.slot===slot?json({ok:true}):json({error:'Invalid booking reference.'},409);
 const row=await env.DB.prepare('SELECT content FROM site_content WHERE id = 1').first();const content=row?JSON.parse(row.content):{};const settings=content.consultations||{...consultationDefaults,slots:suggestedSlots()};const member=consultationMembers(settings).find(m=>m.id===d.memberId);
 if(!member||!member.slots.includes(slot)||Date.parse(slot)<=Date.now())return json({error:'This time is no longer available. Choose another slot.'},409);
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode((env.ADMIN_PASSWORD||env.ADMIN_EMAIL||'local')+(request.headers.get('cf-connecting-ip')||'unknown')));const ip=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
 const now=Date.now();const count=await env.DB.prepare('SELECT COUNT(*) AS total FROM consultation_bookings WHERE ip_hash = ? AND created_at > ?').bind(ip,now-3600000).first();if(Number(count.total)>=5)return json({error:'Too many bookings. Contact the team for help.'},429);
 const r=await env.DB.prepare("INSERT INTO consultation_bookings(id,member_id,member_name,slot,name,phone,price,created_at,ip_hash) VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT DO NOTHING").bind(d.id,member.id,member.name,slot,d.name.trim(),d.phone.trim(),settings.price,now,ip).run();return r.meta?.changes?json({ok:true},201):json({error:'Someone just booked this time. Choose another slot.'},409);
}
