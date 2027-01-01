export const scholarshipSources=[
{id:'daad',name:'DAAD — study within Africa',url:'https://www.daad-kenya.org/en/in-country-in-region-programmes/',country:'Sub-Saharan Africa'},
{id:'kenya',name:'Kenya Ministry of Education',url:'https://education.go.ke/scholarships/',country:'Check programme destination'},
{id:'rwanda',name:'Rwanda Higher Education Council',url:'https://www.hec.gov.rw/updates/scholarships',country:'Check programme destination'},
{id:'eac',name:'East African Community',url:'https://www.eac.int/education/scholarships',country:'East Africa'},
{id:'commonwealth',name:'Commonwealth Scholarship Commission',url:'https://cscuk.fcdo.gov.uk/about-us/scholarships/',country:'United Kingdom'},
{id:'rhodes',name:'Rhodes Trust',url:'https://www.rhodeshouse.ox.ac.uk/scholarships/applications/',country:'United Kingdom'},
{id:'mastercard',name:'Mastercard Foundation',url:'https://mastercardfdn.org/en/what-we-do/our-programs/mastercard-foundation-scholars-program/where-to-apply',country:'Multiple destinations'},
{id:'erasmus',name:'Erasmus Mundus',url:'https://erasmus-plus.ec.europa.eu/opportunities/individuals/students/erasmus-mundus-joint-masters',country:'Europe (multiple destinations)'},
{id:'chevening',name:'Chevening',url:'https://www.chevening.org/scholarships/',country:'United Kingdom'}
];
const hosts=new Set(scholarshipSources.map(s=>new URL(s.url).hostname));hosts.add('www.education.go.ke');hosts.add('static.daad.de');
export function allowedScholarshipURL(value){try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&hosts.has(u.hostname)}catch{return false}}
