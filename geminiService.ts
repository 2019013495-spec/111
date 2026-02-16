
import { GoogleGenAI } from "@google/genai";

export const getFinancialAdvice = async (data: any) => {
  // Directly initialize GoogleGenAI with process.env.API_KEY as per guidelines.
  // We assume the key is pre-configured and valid.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
  const prompt = `
    作为一位专业的车队财务顾问，请分析以下本月财务数据并给出改进建议：
    数据详情: ${JSON.stringify(data)}
    
    请输出三个重点：
    1. 盈亏现状分析（一句话总结）
    2. 成本异常监控（针对油费或维修费）
    3. 下月改进建议
    
    请用精炼的中文回答。
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.7,
        topP: 0.8,
      }
    });

    // Directly access the .text property from the GenerateContentResponse.
    return response.text || "暂时无法生成建议。";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "AI 建议生成失败，请稍后再试。";
  }
};
