import {useEffect,useState} from 'react';
import {collection,doc,onSnapshot,setDoc,updateDoc,serverTimestamp} from 'firebase/firestore';
import {auth,db} from '../firebase';
import {catalog,receiptId} from '../utils/internGames';

const path=uid=>'intern_passports/'+uid+'/gameAttempts';
const directory='internGames';
const records=s=>Object.fromEntries(s.docs.map(d=>[d.id,{...d.data(),id:d.id,at:d.data().createdAt?.toMillis() || Date.now()}]));
const listeners=new Set();
const local={internGames:{}};
function demo(key){
  if(!local[key]) local[key]=Object.fromEntries([
    ['bp',75],['bp',95],['lipid',90],['xy',80],['wolf',70],['child',90,'pending'],['ab',null,'opened']
  ].map(([game,score,state='approved'],i)=>['demo'+i,{id:'demo'+i,game,score,pass:80,state,at:Date.UTC(2026,11,14+i),source:game==='bp'?'BP1':game==='xy'?'XY1':'report'}]));
  return local[key];
}
function useData(key,preview){
  const [snapshot,set]=useState({});
  const tag=String(preview)+key;
  useEffect(()=>{
    if(!key) return;
    if(preview){
      const refresh=()=>set({tag,data:{...demo(key)}});
      listeners.add(refresh);refresh();
      return ()=>listeners.delete(refresh);
    }
    return onSnapshot(collection(db,key),{includeMetadataChanges:true},s=>{if(!s.metadata.hasPendingWrites)set(s.metadata.fromCache?{tag,error:true}:{tag,data:records(s)});},()=>set({tag,error:true}));
  },[tag,key,preview]);
  return snapshot.tag===tag?snapshot:{};
}
export function useGames(uid,preview){
  const list=useData(directory,preview);
  const attempts=useData(uid?path(uid):null,preview);
  return {games:list.data?catalog(list.data):[],rows:Object.values(attempts.data||{}),error:list.error||attempts.error,ready:!!(list.data&&attempts.data)};
}
function fake(key,id,data){
  demo(key)[id]={...demo(key)[id],...data,id};
  listeners.forEach(fn=>fn());
}
export async function saveGame(game,preview){
  if(preview) return fake(directory,game.id,game);
  await setDoc(doc(db,directory,game.id),game);
}
export async function submitResult(uid,g,result,preview){
  const {identity,source,score}=result;
  const opened=source==='link';
  const id=opened?'open_'+g.id:await receiptId(uid,g.id,identity);
  const data={game:g.id,state:opened?'opened':'pending',score,pass:g.pass,source};
  if(preview){
    if(!opened && demo(path(uid))[id]) throw Error('此成績已送出，請查看歷次紀錄。');
    return fake(path(uid),id,{...data,at:Date.now()});
  }
  await setDoc(doc(db,path(uid),id),{...data,createdAt:serverTimestamp()});
}
export async function review(uid,id,state,preview){
  if(preview) return fake(path(uid),id,{state});
  await updateDoc(doc(db,path(uid),id),{state,reviewer:auth.currentUser.uid,reviewedAt:serverTimestamp()});
}
