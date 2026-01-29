import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: "AIzaSyBwkyBombl6Nw4gjMMrzc9DydLAOWnh_Cw",
});

export const extractJsonFromPdf = async (file: File): Promise<any> => {
  // Convert File to Base64
  const base64Data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(",")[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: "application/pdf",
            data: base64Data,
          },
        },
        {
          text: `Please analyze this PDF document and extract all key data points into a clean, structured JSON format. 
          Identify logical entities, tables, dates, and amounts. 
          Use clear keys and maintain hierarchy where appropriate. 
          If there are multiple pages, merge them into a coherent structure.`,
        },
      ],
    },
    config: {
      responseMimeType: "application/json",
    },
  });

  if (!response.text) {
    throw new Error("No data received from AI model.");
  }

  try {
    return JSON.parse(response.text.trim());
  } catch (e) {
    console.error("Failed to parse JSON response:", response.text);
    throw new Error("The AI returned invalid JSON. Please try again.");
  }
};
