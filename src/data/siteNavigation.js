import { BookOpen, Calendar, Search, Shield, User } from 'lucide-react';
export const getSiteNavigation = role => [
  { id: 'lookup', label: 'SOP 速查', icon: Search },
  { id: 'video', label: '教學資源', icon: BookOpen },
  { id: 'shift', label: '排班表', icon: Calendar },
  ...(['student', 'intern', 'teacher', 'admin'].includes(role) ? [{ id: 'passport', label: '學習護照', icon: User }] : []),
  ...(['teacher', 'admin'].includes(role) ? [{ id: 'admin', label: '後台管理', icon: Shield }] : []),
];

// 舊 AI 微課程與影音教學連結均保留，統一到教學資源入口。
export const getInitialSiteSection = section => ['ai', 'resources'].includes(section) ? 'video'
  : ['lookup', 'video', 'shift', 'passport', 'admin'].includes(section) ? section : 'lookup';
export const getTeachingResourceCategory = section => section === 'ai' ? 'ai' : 'video';
