
import { GoogleGenAI } from "@google/genai";
import { Exercise, ProteinLog, UserSettings, WeightLog } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeProgress = async (
  exercises: Exercise[],
  proteinLogs: ProteinLog[],
  settings: UserSettings,
  weightLogs: WeightLog[] = []
): Promise<string> => {
  const ai = getAI();
  
  // Filter for last 7 days for relevant context for workouts/food
  const today = new Date();
  const oneWeekAgo = new Date(today);
  oneWeekAgo.setDate(today.getDate() - 7);

  const recentExercises = exercises.filter(e => new Date(e.date) >= oneWeekAgo);
  const recentProtein = proteinLogs.filter(p => new Date(p.date) >= oneWeekAgo);
  
  // Get recent body composition history
  const recentBodyComp = weightLogs
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5); // Last 5 entries

  const dataSummary = JSON.stringify({
    userSettings: settings,
    recentWorkouts: recentExercises,
    recentProteinLogs: recentProtein,
    bodyCompositionHistory: recentBodyComp,
    currentDate: today.toISOString().split('T')[0]
  });

  const prompt = `
    You are an elite strength and conditioning coach and nutritionist. 
    Analyze the following JSON data representing my training, nutrition, and body composition.
    
    NOTE: 
    - Weight is in kg.
    - Muscle Mass is in lbs.
    - Body Fat is a percentage.
    
    Data: ${dataSummary}

    Please provide a concise but impactful report in Markdown format covering:
    1. **Training Quality vs. Quantity**: Analyze my volume (sets*reps*weight) and my self-rated quality (1-5).
    2. **Nutrition & Recovery**: Am I hitting my goal of ${settings.dailyProteinGoal}g? 
    3. **Body Composition Trends**: If data is available, comment on my weight, body fat %, and muscle mass trends.
    4. **Actionable Advice**: Give me 3 specific bullet points to improve next week.

    Keep the tone encouraging but professional and direct. Use emojis where appropriate.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Unable to generate analysis at this time.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error connecting to your AI Coach. Please try again later.";
  }
};

export const chatWithCoach = async (
  message: string,
  contextData: { exercises: Exercise[]; proteinLogs: ProteinLog[]; settings: UserSettings; weightLogs?: WeightLog[] }
): Promise<string> => {
    const ai = getAI();
    
    // Create a simplified context string
    const context = `
      User Context:
      Protein Goal: ${contextData.settings.dailyProteinGoal}g
      Recent Workouts: ${contextData.exercises.length} logged
      Avg Protein (Last 7 days): ${contextData.proteinLogs.reduce((acc, curr) => acc + curr.amount, 0) / 7}g
      Current Weight: ${contextData.settings.currentWeight || 'Unknown'}kg
    `;

    const prompt = `
      System: You are a helpful fitness coach.
      ${context}
      
      User: ${message}
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text || "I'm focusing on your form right now, ask me again in a moment.";
    } catch (error) {
        return "I couldn't process that request.";
    }
}
