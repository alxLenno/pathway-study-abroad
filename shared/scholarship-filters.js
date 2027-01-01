const values=text=>String(text||'').split(/[,;|]/).map(v=>v.trim()).filter(Boolean);
export function studyCountries(item){return values(item.studyCountries||item.country)}
export function eligibleNationalities(item){return values(item.eligibleNationalities)}
export function matchesScholarship(item,{country='all',nationality='all',level='all',query=''}={}){return(country==='all'||studyCountries(item).some(v=>v.toLowerCase()===country.toLowerCase()))&&(nationality==='all'||eligibleNationalities(item).some(v=>['worldwide','all nationalities',nationality.toLowerCase()].includes(v.toLowerCase())))&&(level==='all'||item.level===level)&&[item.title,item.provider,item.eligibility,item.subject,item.country,item.level].join(' ').toLowerCase().includes(query.trim().toLowerCase())}
