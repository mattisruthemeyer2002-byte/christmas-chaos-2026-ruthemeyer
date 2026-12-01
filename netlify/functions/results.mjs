import {getStore} from '@netlify/blobs';
const names=['Laura','Hannah','Lotta','Mama','Lennart','Mattis'];
export default async (req)=>{
 const out=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
 try{
 const store=getStore({name:'christmas-chaos-2026',consistency:'strong'});
 if(req.method==='GET'){
 const {blobs}=await store.list(); const records={};
 await Promise.all(blobs.map(async ({key})=>{const r=await store.get(key,{type:'json'});if(r&&names.includes(r.n)){(records[r.d]??={})[r.n]=r.p}}));return out(records);
 }
 if(req.method!=='POST')return out({error:'Methode nicht erlaubt'},405);
 const {d,n,p}=await req.json();const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Berlin',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date());const v=k=>+parts.find(x=>x.type===k).value;const max=v('year')>2026?24:v('year')<2026||v('month')<12?0:Math.min(24,v('day'));
 if(!Number.isInteger(d)||d<1||d>max||!names.includes(n)||!Number.isInteger(p)||p<0||p>160)return out({error:'Ungültiges Ergebnis'},400);
 const key=`${d}-${n}`;const result=await store.setJSON(key,{d,n,p},{onlyIfNew:true});const saved=await store.get(key,{type:'json'});if(!saved)return out({error:'Speichern fehlgeschlagen'},503);return out(saved);
 }catch(e){return out({error:'Server nicht erreichbar'},503)}
};
