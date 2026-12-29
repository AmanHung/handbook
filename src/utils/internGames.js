import { INTERN_DOMAINS } from '../data/internPassport.js';

export const topics = INTERN_DOMAINS.flatMap(d => [...d.items,...(d.supplements || [])].map(i => ({...i, area:d.shortTitle})));
export const games = [
  ['bp','降壓決鬥','高血壓用藥','PBjRY3B1k8iSforPWXH23F','intern_opd_04 intern_opd_08'],
  ['lipid','降血脂藥物對戰','降血脂用藥','GRieJA8fLgCuw5BMeUUjpq','intern_opd_04 intern_opd_08'],
  ['xy','星夜藥局的十瓶光','糖尿病用藥','NmPxgYh3AVRQ4dc9rBErim','intern_opd_04 intern_opd_08'],
  ['wolf','豐原醫院狼人殺','外用藥與共用台','Fxk7ZMijyWaozCtsxxVvAt','intern_opd_03 intern_opd_04'],
  ['child','兒科尋寶歷險境','兒科用藥','EXeyk9eaQqjKDwBuBej5RF','intern_opd_06 intern_ipd_07'],
  ['ab','血管細菌大作戰','抗生素選藥','Nf3AMPRmn4QLe1CkDCpoWS','intern_ipd_08 intern_ipd_extra_02'],
  ['his','住院藥局審核系統','模擬處方審核','UTSXMNgNPWEDkxXr5Thxnw','intern_ipd_04 intern_ipd_08'],
].map(([id,title,topic,key,items])=>({id,title,topic,url:'https://claude.ai/artifact/'+key,items:items.split(' '),active:true,pass:id==='his'?null:80}));
export const validUrl = url => /^https:\/\/claude\.ai\/artifact\/[A-Za-z0-9_-]{8,100}$/.test(url);
export function catalog(overrides){
  return Object.values({...Object.fromEntries(games.map(g=>[g.id,g])),...overrides}).filter(g=>validUrl(g.url));
}
export function stats(rows,id){
  const all=rows.filter(r=>r.game===id).sort((a,b)=>a.at-b.at);
  const attempts=all.filter(a=>a.state!=='opened');
  const verified=attempts.filter(a=>a.state==='approved');
  const pending=attempts.filter(a=>a.state==='pending').length;
  const best=verified.length?Math.max(...verified.map(a=>a.score)):null;
  const passed=verified.some(a=>a.score>=a.pass);
  const state=pending?'待覆核':passed?'已通過':attempts.at(-1)?.state==='returned'?'請重送':verified.length?'待加強':all.length?'已開啟':'未開始';
  return {attempts,verified,best,pending,passed,state};
}
const formats={BP1:'bp',XY1:'xy'};
export function parseReport(text,game){
  const code=text.match(/\b([A-Z]{2,8}\d+)\.([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)/);
  const printed=text.match(/(?:分數|成績|得分|總分)\s*[：:]\s*(\d{1,3})(?=\s*(?:分|[/／]100|$|[（(]))/m);
  const named=games.find(g=>text.includes(g.title)||(g.id==='xy'&&text.includes('星夜藥局環城大富翁')));
  if(named && named.id!==game) throw Error('成績單與所選遊戲不符。');
  if(code && formats[code[1]]){
    if(formats[code[1]]!==game) throw Error('成績碼屬於其他遊戲。');
    try {
      const a=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(code[2].replaceAll('-','+').replaceAll('_','/')), c=>c.charCodeAt(0))));
      const bp=game==='bp';
      if(!Array.isArray(a)|| (bp ? a.length!==7||!Array.isArray(a[5])||!Number.isFinite(a[6]) : a.length!==10||!Number.isFinite(Date.parse(a[3]))) || code[3].length<5 || code[3].length>8) throw Error();
      const n=a[bp?4:5], total=bp?20:10;
      if(!Number.isInteger(n)||n<0||n>total) throw Error();
      const score=n*(100/total);
      if(printed && +printed[1]!==score) throw Error();
      return {score,source:code[1],identity:code[1]+':'+JSON.stringify(bp?[a[0],a[6]]:[a[2],a[3],a[8]])};
    }catch{throw Error('成績碼不完整或分數不一致，請重新複製。')}
  }
  if(/\b(?:BP1|XY1)\./.test(text)) throw Error('請貼上完整成績碼。');
  if(printed && +printed[1]<=100) return {score:+printed[1],source:'report',identity:text.trim().replace(/\s/g,'')};
  throw Error('無法辨識，請貼上完整成績單，或改用手動登錄。');
}
export async function receiptId(student,game,identity){
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([student,game,identity])));
  return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
}
