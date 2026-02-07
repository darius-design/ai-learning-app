import { GoogleGenAI, Type, Modality } from "@google/genai";
import { UserPreferences, LearningPlan } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateLearningPlan = async (prefs: UserPreferences): Promise<LearningPlan> => {
  const prompt = `
    Subject: ${prefs.subject}
    Current level: ${prefs.level}
    Learning goal: ${prefs.goal}
    Time available per day: ${prefs.timePerDay}

    Act as a personalized education AI. Create a structured, comprehensive learning plan.
    Include specific checkpoints to verify progress and comprehensive review tests to assess cumulative knowledge.
    Categorize all exercises by difficulty: 'easy', 'medium', or 'hard'.
    
    CRITICAL: For every exercise (including those in review tests), provide a deep, high-quality 'explanation'. 
    The explanation MUST:
    1. Explain the core concept simply.
    2. Use a clear real-world analogy.
    3. Provide a practical example specifically tailored to the user's learning goal: "${prefs.goal}".
    
    The response must be in JSON format and follow the provided schema exactly.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      systemInstruction: `You are a personalized education AI. Adapt learning content to user level. 
      Your mission is to make complex topics intuitive. 
      Crucial instructions:
      - Create structured learning paths with "checkpoints" (milestones) and "reviewTests" (comprehensive tests).
      - For every exercise, assign a 'difficulty' ('easy', 'medium', 'hard').
      - EXPLANATIONS: Every 'explanation' field must be rich and relatable. Do not just state the fact; use "Think of it like..." analogies and real-world scenarios that connect directly to the user's stated goal and the subject.
      - Always return valid JSON.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          roadmap: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                estimatedDuration: { type: Type.STRING }
              },
              required: ['id', 'title', 'description', 'estimatedDuration']
            }
          },
          dailyPlan: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                day: { type: Type.NUMBER },
                topic: { type: Type.STRING },
                activities: { type: Type.ARRAY, items: { type: Type.STRING } },
                goals: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ['day', 'topic', 'activities', 'goals']
            }
          },
          exercises: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                question: { type: Type.STRING },
                type: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                answer: { type: Type.STRING },
                explanation: { type: Type.STRING },
                difficulty: { type: Type.STRING, description: "One of: easy, medium, hard" }
              },
              required: ['id', 'question', 'type', 'answer', 'explanation', 'difficulty']
            }
          },
          checkpoints: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                tasks: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ['id', 'title', 'description', 'tasks']
            }
          },
          reviewTests: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                questions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      question: { type: Type.STRING },
                      type: { type: Type.STRING },
                      options: { type: Type.ARRAY, items: { type: Type.STRING } },
                      answer: { type: Type.STRING },
                      explanation: { type: Type.STRING },
                      difficulty: { type: Type.STRING }
                    },
                    required: ['id', 'question', 'type', 'answer', 'explanation', 'difficulty']
                  }
                }
              },
              required: ['id', 'title', 'questions']
            }
          },
          progressTracking: {
            type: Type.OBJECT,
            properties: {
              metrics: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    category: { type: Type.STRING },
                    value: { type: Type.NUMBER }
                  }
                }
              },
              milestones: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          }
        },
        required: ['roadmap', 'dailyPlan', 'exercises', 'checkpoints', 'reviewTests', 'progressTracking']
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("Failed to generate learning plan.");
  return JSON.parse(text);
};

export const generateSpeech = async (text: string): Promise<string | undefined> => {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Explain the following concept clearly and concisely: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
};