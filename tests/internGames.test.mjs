import test from 'node:test';
import assert from 'node:assert/strict';
import {games,topics,stats,parseReport,validUrl,receiptId} from '../src/utils/internGames.js';
const code=(prefix,arr)=>prefix+'.'+Buffer.from(JSON.stringify(arr)).toString('base64url')+'.DEMO123';
test('catalog maps to training items and allows only Claude artifacts',()=>{
 assert.equal(games.length,7);
 for(const g of games){assert.ok(validUrl(g.url));assert.ok(g.items.every(i=>topics.some(t=>t.id===i)));}
 assert.ok(!validUrl('https://claude.ai.example.org/artifact/abcdefgh'));
});
test('format, mismatch and deduplication',async()=>{
 const bp=code('BP1',['demo','測試','模擬',1,17,[2],2]);
 const xy=code('XY1',['測試','模擬','2026-12-01T09:10','2026-12-01T09:20','A',9,10,0,'demo','demo']);
 assert.equal(parseReport(bp,'bp').score,85);
 assert.equal(parseReport(xy,'xy').score,90);
 assert.equal(parseReport('成績：90 分（及格）','ab').score,90);
 assert.throws(()=>parseReport('成績：91 分 '+xy,'xy'));
 assert.throws(()=>parseReport(bp,'xy'));
 assert.throws(()=>parseReport('BP1.broken','bp'));
 assert.throws(()=>parseReport('成績：101 分','bp'));
 const id=s=>receiptId('demo','bp',parseReport(s,'bp').identity);
 assert.equal(await id(bp),await id('成績：85 分 '+bp));
});
test('pending scores never override verified score',()=>{
 const s=stats(['opened','approved','pending','returned'].map((state,i)=>({game:'bp',state,score:60+i*10,pass:80,at:i})),'bp');
 assert.equal(s.best,70);assert.equal(s.passed,false);assert.equal(s.pending,1);assert.equal(s.attempts.length,3);
});
