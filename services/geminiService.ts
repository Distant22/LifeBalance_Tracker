import { GoogleGenAI, Type } from "@google/genai";
import { FoodAnalysisResult } from "../types";

const genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeFoodImage = async (base64Image: string): Promise<FoodAnalysisResult> => {
  // Remove header if present (e.g., "data:image/jpeg;base64,")
  const cleanBase64 = base64Image.split(',')[1] || base64Image;

  try {
    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: cleanBase64,
            },
          },
          {
            text: "Analyze this image and identify the main food item. Estimate the calories, protein (in grams), and fat (in grams) for the entire portion shown. Provide the name in Traditional Chinese if possible.",
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            foodName: { type: Type.STRING, description: "Name of the food" },
            calories: { type: Type.NUMBER, description: "Total calories in kcal" },
            protein: { type: Type.NUMBER, description: "Total protein in grams" },
            fat: { type: Type.NUMBER, description: "Total fat in grams" },
          },
          required: ["foodName", "calories", "protein", "fat"],
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as FoodAnalysisResult;
    }
    throw new Error("No data returned from AI");
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};
