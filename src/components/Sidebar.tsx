import React from 'react';
import { MessageSquare, BookOpen, PenTool, GraduationCap } from 'lucide-react';
import { View } from '../types';
import { cn } from '../lib/utils';

interface SidebarProps {
  currentView: View;
  onViewChange: (view: View) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onViewChange }) => {
  const navItems = [
    { id: 'doubts' as View, label: 'Ask Doubts', icon: MessageSquare },
    { id: 'notes' as View, label: 'Study Notes', icon: BookOpen },
    { id: 'quiz' as View, label: 'Practice Quiz', icon: PenTool },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col h-screen sticky top-0">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
          <GraduationCap size={24} />
        </div>
        <h1 className="font-display font-bold text-xl text-slate-900">StudyMate</h1>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id)}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm font-medium",
              currentView === item.id
                ? "bg-indigo-50 text-indigo-700"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            )}
          >
            <item.icon size={20} className={cn(
              currentView === item.id ? "text-indigo-600" : "text-slate-400"
            )} />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-100">
        <div className="bg-slate-50 rounded-2xl p-4">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Learning Tip</p>
          <p className="text-xs text-slate-600 leading-relaxed">
            Try explaining what you learned to someone else to reinforce your memory!
          </p>
        </div>
      </div>
    </aside>
  );
};
