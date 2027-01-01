const enc=new TextEncoder();
// Preserve the existing key derivation so saved payment credentials remain readable.
export async function settingsKey(env){const secret=env.PAYMENT_SETTINGS_KEY||env.ADMIN_PASSWORD;if(typeof secret!=='string'||secret.length<16)throw Error('Secure storage is not configured on the server.');const digest=await crypto.subtle.digest('SHA-256',enc.encode('pathway:payment-settings:v1:'+secret));return crypto.subtle.importKey('raw',digest,'AES-GCM',false,['encrypt','decrypt'])}
const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
const unhex=s=>new Uint8Array(s.match(/.{2}/g).map(v=>parseInt(v,16)));
export async function encryptSettings(env,value,purpose='payment-settings-v1'){const iv=crypto.getRandomValues(new Uint8Array(12));const result=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode(purpose)},await settingsKey(env),enc.encode(JSON.stringify(value)));return hex(iv)+':'+hex(new Uint8Array(result))}
export async function decryptSettings(env,value,purpose='payment-settings-v1'){const[iv,data]=value.split(':');return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:unhex(iv),additionalData:enc.encode(purpose)},await settingsKey(env),unhex(data))))}
