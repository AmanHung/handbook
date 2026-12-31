import { BookOpen, FileText, Download, PlayCircle, GraduationCap } from 'lucide-react';

const base = `${import.meta.env.BASE_URL}ai-course/lesson-01/`;
const videos = [
  { title: 'NotebookLM 知識助手實測', detail: '1 分 26 秒｜從文獻資料到有來源依據的答案', file: 'notebooklm.mp4' },
  { title: '今日重點複習', detail: '1 分 02 秒｜GenAI、AI Assistant、AI Agent 的差別', file: 'review.mp4' },
];

export default function AiMicroCourse() {
  return <section className="space-y-5 px-4 py-5 md:p-6 bg-white md:rounded-2xl shadow-sm" aria-labelledby="ai-course-title">
    <header className="rounded-2xl bg-gradient-to-br from-indigo-900 to-indigo-700 px-6 py-7 text-white">
      <div className="flex items-center gap-2 text-indigo-200 text-sm font-bold"><GraduationCap className="w-5 h-5" /> 藥劑科 AI 微課程</div>
      <h2 id="ai-course-title" className="mt-3 text-2xl md:text-3xl font-black">從認識 AI 到善用 AI</h2>
      <p className="mt-2 text-indigo-100 text-sm leading-relaxed">用藥師日常的真實情境，逐步理解 AI，累積工作上的應用能力。</p>
    </header>
    <article className="rounded-2xl border border-slate-200 p-5 md:p-6 space-y-5">
      <div className="flex flex-wrap items-center gap-2 text-xs font-bold"><span className="rounded-full bg-indigo-100 text-indigo-800 px-3 py-1">第 01 堂</span><span className="text-slate-500">2026/12/31 · 已授課</span></div>
      <div><h3 className="text-xl md:text-2xl font-black text-slate-800">AI 到底是什麼？</h3><p className="text-slate-600 mt-2 leading-relaxed">從生成式 AI（GenAI）到 AI 助手（AI Assistant）與 AI Agent，認識三種角色的差異與藥事應用。</p></div>
      <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3"><FileText className="w-9 h-9 text-indigo-600 shrink-0" /><div><h4 className="font-bold text-slate-800">授課簡報最終版</h4><p className="text-sm text-slate-500">PDF · 24 頁</p></div></div>
        <div className="flex flex-wrap gap-2"><a className="inline-flex items-center gap-2 font-bold text-sm rounded-lg bg-indigo-600 text-white px-4 py-3 hover:bg-indigo-700" href={`${base}slides.pdf`} target="_blank" rel="noopener noreferrer"><BookOpen className="w-4 h-4" /> 閱讀簡報</a><a className="inline-flex items-center gap-2 font-bold text-sm rounded-lg bg-white text-indigo-700 border border-indigo-200 px-4 py-3 hover:bg-indigo-50" href={`${base}slides.pdf`} download="藥劑科AI微課程_01.pdf"><Download className="w-4 h-4" /> 下載 PDF</a></div>
      </div>
      <div><h4 className="flex items-center gap-2 font-bold text-slate-800 mb-3"><PlayCircle className="w-5 h-5 text-indigo-600" /> 課程影片</h4>
        <div className="grid gap-4 md:grid-cols-2">{videos.map(video => <div key={video.file} className="rounded-xl overflow-hidden border border-slate-200 bg-white"><video controls playsInline preload="none" aria-label={video.title} className="w-full aspect-video bg-slate-900" src={`${base}${video.file}`}/><div className="p-4"><h5 className="font-bold text-slate-800">{video.title}</h5><p className="text-sm text-slate-500 mt-1">{video.detail}</p><a href={`${base}${video.file}`} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-bold text-indigo-700 hover:underline">另開視窗播放</a></div></div>)}</div>
      </div>
      <p className="text-sm text-slate-500 border-t border-slate-100 pt-4">課程將持續新增；醫療與藥事決策仍須由專業人員查核。</p>
    </article>
  </section>;
}
