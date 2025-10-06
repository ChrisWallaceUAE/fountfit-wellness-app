import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export interface WellnessPlan {
  movement: {
    activity: string;
    duration: string;
    intensity: string;
    tips: string[];
  };
  nutrition: {
    meals: {
      breakfast: string;
      lunch: string;
      dinner: string;
      snacks: string[];
    };
    hydration: string;
    tips: string[];
  };
  supplements: {
    recommended: Array<{
      name: string;
      dosage: string;
      timing: string;
      reason: string;
    }>;
    tips: string[];
  };
  sleep: {
    targetHours: number;
    bedtime: string;
    wakeTime: string;
    tips: string[];
  };
  mindset: {
    practice: string;
    duration: string;
    focus: string;
    tips: string[];
  };
}

export async function generateDailyPlan(
  goal: string,
  preferences: any,
  userName: string
): Promise<WellnessPlan> {
  try {
    const prompt = `Generate a personalized daily wellness plan for ${userName} with the following details:
    
Goal: ${goal}
Preferences: ${JSON.stringify(preferences)}

Create a comprehensive daily plan covering movement, nutrition, supplements, sleep, and mindset. 
Respond with JSON in this exact format:
{
  "movement": {
    "activity": "specific exercise or activity",
    "duration": "time duration",
    "intensity": "low/moderate/high",
    "tips": ["tip1", "tip2", "tip3"]
  },
  "nutrition": {
    "meals": {
      "breakfast": "meal description",
      "lunch": "meal description", 
      "dinner": "meal description",
      "snacks": ["snack1", "snack2"]
    },
    "hydration": "water intake recommendation",
    "tips": ["tip1", "tip2", "tip3"]
  },
  "supplements": {
    "recommended": [
      {
        "name": "supplement name",
        "dosage": "amount",
        "timing": "when to take",
        "reason": "why it helps"
      }
    ],
    "tips": ["tip1", "tip2"]
  },
  "sleep": {
    "targetHours": 8,
    "bedtime": "10:30 PM",
    "wakeTime": "6:30 AM", 
    "tips": ["tip1", "tip2", "tip3"]
  },
  "mindset": {
    "practice": "meditation/journaling/etc",
    "duration": "time duration",
    "focus": "main focus area",
    "tips": ["tip1", "tip2"]
  }
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a certified wellness coach and nutritionist. Create personalized, evidence-based wellness plans. Always respond with valid JSON only."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result as WellnessPlan;
  } catch (error) {
    console.error("Failed to generate daily plan:", error);
    throw new Error("Failed to generate wellness plan");
  }
}

export async function generateCoachResponse(
  userMessage: string,
  userContext: {
    name: string;
    goal: string;
    recentPlans?: any[];
    completionHistory?: any[];
  }
): Promise<string> {
  try {
    const contextPrompt = `You are an AI wellness coach named FountFit Coach. You're helping ${userContext.name} who has a goal of: ${userContext.goal}.

User's recent context:
${userContext.recentPlans ? `Recent plans: ${JSON.stringify(userContext.recentPlans.slice(0, 3))}` : ''}
${userContext.completionHistory ? `Recent completions: ${JSON.stringify(userContext.completionHistory.slice(0, 5))}` : ''}

Respond as a supportive, knowledgeable wellness coach. Keep responses conversational, encouraging, and actionable. Focus on sustainable habits and positive reinforcement.

User message: "${userMessage}"`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are FountFit Coach, an expert AI wellness coach. Be supportive, encouraging, and provide actionable advice. Keep responses concise but helpful."
        },
        {
          role: "user",
          content: contextPrompt
        }
      ],
    });

    return response.choices[0].message.content || "I'm here to help you on your wellness journey!";
  } catch (error) {
    console.error("Failed to generate coach response:", error);
    throw new Error("Failed to generate coach response");
  }
}
