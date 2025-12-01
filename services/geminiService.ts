import { GoogleGenAI, Type } from "@google/genai";
import { MathSolution } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const solveMathProblem = async (base64Image: string): Promise<MathSolution> => {
  try {
    // Strip header if present to get raw base64
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpg|jpeg);base64,/, "");

    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: cleanBase64,
            },
          },
          {
            text: `You are an expert Math Tutor and Solver. Analyze the image provided.
            
            1. Extract the text and mathematical notation from the image accurately.
            2. Identify the type of problem (e.g., Arithmetic, Algebra, Geometry, Word Problem, Multiple Choice).
            3. Solve the problem step-by-step showing logical reasoning.
            4. If the question contains multiple choice options (A, B, C, D), identify the correct option and explain why the others are wrong if applicable.
            5. IMPORTANT: Detect the language of the question (e.g., Indonesian, English) and provide the 'explanation' and 'steps' in that SAME language.
            6. Return the result strictly as a JSON object matching the schema.`
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questionText: { type: Type.STRING, description: "The extracted question from the image" },
            solutionType: { type: Type.STRING, enum: ["Step-by-Step", "Multiple Choice", "General"] },
            finalAnswer: { type: Type.STRING, description: "The final concise result or correct option" },
            steps: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Logical steps taken to reach the solution in the detected language" 
            },
            explanation: { type: Type.STRING, description: "A summary explanation in the detected language" }
          },
          required: ["questionText", "solutionType", "finalAnswer", "steps", "explanation"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as MathSolution;
    } else {
      throw new Error("No response text from Gemini");
    }

  } catch (error) {
    console.error("Gemini Solve Error:", error);
    throw new Error("Failed to analyze the math problem. Please try again.");
  }
};