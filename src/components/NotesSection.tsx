import React, { useState } from 'react';
import { Search, FileText, Loader2, Download, Copy, Check } from 'lucide-react';
import { generateNotes } from '../services/gemini';
import Markdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';

export const NotesSection: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [notes, setNotes] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!topic.trim() || isLoading) return;
    setIsLoading(true);
    try {
      const result = await generateNotes(topic);
      setNotes(result || "Failed to generate notes.");
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (!notes) return;
    navigator.clipboard.writeText(notes);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-display font-bold text-slate-900 mb-4">Generate Study Notes</h2>
        <p className="text-slate-600 max-w-xl mx-auto">
          Enter any topic, and I'll create structured, comprehensive notes for you to study from.
        </p>
      </div>

      <div className="flex gap-3 mb-10">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
            placeholder="e.g. Photosynthesis, Quantum Mechanics, French Revolution..."
            className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          />
        </div>
        <button
          onClick={handleGenerate}
          disabled={!topic.trim() || isLoading}
          className="px-8 bg-indigo-600 text-white font-semibold rounded-2xl hover:bg-indigo-700 disabled:opacity-50 transition-all flex items-center gap-2"
        >
          {isLoading ? <Loader2 className="animate-spin" size={20} /> : <FileText size={20} />}
          Generate
        </button>
      </div>

      <AnimatePresence mode="wait">
        {isLoading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-20"
          >
            <div className="w-16 h-16 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
            <p className="text-slate-500 font-medium">Drafting your notes...</p>
          </motion.div>
        ) : notes ? (
          <motion.div
            key="notes"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm"
          >
            <div className="px-8 py-4 bg-slate-50 border-bottom border-slate-200 flex justify-between items-center">
              <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Generated Notes</span>
              <div className="flex gap-2">
                <button 
                  onClick={handleCopy}
                  className="p-2 hover:bg-white rounded-lg transition-colors text-slate-600 flex items-center gap-2 text-sm font-medium"
                >
                  {copied ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>
            <div className="p-10 markdown-body">
              <Markdown>{notes}</Markdown>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20 border-2 border-dashed border-slate-200 rounded-3xl"
          >
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
              <FileText size={32} />
            </div>
            <p className="text-slate-500">Your generated notes will appear here.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
