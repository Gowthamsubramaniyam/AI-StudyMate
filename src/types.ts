export type View = 'doubts' | 'notes' | 'quiz';

export interface Message {
  role: 'user' | 'model';
  content: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface Note {
  title: string;
  content: string;
  topic: string;
}
