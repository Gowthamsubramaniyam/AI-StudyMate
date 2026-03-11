import React, { useState } from 'react';
import { Search, Brain, Loader2, CheckCircle2, XCircle, RefreshCw, ArrowRight } from 'lucide-react';
import { generateQuiz } from '../services/gemini';
import { QuizQuestion } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export const QuizSection: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [isAnswered, setIsAnswered] = useState(false);

  const handleGenerate = async () => {
    if (!topic.trim() || isLoading) return;
    setIsLoading(true);
    setQuestions([]);
    setCurrentQuestionIndex(0);
    setScore(0);
    setShowResult(false);
    setSelectedOption(null);
    setIsAnswered(false);

    try {
      const result = await generateQuiz(topic);
      setQuestions(result);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOptionSelect = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
    setIsAnswered(true);
    if (index === questions[currentQuestionIndex].correctAnswer) {
      setScore(prev => prev + 1);
    }
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setShowResult(true);
    }
  };

  const resetQuiz = () => {
    setQuestions([]);
    setTopic('');
    setShowResult(false);
  };

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-display font-bold text-slate-900 mb-4">Practice Quiz</h2>
        <p className="text-slate-600 max-w-xl mx-auto">
          Test your knowledge! Enter a topic and I'll create a custom quiz to help you practice.
        </p>
      </div>

      {!questions.length && !showResult && (
        <div className="flex gap-3 mb-10">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
              placeholder="e.g. World War II, Calculus, Python Basics..."
              className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            />
          </div>
          <button
            onClick={handleGenerate}
            disabled={!topic.trim() || isLoading}
            className="px-8 bg-indigo-600 text-white font-semibold rounded-2xl hover:bg-indigo-700 disabled:opacity-50 transition-all flex items-center gap-2"
          >
            {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Brain size={20} />}
            Start Quiz
          </button>
        </div>
      )}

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
            <p className="text-slate-500 font-medium">Crafting your practice questions...</p>
          </motion.div>
        ) : questions.length > 0 && !showResult ? (
          <motion.div
            key="quiz"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white border border-slate-200 rounded-3xl p-10 shadow-sm"
          >
            <div className="flex justify-between items-center mb-8">
              <span className="px-4 py-1.5 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-full uppercase tracking-wider">
                Question {currentQuestionIndex + 1} of {questions.length}
              </span>
              <div className="flex gap-1">
                {questions.map((_, i) => (
                  <div 
                    key={i} 
                    className={cn(
                      "w-8 h-1.5 rounded-full transition-all duration-300",
                      i === currentQuestionIndex ? "bg-indigo-600 w-12" : i < currentQuestionIndex ? "bg-indigo-200" : "bg-slate-100"
                    )}
                  />
                ))}
              </div>
            </div>

            <h3 className="text-xl font-display font-bold text-slate-900 mb-8 leading-tight">
              {questions[currentQuestionIndex].question}
            </h3>

            <div className="space-y-3 mb-8">
              {questions[currentQuestionIndex].options.map((option, index) => {
                const isCorrect = index === questions[currentQuestionIndex].correctAnswer;
                const isSelected = index === selectedOption;
                
                return (
                  <button
                    key={index}
                    onClick={() => handleOptionSelect(index)}
                    disabled={isAnswered}
                    className={cn(
                      "w-full text-left p-5 rounded-2xl border-2 transition-all duration-200 flex items-center justify-between group",
                      !isAnswered && "border-slate-100 hover:border-indigo-200 hover:bg-slate-50",
                      isAnswered && isCorrect && "border-green-500 bg-green-50",
                      isAnswered && isSelected && !isCorrect && "border-red-500 bg-red-50",
                      isAnswered && !isSelected && !isCorrect && "border-slate-50 opacity-50"
                    )}
                  >
                    <span className={cn(
                      "font-medium",
                      isAnswered && isCorrect ? "text-green-700" : isAnswered && isSelected && !isCorrect ? "text-red-700" : "text-slate-700"
                    )}>
                      {option}
                    </span>
                    {isAnswered && isCorrect && <CheckCircle2 className="text-green-600" size={24} />}
                    {isAnswered && isSelected && !isCorrect && <XCircle className="text-red-600" size={24} />}
                  </button>
                );
              })}
            </div>

            <AnimatePresence>
              {isAnswered && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                    <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Explanation</p>
                    <p className="text-slate-700 leading-relaxed">
                      {questions[currentQuestionIndex].explanation}
                    </p>
                  </div>
                  <button
                    onClick={nextQuestion}
                    className="w-full py-4 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
                  >
                    {currentQuestionIndex === questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
                    <ArrowRight size={20} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ) : showResult ? (
          <motion.div
            key="result"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white border border-slate-200 rounded-3xl p-12 text-center shadow-sm"
          >
            <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="text-indigo-600" size={48} />
            </div>
            <h3 className="text-3xl font-display font-bold text-slate-900 mb-2">Quiz Completed!</h3>
            <p className="text-slate-500 mb-8">Great job finishing the quiz on <span className="font-bold text-slate-700">{topic}</span>.</p>
            
            <div className="flex justify-center gap-8 mb-10">
              <div className="text-center">
                <p className="text-4xl font-display font-black text-indigo-600">{score}</p>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Correct</p>
              </div>
              <div className="w-px h-12 bg-slate-100" />
              <div className="text-center">
                <p className="text-4xl font-display font-black text-slate-900">{questions.length}</p>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total</p>
              </div>
              <div className="w-px h-12 bg-slate-100" />
              <div className="text-center">
                <p className="text-4xl font-display font-black text-indigo-600">{Math.round((score / questions.length) * 100)}%</p>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Score</p>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={handleGenerate}
                className="flex-1 py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
              >
                <RefreshCw size={20} />
                Try Again
              </button>
              <button
                onClick={resetQuiz}
                className="flex-1 py-4 bg-slate-100 text-slate-700 font-bold rounded-2xl hover:bg-slate-200 transition-all"
              >
                New Topic
              </button>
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
              <Brain size={32} />
            </div>
            <p className="text-slate-500">Your practice quiz will appear here.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
