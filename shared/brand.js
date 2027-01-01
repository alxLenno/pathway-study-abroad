export const brandName='GG Consult';
export const brandTagline='Study Abroad – Admissions Coaching';
export const brandColours={blue:'#2a8fe6',sky:'#1c99ec',navy:'#0b2e50',action:'#1566ae',wash:'#f3f8fd'};
export function currentBrand(value){return !value||/^pathway\.?$/i.test(value.trim())?brandName:value}
