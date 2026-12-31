import { Film, GraduationCap } from 'lucide-react';
import VideoGallery from './VideoGallery';
import AiMicroCourse from './AiMicroCourse';

const categories = [
  { id: 'video', title: '影音教學', description: '依藥事主題、系列或關鍵字找影片', icon: <Film className="w-6 h-6 shrink-0 mt-0.5" /> },
  { id: 'ai', title: 'AI 微課程', description: '依堂次閱讀簡報、觀看實作與複習影片', icon: <GraduationCap className="w-6 h-6 shrink-0 mt-0.5" /> },
];

export default function TeachingResources({ category, onCategoryChange }) {
  return <div className="space-y-4">
    <section aria-labelledby="teaching-resources-title" className="bg-white md:rounded-2xl px-4 py-5 md:p-6 shadow-sm">
      <h2 id="teaching-resources-title" className="text-2xl font-black text-slate-800">教學資源</h2>
      <p className="text-sm text-slate-500 mt-1 mb-4">選擇教材分類，開始學習。</p>
      <div role="group" aria-label="教材分類" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {categories.map(({id, title, description, icon}) => <button key={id} type="button" aria-pressed={category === id} onClick={() => onCategoryChange(id)} className={`rounded-xl border flex text-left items-start gap-3 p-4 transition-colors ${category === id ? 'bg-indigo-50 border-indigo-400 text-indigo-800 ring-1 ring-indigo-200' : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-slate-50'}`}>
          {icon}<span><span className="block font-bold">{title}</span><span className="block mt-1 text-xs text-slate-500 leading-relaxed">{description}</span></span>
        </button>)}
      </div>
    </section>
    {category === 'ai' ? <AiMicroCourse /> : <VideoGallery />}
  </div>;
}
