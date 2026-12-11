import {consultationMembers} from '../shared/consultations.js';
const json=(v,s=200)=>Response.json(v,{status:s,headers:{'Cache-Control':'no-store'}});
export async function callRequests(request,env,allowed){
 const url=new URL(request.url);
 if(request.method==='GET'){
  if(!allowed)return json({error:'Sign in to view call requests.'},401);
  const offset=Math.max(0,parseInt(url.searchParams.get('offset')||'0',10)||0);
  const rows=await env.DB.prepare("SELECT id,name,phone,message,status,claimed_by,claimed_name,created_at,claimed_at FROM call_requests ORDER BY CASE status WHEN 'waiting' THEN 0 WHEN 'claimed' THEN 1 ELSE 2 END,created_at DESC LIMIT 50 OFFSET ?").bind(offset).all();
  const count=await env.DB.prepare('SELECT COUNT(*) AS total FROM call_requests').first();
  return json({requests:rows.results,total:Number(count.total)});
 }
 if(!['POST','PATCH'].includes(request.method))return json({error:'Method not allowed.'},405);
 if(request.method==='PATCH'&&!allowed)return json({error:'Sign in to claim requests.'},401);
 if(request.headers.get('origin')!==url.origin)return json({error:'Invalid request origin.'},403);
 if(!request.headers.get('content-type')?.includes('application/json'))return json({error:'JSON required.'},415);
 const raw=await request.text();if(raw.length>6000)return json({error:'Request too large.'},413);
 let data;try{data=JSON.parse(raw)}catch{return json({error:'Invalid request.'},400)}
 if(!data||!(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(data.id||'')))return json({error:'Invalid reference.'},400);
 if(request.method==='PATCH'){
  if(data.action==='claim'){
   if(env.TEAM_MEMBER_ID&&env.TEAM_MEMBER_ID!==data.memberId)return json({error:'Claim using your signed-in profile.'},403);
   const row=await env.DB.prepare('SELECT content FROM site_content WHERE id = 1').first();
   const content=row?JSON.parse(row.content):{};
   const member=consultationMembers(content.consultations||{}).find(m=>m.id===data.memberId);
   if(!member)return json({error:'Choose a current team member.'},400);
   const result=await env.DB.prepare("UPDATE call_requests SET status = 'claimed',claimed_by = ?,claimed_name = ?,claimed_at = ? WHERE id = ? AND status = 'waiting'").bind(member.id,member.name,Date.now(),data.id).run();
   return result.meta?.changes?json({ok:true}):json({error:'This request has already been claimed. Refresh the queue.'},409);
  }
  if(data.action==='close'){if(env.TEAM_MEMBER_ID&&env.TEAM_MEMBER_ID!==data.memberId)return json({error:'Use your signed-in profile.'},403);
   const result=await env.DB.prepare("UPDATE call_requests SET status = 'closed' WHERE id = ? AND status = 'claimed' AND claimed_by = ?").bind(data.id,data.memberId).run();return result.meta?.changes?json({ok:true}):json({error:'Select the adviser who claimed this request.'},409);
  }
  return json({error:'Invalid action.'},400);
 }
 if(typeof data.name!=='string'||!data.name.trim()||data.name.length>120||typeof data.phone!=='string'||!/^\+?[\d ()-]{8,25}$/.test(data.phone)||typeof data.message!=='string'||data.message.length>1500||data.consent!==true)return json({error:'Enter your name, WhatsApp number, and consent.'},400);
 if(await env.DB.prepare('SELECT id FROM call_requests WHERE id = ?').bind(data.id).first())return json({ok:true});
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode((env.ADMIN_PASSWORD||env.ADMIN_EMAIL||'local')+(request.headers.get('cf-connecting-ip')||'unknown')));const ip=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
 const now=Date.now();const result=await env.DB.prepare("INSERT INTO call_requests(id,name,phone,message,created_at,ip_hash) SELECT ?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM call_requests WHERE ip_hash = ? AND created_at > ?) < 5 AND (SELECT COUNT(*) FROM call_requests WHERE phone = ? AND created_at > ?) < 3 ON CONFLICT(id) DO NOTHING").bind(data.id,data.name.trim(),data.phone.trim(),data.message.trim(),now,ip,ip,now-3600000,data.phone.trim(),now-86400000).run();
 return result.meta?.changes?json({ok:true},201):json({error:'Too many requests. Please try again later.'},429);
}
