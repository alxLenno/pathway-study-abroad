import {defaultDestinations} from '../shared/destinations.js';
import test from 'node:test';import assert from 'node:assert/strict';import worker from '../worker/index.js';
const valid={brand:'Pathway',heroTitle:'Hello',heroAccent:'World',heroDescription:'Welcome',address:'Bima Towers',email:'',phone:'',whatsapp:'',instagram:'',tiktok:'',linkedin:'',messenger:'',snapchat:'',testimonials:[],destinations:defaultDestinations};
let stored=null;const env={ADMIN_EMAIL:'owner@example.com',DB:{prepare(){return{first:async()=>stored?{content:stored}:null,bind(value){return{run:async()=>{stored=value}}}}}}};
const request=(data,email='owner@example.com',origin='https://site.test')=>new Request('https://site.test/api/content',{method:'PUT',headers:{'content-type':'application/json','origin':origin,'oai-authenticated-user-email':email},body:JSON.stringify(data)});
test('anonymous and other users cannot publish',async()=>{for(const email of['','viewer@example.com'])assert.equal((await worker.fetch(request(valid,email),env)).status,403)});
test('cross-origin writes are blocked',async()=>assert.equal((await worker.fetch(request(valid,undefined,'https://other.test'),env)).status,403));
test('owner changes persist and are publicly readable',async()=>{assert.equal((await worker.fetch(request(valid),env)).status,200);const r=await worker.fetch(new Request('https://site.test/api/content'),env);assert.deepEqual(await r.json(),valid)});
test('invalid group links and oversized testimonial lists are rejected',async()=>{assert.equal((await worker.fetch(request({...valid,whatsapp:'javascript:alert(1)'}),env)).status,400);assert.equal((await worker.fetch(request({...valid,testimonials:Array(21).fill({})}),env)).status,400)});

test('destination edits persist and empty lists can be published',async()=>{
 const destinations=[{name:'Japan',region:'Asia',tag:'Explore new ideas',text:'Study in Japan.',image:'https://example.com/japan.jpg'}];
 assert.equal((await worker.fetch(request({...valid,destinations}),env)).status,200);
 assert.deepEqual(JSON.parse(stored).destinations,destinations);
 assert.equal((await worker.fetch(request({...valid,destinations:[]}),env)).status,200);
 assert.deepEqual(JSON.parse(stored).destinations,[]);
});
test('invalid destination images and incomplete records are rejected',async()=>{
 for(const destinations of [[{...defaultDestinations[0],image:'javascript:alert(1)'}],[{...defaultDestinations[0],name:''}],Array(31).fill(defaultDestinations[0])])assert.equal((await worker.fetch(request({...valid,destinations}),env)).status,400);
});

test('consultation settings persist and invalid slots are rejected',async()=>{
 const consultations={price:'KES 2,500',slots:['2027-01-05T07:00:00.000Z']};
 assert.equal((await worker.fetch(request({...valid,consultations}),env)).status,200);
 assert.deepEqual(JSON.parse(stored).consultations,consultations);
 assert.equal((await worker.fetch(request({...valid,consultations:{price:'KES 2,500',slots:['bad date']}}),env)).status,400);
});

test('individual team schedules persist independently',async()=>{
 const consultations={price:'KES 2,500',members:[{id:'a',name:'Adviser A',role:'Admissions',slots:['2027-01-05T07:00:00.000Z']},{id:'b',name:'Adviser B',role:'Funding',slots:['2027-01-06T11:00:00.000Z']}]};
 assert.equal((await worker.fetch(request({...valid,consultations}),env)).status,200);
 assert.deepEqual(JSON.parse(stored).consultations,consultations);
});
test('invalid team schedules and duplicate member IDs cannot be published',async()=>{
 const member={id:'a',name:'Adviser',role:'Admissions',slots:[]};
 for(const members of [[member,member],[{...member,name:''}],[{...member,slots:['invalid']}],Array.from({length:21},(_,i)=>({...member,id:String(i)}))])assert.equal((await worker.fetch(request({...valid,consultations:{price:'KES 2,500',members}}),env)).status,400);
});

test('additional social links accept official profiles and reject impersonating domains',async()=>{
 assert.equal((await worker.fetch(request({...valid,linkedin:'https://www.linkedin.com/company/pathway',messenger:'https://m.me/pathway',snapchat:'https://www.snapchat.com/add/pathway'}),env)).status,200);
 assert.equal((await worker.fetch(request({...valid,linkedin:'https://linkedin.com.attacker.test/pathway'}),env)).status,400);
});
