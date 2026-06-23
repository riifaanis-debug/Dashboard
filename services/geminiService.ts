
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getAICompanyInsight = async (companyData: any) => {
  try {
    const prompt = `Based on the following company data for "Rifanis Financial Company", provide a professional, executive summary in Arabic. Highlight their diversified activities including AI, IoT, and Real Estate. Keep it concise and impressive for potential investors.

    Data: ${JSON.stringify(companyData)}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: "You are a senior financial analyst and strategic communicator writing in professional Arabic.",
      },
    });

    return response.text || "لا يمكن إنشاء التحليل في الوقت الحالي.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "عذراً، حدث خطأ أثناء الاتصال بـ Gemini.";
  }
};
