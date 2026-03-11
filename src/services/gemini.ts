import { GoogleGenAI, Type, Modality } from "@google/genai";
import { QuizQuestion } from "../types";

const apiKey = process.env.GEMINI_API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const geminiModel = "gemini-3-flash-preview";

export async function askDoubt(question: string, history: { role: 'user' | 'model', parts: [{ text: string }] }[]) {
  const response = await ai.models.generateContent({
    model: geminiModel,
    contents: [
      ...history,
      { role: 'user', parts: [{ text: question }] }
    ],
    config: {
      systemInstruction: "You are AI StudyMate, a helpful and encouraging learning assistant. Explain complex topics simply, use analogies, and encourage the student. Keep answers concise but thorough.",
    }
  });
  return response.text;
}

export async function textToSpeech(text: string) {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  return base64Audio;
}

export async function generateNotes(topic: string) {
  const response = await ai.models.generateContent({
    model: geminiModel,
    contents: `Generate comprehensive study notes for the topic: "${topic}". Include key concepts, definitions, and examples. Use Markdown formatting with clear headings.`,
    config: {
      systemInstruction: "You are an expert educator. Create well-structured, easy-to-read study notes.",
    }
  });
  return response.text;
}

export async function generateQuiz(topic: string): Promise<QuizQuestion[]> {
  const response = await ai.models.generateContent({
    model: geminiModel,
    contents: `Create a 5-question multiple choice quiz about "${topic}".`,
    config: {
      systemInstruction: "Generate a quiz in JSON format. Each question should have 'question', 'options' (array of 4 strings), 'correctAnswer' (index 0-3), and 'explanation'.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            options: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            correctAnswer: { type: Type.INTEGER },
            explanation: { type: Type.STRING }
          },
          required: ["question", "options", "correctAnswer", "explanation"]
        }
      }
    }
  });
  
  try {
    return JSON.parse(response.text);
  } catch (e) {
    console.error("Failed to parse quiz JSON", e);
    return [];
  }
}
