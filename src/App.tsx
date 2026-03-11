import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { DoubtsSection } from './components/DoubtsSection';
import { NotesSection } from './components/NotesSection';
import { QuizSection } from './components/QuizSection';
import { View } from './types';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('doubts');

  const renderView = () => {
    switch (currentView) {
      case 'doubts':
        return <DoubtsSection />;
      case 'notes':
        return <NotesSection />;
      case 'quiz':
        return <QuizSection />;
      default:
        return <DoubtsSection />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      
      <main className="flex-1 relative h-screen overflow-hidden flex flex-col">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center px-8 shrink-0">
          <h2 className="text-lg font-display font-bold text-slate-900">
            {currentView === 'doubts' && 'Ask Doubts'}
            {currentView === 'notes' && 'Study Notes'}
            {currentView === 'quiz' && 'Practice Quiz'}
          </h2>
        </header>

        <div className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              {renderView()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
