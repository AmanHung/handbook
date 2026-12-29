import {createContext,useContext,useEffect,useRef,useState} from 'react';
import {HeartPulse,Orbit,MoonStar,PawPrint,Map,Microscope,ClipboardList,Gamepad2,ExternalLink,ArrowUpFromLine,History,Settings2,X,Check,Plus} from 'lucide-react';
import {useGames,saveGame,submitResult,review} from '../services/gameStore';
import {topics,stats,parseReport,validUrl} from '../utils/internGames';
import './InternGames.css';

const icons={bp:HeartPulse,lipid:Orbit,xy:MoonStar,wolf:PawPrint,child:Map,ab:Microscope,his:ClipboardList};
const labels={approved:'已覆核',returned:'已退回',pending:'待覆核',opened:'已開啟',manual:'手動登錄',report:'成績單'};
const Context=createContext(null);
export function GameProvider({children,student,preview,isSelf,isTeacher,navigate}){
  const data=useGames(student?.id,preview);
  return <Context.Provider value={{...data,uid:student?.id,preview,isSelf,isTeacher,navigate}}>{children}</Context.Provider>;
}
export function GameLinks({itemId}){
  const ctx=useContext(Context);
  if(!ctx)return null;
  const count=ctx.games.filter(g=>g.active&&g.items.includes(itemId)).length;
  return count?<button type="button" className="ig-link" onClick={()=>ctx.navigate(itemId)}><Gamepad2 size={16}/>互動練習（{count}）</button>:null;
}
function Modal({title,close,children}){
  const ref=useRef();
  useEffect(()=>{const d=ref.current;d.showModal();return ()=>d.close();},[]);
  return <dialog className="ig-modal" ref={ref} aria-label={title} onCancel={close}><header><strong>{title}</strong><button aria-label="關閉" onClick={close}><X size={19}/></button></header>{children}</dialog>;
}
function sample(g){
  if(!['bp','xy'].includes(g.id))return '成績：90 分';
  const bp=g.id==='bp';
  const now=Date.now();
  const data=bp?['demo','Student','Test',now-60000,18,[1,3],now]:['Student','Test','2026-12-01T09:00','2026-12-01T09:10','A',9,10,0,String(now),'demo'];
  return (bp?'BP1.':'XY1.')+btoa(JSON.stringify(data)).replace(/=+$/,'')+'.DEMO123';
}
function ImportForm({g,send,busy,preview}){
  const [manual,setManual]=useState(false);
  const [input,set]=useState('');
  const [result,show]=useState(null);
  const [error,warn]=useState('');
  function change(value,mode){
    set(value);warn('');show(null);
    if(!value.trim())return;
    try{
      if(mode){
        if(!/^\d{1,3}$/.test(value)||+value>100)throw Error('請填寫 0 至 100 的整數。');
        show({source:'manual',score:+value,identity:crypto.randomUUID()});
      }else show(parseReport(value,g.id));
    }catch(e){warn(e.message);}
  }
  return <><div className="ig-filter">{['貼上成績','手動登錄'].map((t,i)=><button key={t} aria-pressed={manual===!!i} onClick={()=>{setManual(!!i);change('',!!i);}}>{t}</button>)}</div>
    {manual?<label>本次分數<input type="number" min="0" max="100" value={input} onChange={e=>change(e.target.value,true)}/></label>:<label>成績碼或成績單<textarea rows="4" maxLength={16000} placeholder="貼上 BP1、XY1 成績碼，或含「成績：90 分」的文字" value={input} onChange={e=>change(e.target.value,false)}/></label>}
    {!manual&&preview&&<button className="ig-text" onClick={()=>change(sample(g),false)}>填入範例成績</button>}
    {error&&<p role="alert">{error}</p>}
    {result&&<div className="ig-result"><b>{result.score} 分</b>　{labels[result.source]||result.source} ・ 待教師覆核</div>}
    <p>請確認為本人本次成績。僅在此裝置解析，不保存原文。成績碼尚未驗證真偽，覆核前不計入通過數。</p>
    <button className="ig-main" disabled={!result||busy} onClick={()=>send(result)}><ArrowUpFromLine size={16}/>送交覆核</button></>;
}
function Editor({game,save,busy}){
  const [g,set]=useState(game);
  const field=(name,title)=><label>{title}<input required maxLength={name==='url'?150:48} value={g[name]} onChange={e=>set({...g,[name]:e.target.value})}/></label>;
  return <form onSubmit={e=>{e.preventDefault();save(g);}}>{field('title','遊戲名稱')}{field('topic','練習主題')}{field('url','Claude 遊戲網址')}
    <label>及格分數（留空為不計分模擬）<input type="number" min="0" max="100" value={g.pass??''} onChange={e=>set({...g,pass:e.target.value===''?null:+e.target.value})}/></label>
    <label>對應訓練項目<select value="" onChange={e=>{if(e.target.value)set({...g,items:[...new Set([...g.items,e.target.value])]});}}><option value="">選擇項目，可逐一加入</option>{topics.map(t=><option key={t.id} value={t.id}>{t.area}・{t.title}</option>)}</select></label>
    {g.items.map(id=><button type="button" key={id} onClick={()=>set({...g,items:g.items.filter(i=>i!==id)})}>{topics.find(t=>t.id===id)?.title||id} ×</button>)}
    <label><input type="checkbox" checked={g.active} onChange={()=>set({...g,active:!g.active})}/> 上架至護照</label>
    <button disabled={busy} className="ig-main">儲存設定</button></form>;
}
export default function InternGames({target}){
  const {games,rows,ready,error,uid,preview,isTeacher,isSelf}=useContext(Context);
  const [filter,select]=useState(target||'全部');
  const [modal,open]=useState(null);
  const [busy,lock]=useState(false);
  const [notice,tell]=useState('');
  const [problem,warn]=useState('');
  const [manage,toggle]=useState(false);
  function dialog(type,g){warn('');open({type,g});}
  async function perform(fn,message,close=true){
    lock(true);warn('');tell('');
    try{await fn();tell(message);if(close)open(null);}
    catch(e){warn(e.code?'儲存失敗，請確認權限、連線或是否重複送出。':e.message);}
    finally{lock(false);}
  }
  if(error)return <p role="alert">互動學習資料讀取失敗，請確認權限並重新整理。</p>;
  if(!ready)return <p>正在讀取互動學習紀錄…</p>;
  const active=games.filter(g=>g.active);
  const graded=active.filter(g=>g.pass!==null);
  const count=graded.filter(g=>stats(rows,g.id).passed).length;
  const pending=rows.filter(r=>r.state==='pending');
  const areas=topics.filter(t=>active.some(a=>a.items.includes(t.id))).map(t=>t.area);
  const filters=['全部',...new Set(areas),'待覆核','待加強','歷次紀錄'];
  const item=topics.find(t=>t.id===filter);
  const shown=games.filter(g=>{
    if(manage)return true;
    const s=stats(rows,g.id);
    if(filter==='待覆核')return s.pending;
    if(filter==='待加強')return s.state==='待加強'||s.state==='請重送';
    if(filter==='歷次紀錄')return s.attempts.length;
    return g.active&&(filter==='全部'||filter===s.state||g.items.some(i=>item?i===filter:topics.find(t=>t.id===i)?.area===filter));
  });
  const g=modal?.g;
  return <section className="ig">
    <div className="ig-top"><div><h2>互動學習</h2><p>{isTeacher?'依教師端成績核對每次練習，核准後才列入通過數。':'挑選輪訓主題，完成挑戰後回到這裡登錄成績。'}</p></div>
    {isTeacher&&<button onClick={()=>{toggle(!manage);select('全部');}}><Settings2 size={16}/>{manage?'返回學習紀錄':'管理遊戲'}</button>}</div>
    <div className="ig-band"><div><span>已通過</span><b>{count} <small>／ {graded.length} 款</small></b></div><div className="ig-track"><i style={{width:(100*count/(graded.length||1))+'%'}}/></div><div><span>待覆核</span><b>{pending.length} <small>筆</small></b></div><div><span>待加強</span><b>{graded.filter(a=>['待加強','請重送'].includes(stats(rows,a.id).state)).length} <small>款</small></b></div></div>
    <div className="ig-filter">{manage?<button onClick={()=>dialog('edit',{id:crypto.randomUUID(),active:true,items:[],pass:80,title:'',topic:'',url:''})}><Plus size={15}/>新增遊戲</button>:[...filters,...(item?[item.id]:[])].map(f=><button key={f} aria-pressed={filter===f} onClick={()=>select(f)}>{f===item?.id?item.title:f}</button>)}</div>
    {notice&&<p role="status">{notice}</p>}{problem&&!modal&&<p role="alert">{problem}</p>}
    {!shown.length&&<p>目前沒有符合條件的練習。</p>}
    <div className="ig-grid">{shown.map(a=>{
      const s=stats(rows,a.id),Icon=icons[a.id]||Gamepad2;
      const state=!a.active?'已下架':s.state;
      return <article key={a.id} className={'ig-'+a.id}>
        <div className="ig-row"><div className="ig-icon"><Icon size={24}/></div><span data-state={state}>{state}</span></div>
        <h3>{a.title}</h3><p>{a.topic}　·　{a.pass===null?'情境模擬':a.pass+' 分及格'}</p>
        <div className="ig-row ig-score">{a.pass!==null||s.attempts.length?<><span>{s.best===null?'尚無核定成績':<>最高 <b>{s.best}</b> 分</>}</span><button onClick={()=>dialog('history',a)}><History size={15}/>{isTeacher&&s.pending?'覆核成績':'紀錄'}（{s.attempts.length}）</button></>:<span>自主練習，不計分</span>}</div>
        <div className="ig-actions">{manage?<button onClick={()=>dialog('edit',a)}>編輯與上下架</button>:<>
        {a.active&&<a className="ig-main" target="_blank" rel="noopener noreferrer" href={a.url} onClick={()=>{if(isSelf)perform(()=>submitResult(uid,a,{source:'link',score:null},preview),'已開啟練習，尚未登錄成績。');}}>{isTeacher?'查看遊戲':a.pass===null?'開始模擬':s.attempts.length?'再次挑戰':'開始挑戰'}<ExternalLink size={14}/></a>}
        {isSelf&&a.active&&a.pass!==null&&<button onClick={()=>dialog('import',a)}>登錄成績</button>}
        {isTeacher&&s.pending>0&&<button onClick={()=>dialog('history',a)}>待覆核 {s.pending}</button>}</>}</div>
      </article>;
    })}</div>
    <p className="ig-foot">遊戲會另開 Claude 頁面。請依教師指定方式填寫代號，勿輸入病人資料。練習成績不列入結訓總分。</p>
    {modal&&<Modal close={()=>{if(!busy){open(null);warn('');}}} title={g.title||'新增遊戲'}>
      {problem&&<p role="alert">{problem}</p>}
      {modal.type==='import'&&<ImportForm g={g} preview={preview} busy={busy} send={r=>perform(()=>submitResult(uid,g,r,preview),'成績已送交教師覆核。')}/>}
      {modal.type==='edit'&&<Editor game={g} busy={busy} save={a=>perform(()=>{
        if(!validUrl(a.url)||!a.items.length||!a.title.trim()||!a.topic.trim())throw Error('請填妥名稱、主題、Claude 作品網址，並指定訓練項目。');
        return saveGame(a,preview);
      },'遊戲設定已儲存。')}/>}
      {modal.type==='history'&&<><p>依送交順序排列，最高分只採已覆核紀錄。</p>
        {!stats(rows,g.id).attempts.length&&<p>尚未登錄成績。</p>}
        {stats(rows,g.id).attempts.map((r,i)=><div className="ig-record" key={r.id}>
          <div className="ig-row"><strong>{i===0?'首次送交':'第 '+(i+1)+' 次'}　{r.score} 分</strong><span>{labels[r.state]}</span></div>
          <p>{new Date(r.at).toLocaleString('zh-TW')} · {labels[r.source]||r.source} · 門檻 {r.pass} 分</p>
          {r.state==='pending'&&isTeacher&&<><p>請先核對遊戲教師端的學生與分數。若退回，學生可改用手動登錄重送。</p><div className="ig-actions"><button disabled={busy} onClick={()=>perform(()=>review(uid,r.id,'returned',preview),'已退回，請學生重新登錄。',false)}>退回重送</button><button className="ig-main" disabled={busy} onClick={()=>perform(()=>review(uid,r.id,'approved',preview),'已核准成績。',false)}><Check size={15}/>確認通過覆核</button></div></>}
        </div>)}</>}
    </Modal>}
  </section>;
}

export function GameSummary({students,preview,onOpen}){
  const [expanded,set]=useState(false);
  return <div className="ig"><button onClick={()=>set(!expanded)}><Gamepad2 size={17}/>互動學習成績總覽 {expanded?'－':'＋'}</button>
    {expanded&&students.map(student=><SummaryRow key={student.id} student={student} preview={preview} onOpen={onOpen}/>)}</div>;
}
function SummaryRow({student,preview,onOpen}){
  const {games,rows,ready,error}=useGames(student.id,preview);
  return <div className="ig-record"><button onClick={()=>onOpen(student.id)}>{student.displayName} ・ 開啟覆核</button>
    <p>{error?'無法讀取':!ready?'載入中…':games.filter(g=>g.active&&g.pass!==null||stats(rows,g.id).pending).map(g=>{
      const s=stats(rows,g.id);return g.title+' '+s.state+(s.best===null?'':' '+s.best+' 分');
    }).join('　｜　')}</p></div>;
}
