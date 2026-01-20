
import { GoogleGenAI, Type } from "@google/genai";
import { WeddingTheme } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function suggestSongs(theme: WeddingTheme) {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Suggest a top 10 list of songs for a wedding with a "${theme}" theme. Return a JSON array of objects with "title" and "artist" properties.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            artist: { type: Type.STRING }
          },
          required: ["title", "artist"]
        }
      }
    }
  });

  return JSON.parse(response.text);
}
