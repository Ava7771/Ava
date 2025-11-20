import { GoogleGenAI, Type, SchemaType } from "@google/genai";
import { TurnResponse, ModelNames } from "../types";

// Helper to validate environment or passed key
const getClient = (apiKey: string) => {
  return new GoogleGenAI({ apiKey });
};

const SYSTEM_INSTRUCTION = `
You are the Game Master (GM) for "Nightmare Realm", a survival horror game.
The player is exploring a cursed, abandoned world (hospital, mansion, tunnels, etc.).

Your goal is to:
1. Narrate the story in the second person ("You see...", "You hear...").
2. Be atmospheric, terrifying, and descriptive.
3. Manage the player's stats (Health, Sanity, Inventory).
4. Provide a specific JSON output format so the game UI can update.

Rules:
- Health starts at 100. Damage reduces it. 0 is death.
- Sanity starts at 100. Scary events reduce it. < 30 causes hallucinations. 0 is total madness (Game Over).
- Inventory is limited.
- If the player asks to visualize the room, provide a vivid description in the 'visualPrompt' field.

Response Format (JSON):
You must return valid JSON satisfying this schema. Do not wrap in markdown code blocks if possible, but the parser will handle it.
`;

// Schema definition for the structured output
const gameResponseSchema = {
  type: Type.OBJECT,
  properties: {
    narrative: {
      type: Type.STRING,
      description: "The story text displayed to the player. Keep it concise but atmospheric (max 3 sentences).",
    },
    statsUpdate: {
      type: Type.OBJECT,
      properties: {
        healthChange: { type: Type.NUMBER, description: "Negative for damage, positive for healing." },
        sanityChange: { type: Type.NUMBER, description: "Negative for fear/stress, positive for relief." },
        inventoryAdd: { 
          type: Type.ARRAY, 
          items: { type: Type.STRING },
          description: "Items found."
        },
        inventoryRemove: { 
          type: Type.ARRAY, 
          items: { type: Type.STRING },
          description: "Items used or lost."
        },
        newLocation: { type: Type.STRING, description: "Name of the current location (e.g., 'Dark Hallway')." }
      },
      required: ["healthChange", "sanityChange"],
    },
    gameOver: { type: Type.BOOLEAN },
    victory: { type: Type.BOOLEAN },
    visualPrompt: { 
      type: Type.STRING, 
      description: "A detailed visual description of the current scene suitable for an image generator. Focus on lighting, atmosphere, and horror elements." 
    }
  },
  required: ["narrative", "statsUpdate"],
};

export const startGame = async (apiKey: string): Promise<TurnResponse> => {
  const ai = getClient(apiKey);
  
  const response = await ai.models.generateContent({
    model: ModelNames.TEXT_MODEL,
    contents: "Start the game. Place the player in the entrance of the Nightmare Realm. Describe the scene.",
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: gameResponseSchema,
    },
  });

  if (response.text) {
    return JSON.parse(response.text) as TurnResponse;
  }
  throw new Error("Failed to start game");
};

export const processTurn = async (
  apiKey: string, 
  history: string[], 
  userAction: string
): Promise<TurnResponse> => {
  const ai = getClient(apiKey);

  // Construct context from history (simplified for this demo to just last few turns + current action)
  const context = `
    Recent History: ${history.slice(-3).join("\n")}
    Player Action: ${userAction}
  `;

  const response = await ai.models.generateContent({
    model: ModelNames.TEXT_MODEL,
    contents: context,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: gameResponseSchema,
    },
  });

  if (response.text) {
    return JSON.parse(response.text) as TurnResponse;
  }
  throw new Error("Failed to process turn");
};

export const generateHorrorImage = async (apiKey: string, prompt: string): Promise<string | null> => {
  const ai = getClient(apiKey);

  try {
    // Using gemini-2.5-flash-image for generation as per instructions for general image generation
    const response = await ai.models.generateContent({
      model: ModelNames.IMAGE_MODEL,
      contents: {
        parts: [{ text: `Hyper-realistic survival horror game screenshot, first person perspective. ${prompt}. Unreal Engine 5 render, volumetric fog, darkness, cinematic lighting.` }],
      },
    });

    // Iterate parts to find image
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
           return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    return null;
  } catch (e) {
    console.error("Image generation failed", e);
    return null;
  }
};
