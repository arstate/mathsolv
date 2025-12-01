import { GoogleGenAI, Type } from "@google/genai";
import { MathSolution } from "../types";

// Remove top-level initialization to prevent startup crashes if key is missing
// const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const solveMathProblem = async (base64Image: string): Promise<MathSolution> => {
  try {
    // Initialize AI client lazily when the function is called
    // This ensures window.process.env.API_KEY is ready
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error("API Key tidak ditemukan.");
    }
    
    const ai = new GoogleGenAI({ apiKey: apiKey });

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
            text: `Anda adalah Tutor Matematika dan Pemecah Soal Ahli. Analisis gambar yang diberikan.
            
            1. Ekstrak teks dan notasi matematika dari gambar secara akurat.
            2. Identifikasi jenis soal (misal: Aritmatika, Aljabar, Geometri, Soal Cerita, Pilihan Ganda).
            3. Selesaikan soal langkah demi langkah dengan penalaran logis menggunakan BAHASA INDONESIA.
            4. Jika soal adalah Pilihan Ganda (A, B, C, D), tentukan opsi yang benar dan jelaskan mengapa opsi lain salah jika perlu.
            5. PENTING: Semua output (penjelasan, langkah-langkah) HARUS dalam BAHASA INDONESIA, terlepas dari bahasa asli soal.
            6. Kembalikan hasil hanya sebagai objek JSON sesuai skema.`
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questionText: { type: Type.STRING, description: "Teks soal yang diekstrak dari gambar" },
            solutionType: { type: Type.STRING, enum: ["Langkah-demi-Langkah", "Pilihan Ganda", "Umum"] },
            finalAnswer: { type: Type.STRING, description: "Hasil akhir yang ringkas atau opsi jawaban yang benar" },
            steps: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Langkah-langkah logis penyelesaian dalam Bahasa Indonesia" 
            },
            explanation: { type: Type.STRING, description: "Ringkasan penjelasan dalam Bahasa Indonesia" }
          },
          required: ["questionText", "solutionType", "finalAnswer", "steps", "explanation"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as MathSolution;
    } else {
      throw new Error("Tidak ada respon dari Gemini");
    }

  } catch (error) {
    console.error("Gemini Solve Error:", error);
    throw new Error("Gagal menganalisa soal matematika. Pastikan API Key benar dan coba lagi.");
  }
};